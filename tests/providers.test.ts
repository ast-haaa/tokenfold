import { afterEach, test } from "node:test";
import { strict as assert } from "node:assert";
import {
  executeIntake,
  extract,
  InputBudgetError,
  intakeModel,
  prepareIntake,
  usageCostMicros,
} from "../server/intake.ts";
import { sample } from "../shared/schema.ts";
const originalFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = originalFetch;
});
test("structured provider request parses two jobs and marks uncertain estimates", async () => {
  const phrase =
    "40k monthly support chats on GPT-4-class models and a nightly job tagging 200k tickets";
  globalThis.fetch = async (target, opts) => {
    assert.equal(target, "https://api.openai.com/v1/chat/completions");
    const payload = JSON.parse(String(opts?.body));
    assert.equal(payload.model, intakeModel);
    assert.equal(payload.max_completion_tokens, 1600);
    assert.equal(payload.response_format.json_schema.strict, true);
    assert.equal(payload.messages[1].content, phrase);
    const parsed = {
      lines: [
        {
          ...sample,
          requests: 40000,
          inferred: ["model", "input", "output", "prefix", "batch", "quality"],
        },
        {
          ...sample,
          task: "extract",
          requests: 200000,
          batch: 100,
          inferred: ["model", "input", "output", "prefix", "batch", "quality"],
        },
      ],
    };
    return Response.json({
      choices: [
        { finish_reason: "stop", message: { content: JSON.stringify(parsed) } },
      ],
    });
  };
  const result = await extract(phrase, "test-fixture");
  assert.equal(result.lines[1].requests, 200000);
  assert.equal(result.lines[0].requests, 40000);
});
test("refused, truncated, malformed and unavailable provider replies fail extraction", async () => {
  for (const body of [
    { choices: [] },
    { choices: [{ finish_reason: "length", message: { content: "{}" } }] },
    { choices: [{ finish_reason: "stop", message: { refusal: "unable" } }] },
    { choices: [{ finish_reason: "stop", message: { content: "not json" } }] },
  ]) {
    globalThis.fetch = async () => Response.json(body);
    await assert.rejects(
      extract("A support bot handles 40000 chats each month", "test-fixture"),
    );
  }
  globalThis.fetch = async () => {
    throw new Error("timeout");
  };
  await assert.rejects(extract("A nightly extraction job", "test-fixture"));
});
test(
  "transient provider failures are retried once without changing the schema",
  async () => {
    let calls = 0;
    globalThis.fetch = async (_target, opts) => {
      calls++;
      if (calls === 1) return new Response("temporary", { status: 503 });
      const payload = JSON.parse(String(opts?.body));
      assert.equal(payload.model, intakeModel);
      assert.equal(payload.response_format.json_schema.strict, true);
      return Response.json({
        choices: [
          {
            finish_reason: "stop",
            message: {
              content: JSON.stringify({ lines: [{ ...sample, inferred: [] }] }),
            },
          },
        ],
        usage: { prompt_tokens: 100, completion_tokens: 20 },
      });
    };
    const result = await extract(
      "A support assistant handles 10000 chats",
      "test-fixture",
    );
    assert.equal(calls, 2);
    assert.equal(result.lines.length, 1);
  },
);
test("intake preparation bounds worst-case cost and reconciles actual usage conservatively", async () => {
  const prepared = prepareIntake("40k monthly chats on GPT-4o with 2k input");
  assert.ok(prepared.bytes <= 16_000);
  assert.ok(prepared.worstCaseMicros > 0 && prepared.worstCaseMicros <= 22_200);
  assert.throws(() => prepareIntake("x".repeat(20_000)), InputBudgetError);
  // Missing or invalid usage returns null so worst-case reservation stays locked
  assert.equal(usageCostMicros(undefined), null);
  assert.equal(
    usageCostMicros({ prompt_tokens: -1, completion_tokens: 10 }),
    null,
  );
  // Valid usage computes microdollars conservatively (rounding up)
  assert.equal(
    usageCostMicros({
      prompt_tokens: 2000,
      completion_tokens: 200,
      prompt_tokens_details: { cached_tokens: 1000 },
    }),
    Math.ceil(1000 * 0.75 + 1000 * 0.075 + 200 * 4.5),
  );
  // executeIntake returns actualMicros when usage is present
  globalThis.fetch = async () =>
    Response.json({
      choices: [
        {
          finish_reason: "stop",
          message: {
            content: JSON.stringify({ lines: [{ ...sample, inferred: [] }] }),
          },
        },
      ],
      usage: { prompt_tokens: 1500, completion_tokens: 120 },
    });
  const res = await executeIntake(prepared, "test-fixture");
  assert.equal(res.actualMicros, Math.ceil(1500 * 0.75 + 120 * 4.5));
});
