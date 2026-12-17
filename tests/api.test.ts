import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { PGlite } from "@electric-sql/pglite";
import type { AddressInfo } from "node:net";
import { api } from "../server/api.ts";
import { migrate } from "../server/db.ts";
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
  const originalKey = process.env.OPENAI_API_KEY;
  process.env.OPENAI_API_KEY = "test-key";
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
      choices: [
        {
          finish_reason: "stop",
          message: {
            content: JSON.stringify({ lines: [{ ...sample, inferred: [] }] }),
          },
        },
      ],
      usage: { prompt_tokens: 1000, completion_tokens: 100 },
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
    const usedAfterSuccess = (
      await db.query<{ used: number }>(
        "SELECT used FROM quotas WHERE bucket=$1 AND period=$2",
        [DAILY_BUDGET_BUCKET, day],
      )
    ).rows[0].used;
    assert.equal(usedAfterSuccess, Math.ceil(1000 * 0.75 + 100 * 4.5));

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
    if (originalKey === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = originalKey;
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
  const keys = [process.env.OPENAI_API_KEY, process.env.RESEND_API_KEY];
  delete process.env.OPENAI_API_KEY;
  delete process.env.RESEND_API_KEY;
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
    if (keys[0]) process.env.OPENAI_API_KEY = keys[0];
    if (keys[1]) process.env.RESEND_API_KEY = keys[1];
    await new Promise<void>((ok) => server.close(() => ok()));
    await db.close();
  }
});
