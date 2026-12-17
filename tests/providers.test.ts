import { afterEach, test } from "node:test";
import { strict as assert } from "node:assert";
import { extract, intakeModel } from "../server/intake.ts";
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
