import test from "node:test";
import assert from "node:assert/strict";
import { byId } from "../shared/catalog.ts";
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
test("batch saves only the incremental difference on deferrable traffic", () => {
  const line = { ...sample, prefix: 100, batch: 70 };
  const r = charges(line, byId["claude-sonnet-5-5"]);
  near(
    r.net,
    0.3 * (r.list - r.caching) +
      0.7 * Math.min(r.list - r.caching, r.list * 0.5),
  );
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
test("commitment applies once after all levers across multiple lines", () => {
  const lines = [sample, { ...sample, requests: 3700 }];
  const a = calculate(lines),
    b = calculate(lines, true);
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
