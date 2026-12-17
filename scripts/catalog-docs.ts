import { writeFile } from "node:fs/promises";
import {
  checked,
  models,
  providers,
  sources,
  tasks,
} from "../shared/catalog.ts";
import { prompt, outputSchema, intakeModel } from "../server/intake.ts";
const notes: Record<string, string> = {
  OpenAI:
    "30-minute cache writes apply to the GPT-6 entries. Earlier models use ordinary input pricing on misses. The engine uses 24-hour batch pricing.",
  Anthropic:
    "Use the five-minute cache write price and short-context Haiku rates. The editor caps input below the Haiku long-context price breakpoint.",
  Google:
    "Use implicit cache hits only. The dated Gemini 4 estimate precedes the announced January 2027 cache-write change. Explicit cache storage is outside this scenario.",
  Mistral:
    "Use the model-specific cached-input price and 64-token cache blocks. Batch text runs at half the ordinary rate.",
  DeepSeek:
    "Use peak rates for both plans. Off-peak is half these rates and depends on the request time. The two distinct direct endpoints are Pro and Flash. Legacy aliases resolve to Flash. The rate card provides no third mid-tier endpoint or 24-hour batch discount.",
  "Together AI":
    "Use serverless inference. The batch discount list applies only to selected audio models. These text models use ordinary rates for deferred traffic.",
};
let pricing =
  "# Published API prices\n\nAll rates are USD per one million billable text tokens. Cache misses use the write price shown below. Batch columns give the input and output rates before caching.\n";
for (const p of providers) {
  pricing += "\n## " + p + "\n\n" + notes[p] + "\n\n";
  for (const m of models.filter((m) => m.provider === p)) {
    pricing +=
      "- " +
      m.name +
      ": input $" +
      m.input +
      " / output $" +
      m.output +
      " per 1M tokens — [official pricing](" +
      sources[p] +
      ") — checked " +
      checked +
      "\n";
    pricing +=
      "  - Prompt caching: write $" +
      m.write +
      " / read " +
      (m.read === null ? "unpublished, savings disabled" : "$" + m.read) +
      " per 1M. Batch: input $" +
      Number((m.input * m.batch).toFixed(6)) +
      " / output $" +
      Number((m.output * m.batch).toFixed(6)) +
      " per 1M. [Official rates](" +
      sources[p] +
      ") — checked " +
      checked +
      "\n";
  }
}
pricing +=
  "\n## Scope and billing details\n\nThe baseline assumes standard, synchronous uncached traffic and no negotiated discount. Enter all billed output including reasoning. Regional pricing, tools, audio, storage, taxes and existing credits are outside the model.\n\n";
pricing +=
  "- Cache behaviour: [OpenAI](https://developers.openai.com/api/docs/guides/prompt-caching), [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-caching), [Google](https://aistudio.google.com/docs/caching), [Mistral](https://docs.mistral.ai/inference/conversations/advanced/prompt-caching), [DeepSeek](https://api-docs.deepseek.com/guides/kv_cache/).\n";
pricing +=
  "- Discount eligibility: [Together batch models](https://docs.together.ai/docs/inference/batch/overview), [Mistral batch](https://docs.mistral.ai/capabilities/batch).\n";
pricing +=
  "- The 80% warm-hit rate, minimum 4,096-token threshold for Together and Flash-Lite, task-specific easy-request shares and fictional 20% commitment are modelling assumptions. The engine prices cache and batch as alternative ways of serving a deferred request. Confirm these inputs in billing telemetry.\n";
