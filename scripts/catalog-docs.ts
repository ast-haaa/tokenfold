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
    "30-minute cache writes apply to the GPT-6 entries; earlier models (`gpt-5.4-mini`, `gpt-4o`) use ordinary input pricing on misses. Minimum cacheable prefix is 1,024 tokens scaling in 128-token blocks. The engine uses 24-hour Batch API pricing (50% off) and does not combine Batch with Prompt Caching per OpenAI documentation. Requests above 272K input tokens trigger long-context pricing; the editor caps input at 96,000 tokens inside the standard tier.",
  Anthropic:
    "Uses the five-minute cache write price (1.25x input) with a 512-token minimum prefix. Claude Haiku 5.5 uses <=100K prompt rates ($0.10/$0.50; >100K shifts to $0.50/$2.50, cache read $0.05, write $0.625); the editor caps input at 96,000 tokens inside the <=100K tier. Message Batches apply a 50% discount and stack multiplicatively with Prompt Caching (with best-effort batch cache hits).",
  Google:
    "Uses implicit cache hits only with a 4,096-token minimum prefix; explicit cache storage is outside this model. Dated Gemini 4 rates precede the announced January 12, 2027 1.25x cache-write change. Batch API discounts input and output by 50%; Gemini 4 applies implicit caching across Batch, while Gemini 3.5 Flash-Lite bills batch cache reads at the standard $0.03 read rate.",
  Mistral:
    "Mistral Large 4 lists a $0.07/1M cached input rate with 64-token cache blocks. Mistral Small 4 and Ministral 3 (3B) list no cached input rate (`—`) on the official pricing table, so prompt caching savings are disabled (`read: null`). Batch text runs at 50% off without documented stacking with caching.",
  DeepSeek:
    "Uses peak rates for both direct plans (`deepseek-v4-pro` and `deepseek-flash`). Off-peak is half these rates during off-peak UTC windows. Uses 64-token cache storage blocks. Legacy aliases resolve to Flash. The rate card provides no third mid-tier endpoint or 24-hour batch discount.",
  "Together AI":
    "Uses serverless inference (`Kimi K3.1 Pro`, `DeepSeek V4.1 Flash 1214` FP4 endpoint). Together AI's 50% batch discount list applies only to selected audio models, so these text models use ordinary rates for deferred traffic. GLM-5.3-Flash costs .15 input, .50 output and .03 cached input per 1M tokens. Cache write misses use standard input pricing. No batch discount is assumed. The 4,096-token minimum prefix is a conservative implementation assumption, not a published GLM-specific threshold.",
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
      "  - Prompt caching: " +
      (m.read === null
        ? "unpublished or not listed on official pricing grid, savings disabled"
        : "write $" +
          m.write +
          " / read $" +
          m.read +
          " per 1M (min " +
          m.minPrefix +
          " tokens, " +
          m.cacheBlock +
          "-token blocks)") +
      ". Batch: input $" +
      Number((m.input * m.batch).toFixed(6)) +
      " / output $" +
      Number((m.output * m.batch).toFixed(6)) +
      " per 1M (stacking: " +
      m.batchCacheMode +
      "). [Official rates](" +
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
  "- Discount eligibility: [OpenAI Batch](https://developers.openai.com/api/docs/guides/batch), [Together batch models](https://docs.together.ai/docs/inference/batch/overview), [Mistral batch](https://docs.mistral.ai/capabilities/batch).\n";
pricing +=
  "- The 80% warm-hit rate, minimum 4,096-token threshold for Together Kimi/DeepSeek, task-specific easy-request shares and fictional 20% commitment are modelling assumptions. Non-stacking providers (OpenAI, Mistral) choose the cheaper of ordinary batch or cached online per deferrable pool without double-counting. Confirm these inputs in billing telemetry.\n";
