import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { PGlite } from "@electric-sql/pglite";
import type { AddressInfo } from "node:net";
import { api } from "../server/api.ts";
import { migrate } from "../server/db.ts";
import { reserve } from "../server/storage.ts";
import { sample } from "../shared/schema.ts";

test("Postgres atomic quota cannot overshoot with concurrent reservations", async () => {
  const db = new PGlite();
  try {
    await migrate(db);
    const allowed = await Promise.all(
      Array.from({ length: 12 }, () => reserve(db, "test", 10, 4)),
    );
    assert.equal(allowed.filter(Boolean).length, 4);
    assert.ok(await reserve(db, "test", 11, 4));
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
