import test from "node:test";
import assert from "node:assert/strict";
import { byId, models } from "../shared/catalog.ts";
import { calculate, charges, evaluate } from "../shared/engine.ts";
import { sample } from "../shared/schema.ts";
const near = (a: number, b: number) =>
  assert.ok(Math.abs(a - b) < 1e-7, `${a} differs from ${b}`);
test("baseline separates actual input and output rates", () => {
  const r = charges(sample, byId["gpt-4o"]);
  near(r.input, 500);
  near(r.output, 500);
  near(r.list, 1000);
});
test("cache includes misses at write price and discounts only repeated tokens", () => {
  const line = { ...sample, input: 4000, prefix: 50, requests: 1000, batch: 0 };
  const r = charges(line, byId["claude-sonnet-5-5"]);
  near(r.caching, 2 * (2 - (0.8 * 0.1 + 0.2 * 2.5)));
});
test("a short prefix and a single cold request earn zero cache savings", () => {
  const m = byId["claude-sonnet-5-5"];
  near(charges({ ...sample, input: 511, prefix: 100 }, m).caching, 0);
  near(
    charges({ ...sample, requests: 1, input: 2000, prefix: 100 }, m).caching,
    0,
  );
});
test("batch and caching follow provider stacking rules without double-counting", () => {
  // OpenAI does not stack batch and caching: 70% deferrable traffic chooses 50% batch over caching,
  // so caching applies only to the 30% synchronous pool and batch applies cleanly to the 70% batch pool.
  const line = { ...sample, prefix: 100, batch: 70 };
  const oa = charges(line, byId["gpt-6.2-sol"]);
  const syncOnly = charges({ ...line, batch: 0 }, byId["gpt-6.2-sol"], 0.3);
  near(oa.caching, syncOnly.caching);
  near(oa.batch, oa.list * 0.7 * 0.5);
  near(oa.net, oa.list - oa.caching - oa.batch);

  // When OpenAI cached online is cheaper than 50% batch even on deferrable traffic,
  // deferrable traffic stays on cached online with zero batch credit.
  const cacheDominant = {
    ...sample,
    input: 10000,
    output: 50,
    prefix: 95,
    batch: 100,
  };
  const oaCacheWin = charges(cacheDominant, byId["gpt-6.3-astra"]);
  near(oaCacheWin.batch, 0);
  near(oaCacheWin.net, oaCacheWin.list - oaCacheWin.caching);

  // Anthropic stacks 50% batch multiplicatively on top of prompt caching without double-counting.
  const claude = charges(line, byId["claude-sonnet-5-5"]);
  const fullCaching =
    charges({ ...line, batch: 0 }, byId["claude-sonnet-5-5"], 0.3).caching +
    charges({ ...line, batch: 0 }, byId["claude-sonnet-5-5"], 0.7).caching;
  near(claude.caching, fullCaching);
  near(
    claude.batch,
    (claude.list * 0.7 -
      charges({ ...line, batch: 0 }, byId["claude-sonnet-5-5"], 0.7).caching) *
      0.5,
  );
  near(claude.net, claude.list - claude.caching - claude.batch);

  // Gemini 3.5 Flash-Lite discounts uncached/output 50% in batch while keeping standard cache read floor ($0.03).
  const flashLite = charges(
    { ...sample, input: 10000, output: 200, prefix: 50, batch: 100 },
    byId["gemini-3.5-flash-lite"],
  );
  near(flashLite.batch, flashLite.list * 0.5);
  const expectedBatchCache =
    (Math.max(0, 0.15 - (0.8 * 0.03 + 0.2 * 0.15)) * 100000 * 5000) / 1e6;
  near(flashLite.caching, expectedBatchCache);
  near(flashLite.net, flashLite.list - flashLite.caching - flashLite.batch);
});
test("OpenAI 128-token blocks and uncached models respect provider cache limits", () => {
  const oa = charges(
    { ...sample, input: 2000, prefix: 55, batch: 0 },
    byId["gpt-6.2-sol"],
  );
  // 2000 * 55% = 1100 -> floored to 1024 (8 * 128)
  near(oa.caching, ((2 - (0.8 * 0.1 + 0.2 * 2.5)) * 100000 * 1024) / 1e6);
  // Mistral Small 4 and Ministral 3B have no listed cache read discount
  for (const id of ["mistral-small-4", "ministral-3b"]) {
    near(
      charges({ ...sample, input: 8000, prefix: 90, batch: 0 }, byId[id])
        .caching,
      0,
    );
  }
  // DeepSeek has no 24-hour batch discount; batch=100 equals batch=0
  const ds0 = charges(
    { ...sample, batch: 0, prefix: 80 },
    byId["deepseek-flash"],
  );
  const ds100 = charges(
    { ...sample, batch: 100, prefix: 80 },
    byId["deepseek-flash"],
  );
  near(ds0.net, ds100.net);
  near(ds100.batch, 0);
});
test("a replaced model earns no credit for its cache and batch discounts", () => {
  const r = evaluate({ ...sample, input: 8000, prefix: 80, batch: 100 });
  assert.notEqual(r.selected, sample.model);
  assert.equal(r.share, 0);
  const replacement = charges(r.line, byId[r.selected]);
  near(r.levers.caching, replacement.caching);
  near(r.levers.batch, replacement.batch);
  near(
    Object.values(r.levers).reduce((s, n) => s + n, 0),
    r.current - r.optimized,
  );
});
test("frontier applies to every request even when it increases spend", () => {
  const r = evaluate({
    ...sample,
    model: "ministral-3b",
    quality: "frontier",
    task: "chat",
  });
  assert.equal(r.share, 0);
  assert.equal(byId[r.selected].tiers.chat, 3);
  assert.ok(r.savings < 0);
});
test("routing leaves complex requests on the current model", () => {
  const r = evaluate({
    ...sample,
    model: "mistral-small-4",
    task: "chat",
    quality: "balanced",
    batch: 0,
    prefix: 0,
  });
  assert.equal(r.share, 0.25);
  near(
    r.optimized,
    charges(r.line, byId[r.line.model], 0.75).list +
      charges(r.line, byId[r.selected], 0.25).list,
  );
  assert.equal(r.levers.downgrade, 0);
});
test("an efficient workload can have exactly zero savings", () => {
  const r = evaluate({
    ...sample,
    model: "ministral-3b",
    quality: "economy",
    prefix: 0,
    batch: 0,
  });
  near(r.savings, 0);
});
test("catalog entries are unique and no unsupported prototype identifiers remain", () => {
  const ids = models.map((model) => model.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(!ids.includes("qwen3.5-9b"));
  assert.ok(ids.every((id) => /^[a-z0-9][a-z0-9.-]*$/.test(id)));
});
test("a current model that meets the quality floor is never replaced by a more expensive configuration", () => {
  const r = evaluate({
    ...sample,
    model: "gpt-6.3-astra",
    quality: "frontier",
    task: "chat",
    prefix: 100,
    batch: 100,
  });
  assert.equal(byId[r.selected].tiers.chat, 3);
  assert.equal(r.share, 0);
  assert.ok(r.optimized <= r.current + 1e-9);
});
test("commitment applies once after all levers across multiple lines", () => {
  const lines = [sample, { ...sample, requests: 3700 }];
  const a = calculate(lines),
    b = calculate(lines, true);
  near(b.technicalOptimized, a.technicalOptimized);
  near(b.optimized, a.optimized * 0.8);
  near(b.levers.commitment, a.optimized * 0.2);
  near(b.annual, 12 * b.monthly);
  near(
    b.monthly,
    Object.values(b.levers).reduce((s, n) => s + n, 0),
  );
});
test("each option meets the stated quality tier and is sorted by net cost", () => {
  const r = evaluate(sample);
  assert.equal(r.options.length, 3);
  assert.ok(r.options.every((x) => x.tier >= 2));
  assert.ok(r.options[0].net <= r.options[1].net);
});
test("handles zero token counts, extreme workloads, single requests, and invalid inputs", () => {
  const zeroOut = charges(
    { ...sample, output: 0, prefix: 0, batch: 0 },
    byId["gpt-4o"],
  );
  near(zeroOut.output, 0);
  near(zeroOut.list, 500);
  const zeroAll = evaluate({
    ...sample,
    requests: 0,
    input: 0,
    output: 0,
    prefix: 0,
    batch: 0,
  });
  near(zeroAll.current, 0);
  near(zeroAll.optimized, 0);
  near(zeroAll.savings, 0);

  // Single request never splits into fractional routed requests
  const single = evaluate({
    ...sample,
    model: "mistral-small-4",
    requests: 1,
    prefix: 0,
    batch: 0,
  });
  assert.equal(single.share, 0);

  // Extreme workload produces finite reconciled totals
  const extreme = calculate(
    [
      {
        model: "gpt-6.3-astra",
        requests: 1_000_000_000,
        input: 96_000,
        output: 8_192,
        task: "agent",
        quality: "frontier",
        prefix: 90,
        batch: 50,
      },
    ],
    true,
  );
  assert.ok(Number.isFinite(extreme.monthly));
  assert.ok(Number.isFinite(extreme.annual));
  near(
    extreme.monthly,
    Object.values(extreme.levers).reduce((s, n) => s + n, 0),
  );

  // Invalid inputs fail closed
  for (const bad of [
    { ...sample, requests: 0 },
    { ...sample, input: 0 },
    { ...sample, output: 0 },
    { ...sample, prefix: 101 },
    { ...sample, batch: -1 },
    { ...sample, requests: Number.NaN },
    { ...sample, model: "missing-model" },
  ]) {
    assert.throws(() => calculate([bad]));
  }
  assert.throws(() => charges({ ...sample, input: -1 }, byId["gpt-4o"]));
  assert.throws(() =>
    charges({ ...sample, requests: Number.POSITIVE_INFINITY }, byId["gpt-4o"]),
  );
});