await writeFile("PRICING_SOURCES.md", pricing);
const proof: Record<string, [string, string]> = {
  "gpt-6.3-astra": [
    "https://developers.openai.com/api/docs/models/gpt-6.3-astra",
    "Benchmark evidence: Artificial Analysis Intelligence Index ~64 (max effort) and ~67.3% on Terminal-Bench 4.1. Engineering judgment: Frontier (3) across all six tasks as the flagship baseline for quality-sensitive evaluation.",
  ],
  "gpt-6.2-sol": [
    "https://developers.openai.com/api/docs/models/gpt-6.2-sol",
    "Benchmark evidence: Artificial Analysis Intelligence Index ~57 (max effort) with strong automation and science scores; OpenAI positions Sol for everyday coding and reasoning. Engineering judgment: Code frontier shortlist (3); balanced (2) on chat, extraction, summary, RAG and agents.",
  ],
  "gpt-6-luna": [
    "https://developers.openai.com/api/docs/models/gpt-6-luna",
    "Benchmark evidence: Artificial Analysis Intelligence Index ~28–37 across reasoning effort tiers, optimized for speed and 1M context. Engineering judgment: Economy (1) for general tasks; balanced (2) only for fixed-schema extraction/classification.",
  ],
  "gpt-4o": [
    "https://developers.openai.com/api/docs/models/gpt-4o",
    "Benchmark evidence: Legacy GPT-4-class general baseline documented by OpenAI; superseded by GPT-6/5.4 tiers. Engineering judgment: Balanced (2) across tasks and retained only when selected as an existing workload baseline.",
  ],
  "gpt-5.4-mini": [
    "https://developers.openai.com/api/docs/models/gpt-5.4-mini",
    "Benchmark evidence: OpenAI documents structured coding, computer-use and subagent capability on the GPT-5.4 mini model card. Engineering judgment: Balanced (2) across tasks while leaving frontier headroom to GPT-6.2/6.3.",
  ],
  "claude-fable-5-2": [
    "https://platform.claude.com/docs/en/about-claude/pricing",
    "Benchmark evidence: Terminal-Bench ~65.8%–66.1% across agent harnesses and top-tier Artificial Analysis Intelligence Index. Engineering judgment: Frontier (3) across all six tasks; simpler chat/summary/extraction placements extrapolate from flagship reasoning.",
  ],
  "claude-sonnet-5-5": [
    "https://platform.claude.com/docs/en/about-claude/models/overview",
    "Benchmark evidence: Terminal-Bench 4.0/4.1 ~63.9%–70.6% and strong SWE-bench coding performance. Engineering judgment: Frontier (3) for code generation; balanced (2) for chat, extraction, summary, RAG and agents.",
  ],
  "claude-haiku-5-5": [
    "https://platform.claude.com/docs/en/about-claude/pricing",
    "Benchmark evidence: Terminal-Bench ~40.0% (trailing Sonnet/Fable on deep multi-step loops); Anthropic highlights high-volume routing and classification. Engineering judgment: Balanced (2) for bounded extraction; economy (1) elsewhere.",
  ],
  "gemini-4-carbon": [
    "https://aistudio.google.com/models/carbon",
    "Benchmark evidence: Artificial Analysis Intelligence Index up to ~60 with frontier GPQA/SWE-bench coding and security defense performance. Engineering judgment: Frontier (3) across all tasks as Google's flagship heavy-reasoning baseline.",
  ],
  "gemini-4-neon": [
    "https://aistudio.google.com/docs/models/gemini-4-neon",
    "Benchmark evidence: Artificial Analysis Intelligence Index ~61–62 (xhigh effort) with strong enterprise coding and agent evaluations. Engineering judgment: Frontier (3) for code; balanced (2) for other tasks pending workload-specific evals.",
  ],
  "gemini-4-hydrogen": [
    "https://aistudio.google.com/docs/models/gemini-4-hydrogen",
    "Benchmark evidence: Google AI Studio documents fast one-shot execution and everyday coding/agent suitability within Gemini 4. Engineering judgment: Balanced (2) across all six text tasks.",
  ],
  "gemini-3.5-flash-lite": [
    "https://aistudio.google.com/docs/models/gemini-3.5-flash-lite",
    "Benchmark evidence: Artificial Analysis Intelligence Index ~11.7 (standard), ~54.2% SWE-bench Pro, ~75%–83% GPQA Diamond (effort-dependent). Engineering judgment: Balanced (2) for fixed-schema extraction; economy (1) for chat, summary, code, RAG and agents.",
  ],
  "mistral-large-4": [
    "https://docs.mistral.ai/models/mistral-large-4-0",
    "Benchmark evidence: 1T-class sparse MoE open-weight model with strong Terminal-Bench / DeepSWE coding and long-context agent scores (~1M context). Engineering judgment: Frontier (3) for code and agents; balanced (2) for chat, extraction, summary and RAG.",
  ],
  "mistral-small-4": [
    "https://docs.mistral.ai/models/mistral-small-4-0-26-03",
    "Benchmark evidence: ~78% MMLU-Pro, ~57.1%–76.9% GPQA Diamond (effort-dependent) and ~64 LiveCodeBench in a 119B MoE (6B active) footprint. Engineering judgment: Balanced (2) across all tasks.",
  ],
  "ministral-3b": [
    "https://docs.mistral.ai/models/ministral-3-3b-25-12",
    "Benchmark evidence: ~70.7%–72.1% MMLU, ~53.4% GPQA Diamond (reasoning variant) and ~54.8% LiveCodeBench on a 3B edge footprint. Engineering judgment: Economy (1) on bounded tasks; excluded (0) from autonomous multi-step agents.",
  ],
  "deepseek-v4-pro": [
    "https://api-docs.deepseek.com/updates/",
    "Benchmark evidence: ~90.1%–92.8% GPQA Diamond, ~80.6%–95.2% SWE-bench Verified (~55.4% Pro) and ~67.9%–78.7% Terminal-Bench. Engineering judgment: Frontier (3) for code and agents; balanced (2) on chat, extraction, summary and RAG.",
  ],
  "deepseek-flash": [
    "https://api-docs.deepseek.com/updates/",
    "Benchmark evidence: December 2026 checkpoint scores ~61.1% on Terminal-Bench 4.1 and ~79% on SWE-bench Verified equivalents. Engineering judgment: Balanced (2) across tasks pending domain-specific evaluation.",
  ],
  "kimi-k3.1-pro": [
    "https://www.together.ai/models/kimi-k3-1-pro",
    "Benchmark evidence: ~94.2% GPQA Diamond, ~65.7%–68.2% Terminal-Bench 4.0, ~84.1%–87.7% MMMU-Pro and ~47 Artificial Analysis Intelligence Index. Engineering judgment: Frontier (3) for code, RAG and agents; balanced (2) on chat, extraction and summary.",
  ],
  "hosted-v4.1-flash": [
    "https://api-docs.deepseek.com/updates/",
    "Benchmark evidence: Hosted DeepSeek V4.1 Flash 1214 FP4 checkpoint (same Terminal-Bench ~61.1% family; quantization/hosting settings can affect tail accuracy). Engineering judgment: Balanced (2) across tasks.",
  ],
  "glm-5.3-flash": [
    "https://www.together.ai/models/glm-5-3-flash",
    "Evidence: Together AI describes GLM-5.3-Flash as a coding and agentic model with multimodal input and a 1M-token context window. These are provider-published capability claims, not independent benchmark scores. Engineering judgment: retain the catalog's conservative economy classification (1) pending held-out task-specific evaluation.",
  ],};
