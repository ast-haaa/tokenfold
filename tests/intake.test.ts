import test from "node:test";
import assert from "node:assert/strict";
import { parseIntake } from "../server/intake.ts";
import { sample } from "../shared/schema.ts";
const row = { ...sample, inferred: ["input", "output"] };
test("validated multi-job output preserves inferred and explicit fields", () => {
  const r = parseIntake(
    JSON.stringify({ lines: [row, { ...row, task: "extract", prefix: 0 }] }),
  );
  assert.equal(r.lines.length, 2);
  assert.deepEqual(r.lines[0].inferred, ["input", "output"]);
  assert.equal(r.lines[1].prefix, 0);
});
test("rejects malformed, refused, empty, and oversized responses", () => {
  for (const s of [
    "no",
    "{}",
    '{"lines":[]}',
    JSON.stringify({ lines: Array(9).fill(row) }),
  ])
    assert.throws(() => parseIntake(s));
});
test("invalid model, out-of-range counts, extra personal fields and unknown inference flags fail closed", () => {
  for (const change of [
    { model: "toString" },
    { requests: 0 },
    { input: "300" },
    { prefix: 101 },
    { output: 8200 },
    { email: "a@example.com" },
    { inferred: ["savings"] },
  ])
    assert.throws(() =>
      parseIntake(JSON.stringify({ lines: [{ ...row, ...change }] })),
    );
});