await writeFile("PRICING_SOURCES.md", pricing);
const proof: Record<string, [string, string]> = {
  "gpt-6.3-astra": [
    "https://developers.openai.com/api/docs/models/gpt-6.3-astra",
    "Flagship for the hardest projects. Broad frontier placement is a conservative candidate set for quality-sensitive evaluation.",
  ],
  "gpt-6.2-sol": [
    "https://developers.openai.com/api/docs/models/gpt-6.2-sol",
    "Everyday production and coding guidance supports balanced general work and a coding shortlist.",
  ],
  "gpt-6-luna": [
    "https://developers.openai.com/api/docs/models/gpt-6-luna",
    "Efficient model for high-volume workloads. Narrow classification gets the higher tier.",
  ],
  "gpt-4o": [
    "https://developers.openai.com/api/docs/models/gpt-4o",
    "Legacy general-purpose baseline. The engine only offers it when a user already runs it.",
  ],
  "gpt-5.4-mini": [
    "https://developers.openai.com/api/docs/models/gpt-5.4-mini",
    "Provider specifically documents coding, computer use and subagents. Middle tier retains room for more demanding tasks.",
  ],
  "claude-fable-5-2": [
    "https://platform.claude.com/docs/en/about-claude/pricing",
    "Provider flags demanding reasoning and long-horizon agentic work. Frontier suitability for the simpler tasks is editorial extrapolation.",
  ],
  "claude-sonnet-5-5": [
    "https://platform.claude.com/docs/en/about-claude/models/overview",
    "General intelligence and speed support balanced usage. Coding placement reflects the Sonnet family’s software engineering focus.",
  ],
  "claude-haiku-5-5": [
    "https://platform.claude.com/docs/en/about-claude/pricing",
    "Provider singles out high-volume extraction, routing and classification, so extraction gets a higher floor than agentic execution.",
  ],
  "gemini-4-carbon": [
    "https://aistudio.google.com/models/carbon",
    "Advanced scientific reasoning, factual precision and long-horizon agents support the frontier shortlist.",
  ],
  "gemini-4-neon": [
    "https://aistudio.google.com/docs/models/gemini-4-neon",
    "Advanced coding and multimodal reasoning support coding headroom and balanced general tasks.",
  ],
  "gemini-4-hydrogen": [
    "https://aistudio.google.com/docs/models/gemini-4-hydrogen",
    "Efficient everyday coding and agent workloads support balanced scores across the supported text tasks.",
  ],
  "gemini-3.5-flash-lite": [
    "https://aistudio.google.com/docs/models/gemini-3.5-flash-lite",
    "Google describes simple data processing and high-throughput use. Fixed-schema extraction receives the strongest rating.",
  ],
  "mistral-large-4": [
    "https://docs.mistral.ai/models/mistral-large-4-0",
    "Provider highlights agentic capabilities and coding performance. General tasks retain balanced ratings pending task-specific evals.",
  ],
  "mistral-small-4": [
    "https://docs.mistral.ai/models/mistral-small-4-0-26-03",
    "Combines instruct, reasoning and coding in a compact model. Middle-tier placement reflects that breadth.",
  ],
  "ministral-3b": [
    "https://docs.mistral.ai/models/ministral-3-3b-25-12",
    "Smallest Ministral variant. Use bounded tasks as candidates and exclude autonomous multi-step work from the shortlist.",
  ],
  "deepseek-v4-pro": [
    "https://api-docs.deepseek.com/updates/",
    "Pro reasoning and agentic coding evidence supports the top coding and agent shortlist. Other tasks use the middle floor.",
  ],
  "deepseek-flash": [
    "https://api-docs.deepseek.com/updates/",
    "The December 14 update reports Terminal Bench and long-horizon improvements. Medium tier recognises broad capability without assuming equivalence on user data.",
  ],
  "kimi-k3.1-pro": [
    "https://www.together.ai/models/kimi-k3-1-pro",
    "Document QA results and agentic coding guidance support high retrieval, coding and agent tiers.",
  ],
  "hosted-v4.1-flash": [
    "https://api-docs.deepseek.com/updates/",
    "Same dated Flash model family at a different endpoint. Hosted settings can change latency and effective accuracy.",
  ],
  "qwen3.5-9b": [
    "https://www.together.ai/models/qwen3-5-9b",
    "Compact hosted model. Bounded extraction is a stronger fit than nuanced dialogue or complex tool execution.",
  ],
};
let tiers =
  "# Task-specific model tiers\n\nUse 0 for excluded, 1 for economy, 2 for balanced and 3 for frontier. The three user settings admit floors of 1, 2 and 3. For example, economy still excludes a model marked 0 for an agentic task. These ordinal scores are editorial judgments informed by the linked sources. They are neither measured pass rates nor guarantees.\n\n";
tiers +=
  "| Provider / model | Chat | Extract | Summary | Code | RAG | Agent | Evidence and placement rationale |\n|---|---:|---:|---:|---:|---:|---:|---|\n";
for (const m of models) {
  const [url, why] = proof[m.id];
  tiers +=
    "| " +
    m.provider +
    " / " +
    m.name +
    " | " +
    Object.values(m.tiers).join(" | ") +
    " | " +
    why +
    " [Evidence](" +
    url +
    ") |\n";
}
tiers +=
  "\nThe least directly evidenced tasks are summarisation and conversational tone. General-purpose instruction following is a proxy. Structured output support constrains syntax and still requires a semantic test. Compare quality on held-out requests from each actual workload before switching. A split plan only uses the relaxed tier for traffic the team can deterministically recognise as easy. Review routing precision in production.\n\nTask column order: " +
  Object.values(tasks).join(", ") +
  ".\n";
await writeFile("MODEL_TIERS.md", tiers);
const prompts = [
  "# Plain-English intake",
  "",
  "The only inference call uses the pinned OpenAI model " +
    intakeModel +
    ". It sends one system message and one user message with no tools or retrieval. All math is deterministic.",
  "",
  "## Exact system message",
  "",
  "~~~text",
  prompt,
  "~~~",
  "",
  "## Exact user message",
  "",
  "The unmodified description supplied in the editor is the entire user message. There is no user-message wrapper.",
  "",
  "## Structured output",
  "",
  "The request uses response_format.type=json_schema, name=workload, strict=true, reasoning_effort=none and max_completion_tokens=1600. The exact supplied schema follows.",
  "",
  "~~~json",
  JSON.stringify(outputSchema, null, 2),
  "~~~",
  "",
  "## Validation and review",
  "",
  "Application validation further requires 1–8 lines, positive integral requests no greater than one billion, 1–96,000 input tokens, 1–8,192 output tokens, integer percentages from 0 through 100 and known field names in inferred. A refusal, empty set, unknown model, extra property, malformed JSON or truncated answer falls back to manual entry. An inferred field remains marked until edited. Estimates stay paused until the user confirms the extracted lines.",
  "",
  "## What the design had to handle",
  "",
  "Consider a 40k/month support bot with a long shared prefix, plus a nightly 200k/month ticket tagger. A single-object response cannot represent both jobs. A bare array of estimates also loses the distinction between supplied facts and a guessed model on the second job. The final contract carries a separate inferred array per job. The fixture tests reject a string count, missing or unrecognised fields and out-of-range percentages. These are schema experiments. No live model-response evaluation was recorded in this build.",
  "",
  "The request body is UTF-8 byte-bounded before transmission, times out after 15 seconds and makes no automatic retry. See ARCHITECTURE.md for the reservation arithmetic.",
  "",
];
await writeFile("PROMPTS.md", prompts.join("\n"));
