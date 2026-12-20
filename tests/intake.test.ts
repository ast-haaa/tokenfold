import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  intakeModel,
  outputSchema,
  parseIntake,
  prompt,
} from "../server/intake.ts";
import { sample } from "../shared/schema.ts";
const row = { ...sample, inferred: ["input", "output"] };
test("validated multi-job output preserves inferred and explicit fields", () => {
  const r = parseIntake(
    JSON.stringify({
      lines: [
        { ...row, inferred: ["input", "output", "input"] },
        { ...row, task: "extract", prefix: 0 },
      ],
    }),
  );
  assert.equal(r.lines.length, 2);
  assert.deepEqual(r.lines[0].inferred, ["input", "output"]);
  assert.equal(r.lines[1].prefix, 0);
});
test("formatted monthly request counts normalize to validated integers", () => {
  for (const [value, expected] of [
    ["40,000", 40000],
    ["40k", 40000],
    ["100,000", 100000],
  ] as const) {
    const r = parseIntake(
      JSON.stringify({
        lines: [{ ...row, requests: value }],
      }),
    );
    assert.equal(r.lines[0].requests, expected);
  }
});
test("invalid formatted request counts fail strict validation instead of receiving defaults", () => {
  for (const value of ["many", "-40k", "0", "", null]) {
    assert.throws(() =>
      parseIntake(
        JSON.stringify({
          lines: [{ ...row, requests: value }],
        }),
      ),
    );
  }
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
test("PROMPTS.md stays synchronized with intake model, system prompt, and JSON schema", () => {
  const doc = readFileSync("PROMPTS.md", "utf8");
  assert.ok(doc.includes(intakeModel));
  assert.ok(doc.includes(prompt));
  assert.ok(doc.includes(JSON.stringify(outputSchema, null, 2)));
});