let tiers =
  "# Task-specific model tiers\n\nUse 0 for excluded, 1 for economy, 2 for balanced and 3 for frontier. The three user settings admit floors of 1, 2 and 3. For example, economy still excludes a model marked 0 for an agentic task. Each row below separates **Benchmark evidence** (public leaderboards and official model cards reviewed on " +
  checked +
  ") from **Engineering judgment** (editorial task placement).\n\n";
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
    " [Source](" +
    url +
    ") |\n";
}
tiers +=
  "\n## Benchmark vs judgment boundary\n\n- **Code generation & agentic workflows** draw directly on SWE-bench Verified/Pro, Terminal-Bench 4.0/4.1, and LiveCodeBench.\n- **Reasoning & RAG / Q&A** draw on GPQA Diamond, MMLU-Pro, MMMU-Pro, and Artificial Analysis Intelligence Index alongside long-context documentation.\n- **Chat assistant, extraction/classification, and summarisation** lack universal standardized quality floors across enterprise domains; placements in those columns are engineering judgments using general instruction-following proxies and structured-output support.\n\nAlways evaluate held-out production prompts before migrating traffic. A split plan only routes the fraction of traffic your application can deterministically classify as easy.\n\nTask column order: " +
  Object.values(tasks).join(", ") +
  ".\n";
await writeFile("MODEL_TIERS.md", tiers);
const prompts = [
  "# Plain-English intake",
  "",
  "The only inference call uses the configurable Gemini model " +
    "`GEMINI_MODEL`, defaulting to " +
    intakeModel +
    ". It sends a system instruction and user prompt with structured JSON output and no tools or retrieval. All cost math remains deterministic.",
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
  "The Gemini request uses responseMimeType=application/json, responseJsonSchema=workload, temperature=0 and maxOutputTokens=1600. The exact supplied schema follows.",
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
