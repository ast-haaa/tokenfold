import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { PGlite } from "@electric-sql/pglite";
import type { AddressInfo } from "node:net";
import { api } from "../server/api.ts";
import { createApp } from "../server/app.ts";
import { migrate } from "../server/db.ts";
import { buildReportEmail } from "../server/email.ts";
import { reportMetadata } from "../server/metadata.ts";
import {
  budgetPeriod,
  DAILY_BUDGET_BUCKET,
  DAILY_BUDGET_MICROS,
  reconcile,
  reserve,
} from "../server/storage.ts";
import { calculate } from "../shared/engine.ts";
import { sample } from "../shared/schema.ts";

test("Postgres atomic $5 daily budget cannot overshoot with concurrent reservations and reconciles conservatively", async () => {
  const db = new PGlite();
  try {
    await migrate(db);
    const allowed = await Promise.all(
      Array.from({ length: 12 }, () => reserve(db, "test", 10, 4)),
    );
    assert.equal(allowed.filter(Boolean).length, 4);
    assert.ok(await reserve(db, "test", 11, 4));

    // 20 concurrent reservations of $0.40 (400_000 micros) against $5.00 (5_000_000 micros)
    // must admit at most 12 ($4.80) and reject 8 without ever exceeding $5.00.
    const day = 20000;
    const costPerCall = 400_000;
    const budgetHits = await Promise.all(
      Array.from({ length: 20 }, () =>
        reserve(db, DAILY_BUDGET_BUCKET, day, DAILY_BUDGET_MICROS, costPerCall),
      ),
    );
    assert.equal(budgetHits.filter(Boolean).length, 12);
    const row = (
      await db.query<{ used: number }>(
        "SELECT used FROM quotas WHERE bucket=$1 AND period=$2",
        [DAILY_BUDGET_BUCKET, day],
      )
    ).rows[0];
    assert.equal(row.used, 12 * costPerCall);
    assert.ok(row.used <= DAILY_BUDGET_MICROS);

    // Reconciling actual cost down releases unused budget; cannot go negative.
    await reconcile(db, DAILY_BUDGET_BUCKET, day, costPerCall, 100_000);
    const afterReconcile = (
      await db.query<{ used: number }>(
        "SELECT used FROM quotas WHERE bucket=$1 AND period=$2",
        [DAILY_BUDGET_BUCKET, day],
      )
    ).rows[0];
    assert.equal(afterReconcile.used, 12 * costPerCall - 300_000);
    // Now another $0.40 reservation fits ($4.50 + $0.40 = $4.90 <= $5.00).
    assert.equal(
      await reserve(
        db,
        DAILY_BUDGET_BUCKET,
        day,
        DAILY_BUDGET_MICROS,
        costPerCall,
      ),
      true,
    );
    // Over-sized single reservation exceeding cap always fails.
    assert.equal(
      await reserve(
        db,
        DAILY_BUDGET_BUCKET,
        day + 1,
        DAILY_BUDGET_MICROS,
        DAILY_BUDGET_MICROS + 1,
      ),
      false,
    );
  } finally {
    await db.close();
  }
});
test("intake reconciles actual usage, retains uncertain failure reservations, enforces concurrent HTTP cap, and keeps manual reports working", async () => {
  const db = new PGlite();
  await migrate(db);
  const app = express();
  app.set("trust proxy", 1);
  app.use("/api", api(db, "http://localhost"));
  const server = app.listen(0, "127.0.0.1");
  await new Promise<void>((ok) => server.once("listening", ok));
  const origin = "http://127.0.0.1:" + (server.address() as AddressInfo).port;
  const originalFetch = globalThis.fetch;
  const originalKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = "test-key";
  let upstreamMode: "ok" | "error" | "slow_ok" = "ok";
  globalThis.fetch = async (input, init) => {
    const url =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.href
          : input.url;
    if (url.startsWith(origin)) return originalFetch(input, init);
    if (upstreamMode === "error") return new Response("error", { status: 502 });
    if (upstreamMode === "slow_ok") {
      await new Promise((r) => setTimeout(r, 40));
    }
    return Response.json({
      candidates: [
        {
          finishReason: "STOP",
          content: {
            parts: [
              {
                text: JSON.stringify({
                  lines: [
                    { ...sample, requests: "40,000", inferred: ["input", "output"] },
                  ],
                }),
              },
            ],
          },
        },
      ],
      usageMetadata: {
        promptTokenCount: 1000,
        candidatesTokenCount: 100,
      },
    });
  };
  try {
    const day = budgetPeriod();
    // 1. Successful call with usage reconciles budget down to actual cost.
    upstreamMode = "ok";
    const okRes = await originalFetch(origin + "/api/intake", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "10.0.0.1",
      },
      body: JSON.stringify({
        description: "100k monthly support chats on gpt-4o",
      }),
    });
    assert.equal(okRes.status, 200);
    const okPayload = (await okRes.json()) as {
      lines: Array<{ requests: number }>;
    };
    assert.equal(okPayload.lines[0].requests, 40000);
    const usedAfterSuccess = (
      await db.query<{ used: number }>(
        "SELECT used FROM quotas WHERE bucket=$1 AND period=$2",
        [DAILY_BUDGET_BUCKET, day],
      )
    ).rows[0].used;
    assert.equal(usedAfterSuccess, 0);

    // 2. Failed upstream call keeps conservative worst-case reservation.
    upstreamMode = "error";
    const failRes = await originalFetch(origin + "/api/intake", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "10.0.0.2",
      },
      body: JSON.stringify({
        description: "100k monthly support chats on gpt-4o",
      }),
    });
    assert.equal(failRes.status, 503);
    assert.match(
      ((await failRes.json()) as { error: string }).error,
      /provider unavailable: Intake unavailable \(\d{3}\)/,
    );
    const usedAfterFail = (
      await db.query<{ used: number }>(
        "SELECT used FROM quotas WHERE bucket=$1 AND period=$2",
        [DAILY_BUDGET_BUCKET, day],
      )
    ).rows[0].used;
    assert.ok(usedAfterFail > usedAfterSuccess);

    // 3. Concurrent HTTP requests near cap cannot overshoot $5.00 based on worst-case reservation.
    upstreamMode = "slow_ok";
    await db.query("UPDATE quotas SET used=$3 WHERE bucket=$1 AND period=$2", [
      DAILY_BUDGET_BUCKET,
      day,
      DAILY_BUDGET_MICROS - 30_000,
    ]);
    const concurrent = await Promise.all(
      Array.from({ length: 6 }, (_, i) =>
        originalFetch(origin + "/api/intake", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-forwarded-for": `10.0.1.${i + 1}`,
          },
          body: JSON.stringify({
            description: "100k monthly support chats on gpt-4o",
          }),
        }),
      ),
    );
    const statuses = concurrent.map((r) => r.status);
    assert.equal(statuses.filter((s) => s === 200).length, 2);
    assert.equal(statuses.filter((s) => s === 429).length, 4);
    const finalUsed = (
      await db.query<{ used: number }>(
        "SELECT used FROM quotas WHERE bucket=$1 AND period=$2",
        [DAILY_BUDGET_BUCKET, day],
      )
    ).rows[0].used;
    assert.ok(finalUsed <= DAILY_BUDGET_MICROS);

    // 4. Exhaust remaining daily cap, then verify AI returns 429 while manual /api/reports still returns 201.
    await db.query("UPDATE quotas SET used=$3 WHERE bucket=$1 AND period=$2", [
      DAILY_BUDGET_BUCKET,
      day,
      DAILY_BUDGET_MICROS,
    ]);
    const capped = await originalFetch(origin + "/api/intake", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "10.0.0.3",
      },
      body: JSON.stringify({
        description: "100k monthly support chats on gpt-4o",
      }),
    });
    assert.equal(capped.status, 429);
    const manual = await originalFetch(origin + "/api/reports", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "10.0.0.3",
      },
      body: JSON.stringify({ lines: [sample] }),
    });
    assert.equal(manual.status, 201);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = originalKey;
    await new Promise<void>((ok) => server.close(() => ok()));
    await db.close();
  }
});
test("metadata escapes HTML and preserves dollar amounts", () => {
  const report = calculate([sample]);
  const html = "<title>TokenFold</title><!--report-meta-->";
  const rendered = reportMetadata(
    html,
    report,
    "00000000-0000-4000-8000-000000000001",
    'https://example.com"><script>',
  );
  assert.doesNotMatch(rendered, /<script>/);
  assert.match(rendered, /\$\d[\d,]* in potential annual/);
});
test("Brevo email delivery handles success, duplicate skip, provider failure, and invalid config", async () => {
  const db = new PGlite();
  await migrate(db);
  const app = express();
  app.set("trust proxy", 1);
  app.use("/api", api(db, "https://tokenfold.example"));
  const server = app.listen(0, "127.0.0.1");
  await new Promise<void>((ok) => server.once("listening", ok));
  const origin = "http://127.0.0.1:" + (server.address() as AddressInfo).port;
  const originalFetch = globalThis.fetch;
  const savedEnv = [
    process.env.BREVO_API_KEY,
    process.env.EMAIL_FROM,
    process.env.EMAIL_FROM_NAME,
  ];
  let brevoCalls = 0;
  let brevoMode: "ok" | "reject" | "missing_id" = "ok";
  const brevoBodies: Array<{ htmlContent?: string; textContent?: string }> = [];
  globalThis.fetch = async (input, init) => {
    const url =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.href
          : input.url;
    if (url.startsWith(origin)) return originalFetch(input, init);
    assert.equal(url, "https://api.brevo.com/v3/smtp/email");
    brevoCalls++;
    brevoBodies.push(
      JSON.parse(String(init?.body)) as {
        htmlContent?: string;
        textContent?: string;
      },
    );
    if (brevoMode === "reject")
      return new Response("bad gateway", { status: 502 });
    if (brevoMode === "missing_id") return Response.json({ ok: true });
    return Response.json({ messageId: "brevo_test_123" });
  };
  try {
    const created = await originalFetch(origin + "/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lines: [sample] }),
    });
    assert.equal(created.status, 201);
    const { id, report } = (await created.json()) as {
      id: string;
      report: ReturnType<typeof calculate>;
    };
    assert.ok(report.catalogVersion);
    assert.ok(report.models?.[sample.model]);

    // Invalid lead inputs fail validation
    for (const badLead of [
      { reportId: id, email: "not-an-email", intent: "report" },
      { reportId: id, email: "a@example.com", intent: "invalid" },
      { reportId: id, email: "a@example.com", intent: "alerts", band: "100k" },
      {
        reportId: "00000000-0000-4000-8000-000000000999",
        email: "a@example.com",
        intent: "report",
      },
    ]) {
      const res = await originalFetch(origin + "/api/leads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": "10.0.2.1",
        },
        body: JSON.stringify(badLead),
      });
      assert.ok(res.status === 400 || res.status === 404);
    }

    // Invalid EMAIL_FROM prevents pretending delivery
    process.env.BREVO_API_KEY = "brevo_test_key";
    process.env.EMAIL_FROM = "not-a-sender";
    process.env.EMAIL_FROM_NAME = "TokenFold";
    const badFromRes = await originalFetch(origin + "/api/leads", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "10.0.2.2",
      },
      body: JSON.stringify({
        reportId: id,
        email: "alerts@example.com",
        intent: "alerts",
      }),
    });
    assert.equal(badFromRes.status, 200);
    assert.equal(
      ((await badFromRes.json()) as { delivered: boolean }).delivered,
      false,
    );
    assert.equal(brevoCalls, 0);

    // Valid Brevo credentials + provider error return 503 and leave emailed=false
    process.env.EMAIL_FROM = "reports@example.com";
    process.env.EMAIL_FROM_NAME = "TokenFold";
    brevoMode = "reject";
    const failMail = await originalFetch(origin + "/api/leads", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "10.0.2.3",
      },
      body: JSON.stringify({
        reportId: id,
        email: "founder@example.com",
        company: "Acme AI",
        role: "CTO",
        band: "$1k–$10k",
        intent: "call",
      }),
    });
    assert.equal(failMail.status, 503);
    const savedFailRow = (
      await db.query<{ emailed: boolean; email_error: string }>(
        "SELECT emailed, email_error FROM leads WHERE email=$1",
        ["founder@example.com"],
      )
    ).rows[0];
    assert.equal(savedFailRow.emailed, false);
    assert.match(savedFailRow.email_error, /502/);

    // Response missing the Brevo message ID also fails without marking emailed=true
    brevoMode = "missing_id";
    const missingIdRes = await originalFetch(origin + "/api/leads", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "10.0.2.3",
      },
      body: JSON.stringify({
        reportId: id,
        email: "founder@example.com",
        intent: "call",
      }),
    });
    assert.equal(missingIdRes.status, 503);

    // Retry succeeds when Brevo accepts with a message ID; includes HTML + text report URL
    brevoMode = "ok";
    const okMail = await originalFetch(origin + "/api/leads", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "10.0.2.3",
      },
      body: JSON.stringify({
        reportId: id,
        email: "founder@example.com",
        company: "Acme AI",
        role: "CTO",
        band: "$1k–$10k",
        intent: "call",
      }),
    });
    assert.equal(okMail.status, 200);
    assert.equal(
      ((await okMail.json()) as { delivered: boolean }).delivered,
      true,
    );
    const lastBrevoBody = brevoBodies.at(-1);
    assert.ok(
      String(lastBrevoBody?.htmlContent).includes(
        "https://tokenfold.example/r/" + id,
      ),
    );
    assert.ok(
      String(lastBrevoBody?.textContent).includes(
        "https://tokenfold.example/r/" + id,
      ),
    );
    assert.match(String(lastBrevoBody?.textContent), /fictional in this demo/i);

    // Duplicate submission does not resend a second email
    const callsBeforeDup = brevoCalls;
    const dupMail = await originalFetch(origin + "/api/leads", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "10.0.2.3",
      },
      body: JSON.stringify({
        reportId: id,
        email: "founder@example.com",
        intent: "call",
      }),
    });
    assert.equal(dupMail.status, 200);
    assert.equal(brevoCalls, callsBeforeDup);

    // Lead hourly IP rate limit (5 requests/hr per IP) enforces 429 on 6th request
    const rlIp = "10.0.2.99";
    for (let i = 0; i < 5; i++) {
      const r = await originalFetch(origin + "/api/leads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": rlIp,
        },
        body: JSON.stringify({
          reportId: id,
          email: `user${i}@example.com`,
          intent: "report",
        }),
      });
      assert.equal(r.status, 200);
    }
    const blockedLead = await originalFetch(origin + "/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": rlIp },
      body: JSON.stringify({
        reportId: id,
        email: "user6@example.com",
        intent: "report",
      }),
    });
    assert.equal(blockedLead.status, 429);

    // Public report API still excludes private lead data
    const publicJson = await (
      await originalFetch(origin + "/api/reports/" + id)
    ).text();
    assert.doesNotMatch(publicJson, /founder@example\.com|Acme AI|CTO/);

    // Email builder renders clean negative/zero savings safely
    const zeroEmail = buildReportEmail({
      report: calculate([
        {
          ...sample,
          model: "ministral-3b",
          quality: "economy",
          prefix: 0,
          batch: 0,
        },
      ]),
      reportId: id,
      origin: "https://tokenfold.example",
      intent: "alerts",
    });
    assert.match(zeroEmail.text, /\$0 estimated technical annual savings/);
  } finally {
    globalThis.fetch = originalFetch;
    if (savedEnv[0] === undefined) delete process.env.BREVO_API_KEY;
    else process.env.BREVO_API_KEY = savedEnv[0];
    if (savedEnv[1] === undefined) delete process.env.EMAIL_FROM;
    else process.env.EMAIL_FROM = savedEnv[1];
    if (savedEnv[2] === undefined) delete process.env.EMAIL_FROM_NAME;
    else process.env.EMAIL_FROM_NAME = savedEnv[2];
    await new Promise<void>((ok) => server.close(() => ok()));
    await db.close();
  }
});
test("SSR routes serve Open Graph and Twitter metadata without JS, handle 404s, and upgrade Phase-1 schemas", async () => {
  const db = new PGlite();
  try {
    // Simulate a Phase-1 database schema before Phase-2 columns existed
    await db.query(
      "CREATE TABLE reports (id uuid PRIMARY KEY, snapshot jsonb NOT NULL, created_at timestamptz DEFAULT now())",
    );
    await db.query(
      "CREATE TABLE leads (id uuid PRIMARY KEY, report_id uuid REFERENCES reports(id), email text NOT NULL, company text, role text, band text, intent text NOT NULL, emailed boolean DEFAULT false, created_at timestamptz DEFAULT now(), UNIQUE(report_id,email,intent))",
    );
    await db.query(
      "CREATE TABLE quotas (bucket text NOT NULL, period bigint NOT NULL, used integer NOT NULL, PRIMARY KEY(bucket,period))",
    );
    await migrate(db);

    const app = createApp({
      db,
      origin: "https://tokenfold.example",
      root: ".",
      production: false,
    });
    const server = app.listen(0, "127.0.0.1");
    await new Promise<void>((ok) => server.once("listening", ok));
    const origin = "http://127.0.0.1:" + (server.address() as AddressInfo).port;
    try {
      const health = await fetch(origin + "/health");
      assert.equal(health.status, 200);
      assert.deepEqual(await health.json(), { ok: true });

      const created = await fetch(origin + "/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines: [sample] }),
      });
      assert.equal(created.status, 201);
      const { id } = (await created.json()) as { id: string };

      const ssr = await fetch(origin + "/r/" + id);
      assert.equal(ssr.status, 200);
      assert.equal(ssr.headers.get("x-frame-options"), "DENY");
      const html = await ssr.text();
      assert.match(html, /property="og:title"/);
      assert.match(html, /property="og:image"/);
      assert.match(html, /name="twitter:card" content="summary_large_image"/);
      assert.ok(html.includes(`https://tokenfold.example/r/${id}`));
      assert.ok(html.includes(`https://tokenfold.example/api/cards/${id}.png`));

      const missing = await fetch(
        origin + "/r/00000000-0000-4000-8000-000000000999",
      );
      assert.equal(missing.status, 404);
      assert.match(await missing.text(), /name="robots" content="noindex"/);

      for (const route of ["/", "/library", "/methodology", "/example"]) {
        const res = await fetch(origin + route);
        assert.equal(res.status, 200);
      }
    } finally {
      await new Promise<void>((ok) => server.close(() => ok()));
    }
  } finally {
    await db.close();
  }
});
test("report creation, private lead capture, public read, PNG and disabled intake", async () => {
  const db = new PGlite();
  await migrate(db);
  const app = express();
  app.use("/api", api(db, "http://localhost"));
  const server = app.listen(0, "127.0.0.1");
  await new Promise<void>((ok) => server.once("listening", ok));
  const origin = "http://127.0.0.1:" + (server.address() as AddressInfo).port;
  const post = (path: string, body: unknown) =>
    fetch(origin + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  const keys = [
    process.env.GEMINI_API_KEY,
    process.env.BREVO_API_KEY,
    process.env.EMAIL_FROM,
    process.env.EMAIL_FROM_NAME,
  ];
  delete process.env.GEMINI_API_KEY;
  delete process.env.BREVO_API_KEY;
  delete process.env.EMAIL_FROM;
  delete process.env.EMAIL_FROM_NAME;
  try {
    const made = await post("/api/reports", { lines: [sample] });
    assert.equal(made.status, 201);
    const { id } = (await made.json()) as { id: string };
    const lead = {
      reportId: id,
      email: "test@example.com",
      company: "Hidden Corp",
      role: "Engineer",
      band: "",
      intent: "report",
    };
    const save = await post("/api/leads", lead);
    assert.equal(save.status, 200);
    assert.equal(
      ((await save.json()) as { delivered: boolean }).delivered,
      false,
    );
    await post("/api/leads", lead);
    assert.equal((await db.query("SELECT * FROM leads")).rows.length, 1);
    const data = await (await fetch(origin + "/api/reports/" + id)).text();
    assert.doesNotMatch(data, /Hidden Corp|test@example.com|Engineer/);
    assert.equal(JSON.parse(data).current, 1000);
    const png = await fetch(origin + "/api/cards/" + id + ".png");
    assert.equal(png.status, 200);
    assert.equal(
      Buffer.from(await png.arrayBuffer())
        .subarray(1, 4)
        .toString(),
      "PNG",
    );
    assert.equal(
      (await post("/api/intake", { description: "a".repeat(2001) })).status,
      400,
    );
    assert.equal(
      (
        await post("/api/intake", {
          description: "A support assistant handles 40k requests",
        })
      ).status,
      503,
    );
    for (let i = 0; i < 3; i++)
      await post("/api/intake", { description: "A nightly tagger" });
    assert.equal(
      (await post("/api/intake", { description: "A nightly tagger" })).status,
      429,
    );
    assert.equal(
      (
        await post("/api/reports", {
          lines: [{ ...sample, email: "private@example.com" }],
        })
      ).status,
      400,
    );
  } finally {
    if (keys[0]) process.env.GEMINI_API_KEY = keys[0];
    if (keys[1]) process.env.BREVO_API_KEY = keys[1];
    if (keys[2]) process.env.EMAIL_FROM = keys[2];
    if (keys[3]) process.env.EMAIL_FROM_NAME = keys[3];
    await new Promise<void>((ok) => server.close(() => ok()));
    await db.close();
  }
});
