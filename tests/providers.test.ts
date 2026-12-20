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
    assert.equal(
      target,
      `https://generativelanguage.googleapis.com/v1beta/models/${intakeModel}:generateContent`,
    );
    const payload = JSON.parse(String(opts?.body));
    assert.equal(payload.generationConfig.maxOutputTokens, 1600);
    assert.equal(payload.generationConfig.responseMimeType, "application/json");
    assert.ok(payload.generationConfig.responseJsonSchema);
    assert.equal(payload.contents[0].parts[0].text, phrase);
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
      candidates: [
        {
          finishReason: "STOP",
          content: { parts: [{ text: JSON.stringify(parsed) }] },
        },
      ],
    });
  };
  const result = await extract(phrase, "test-fixture");
  assert.equal(result.lines[1].requests, 200000);
  assert.equal(result.lines[0].requests, 40000);
});
test("Gemini formatted request count reaches the editable intake shape", async () => {
  globalThis.fetch = async (target, opts) => {
    assert.equal(
      target,
      `https://generativelanguage.googleapis.com/v1beta/models/${intakeModel}:generateContent`,
    );
    const payload = JSON.parse(String(opts?.body));
    assert.equal(payload.generationConfig.responseJsonSchema.properties.lines.items.properties.requests.minimum, 1);
    assert.equal(payload.generationConfig.responseJsonSchema.properties.lines.items.properties.requests.maximum, 1_000_000_000);
    return Response.json({
      candidates: [
        {
          finishReason: "STOP",
          content: {
            parts: [
              JSON.stringify({
                lines: [
                  {
                    ...sample,
                    requests: "40,000",
                    inferred: ["model", "input", "output"],
                  },
                ],
              }),
            ].map((text) => ({ text })),
          },
        },
      ],
    });
  };
  const result = await extract(
    "We run 40,000 monthly support chats on GPT-4o",
    "test-fixture",
  );
  assert.equal(result.lines.length, 1);
  assert.equal(result.lines[0].requests, 40000);
  assert.equal(result.lines[0].inferred?.length, 3);
});
test("refused, truncated, malformed and unavailable provider replies fail extraction", async () => {
  for (const body of [
    { candidates: [] },
    {
      candidates: [
        { finishReason: "MAX_TOKENS", content: { parts: [{ text: "{}" }] } },
      ],
    },
    {
      candidates: [
        { finishReason: "STOP", content: { parts: [{ text: "not json" }] } },
      ],
    },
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
      assert.equal(payload.generationConfig.responseMimeType, "application/json");
      assert.ok(payload.generationConfig.responseJsonSchema);
      return Response.json({
        candidates: [
          {
            finishReason: "STOP",
            content: {
              parts: [{ text: JSON.stringify({ lines: [{ ...sample, inferred: [] }] }) }],
            },
          },
        ],
        usageMetadata: {
          promptTokenCount: 100,
          candidatesTokenCount: 20,
        },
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
    usageCostMicros({ promptTokenCount: -1 }),
    null,
  );
  // Gemini free-tier usage reconciles actual spend to zero.
  assert.equal(
    usageCostMicros({
      promptTokenCount: 2000,
      candidatesTokenCount: 200,
    }),
    0,
  );
  // executeIntake returns actual zero cost for Gemini free-tier usage.
  globalThis.fetch = async () =>
    Response.json({
      candidates: [
        {
          finishReason: "STOP",
          content: {
            parts: [{ text: JSON.stringify({ lines: [{ ...sample, inferred: [] }] }) }],
          },
        },
      ],
      usageMetadata: {
        promptTokenCount: 1500,
        candidatesTokenCount: 120,
      },
    });
  const res = await executeIntake(prepared, "test-fixture");
  assert.equal(res.actualMicros, 0);
});
