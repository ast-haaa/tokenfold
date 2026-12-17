# Published API prices

All rates are USD per one million billable text tokens. Cache misses use the write price shown below. Batch columns give the input and output rates before caching.

## OpenAI

30-minute cache writes apply to the GPT-6 entries. Earlier models use ordinary input pricing on misses. The engine uses 24-hour batch pricing.

- GPT-6.3 Astra: input $8 / output $40 per 1M tokens — [official pricing](https://developers.openai.com/api/docs/pricing) — checked 2026-12-16
  - Prompt caching: write $10 / read $0.4 per 1M. Batch: input $4 / output $20 per 1M. [Official rates](https://developers.openai.com/api/docs/pricing) — checked 2026-12-16
- GPT-6.2 Sol: input $2 / output $10 per 1M tokens — [official pricing](https://developers.openai.com/api/docs/pricing) — checked 2026-12-16
  - Prompt caching: write $2.5 / read $0.1 per 1M. Batch: input $1 / output $5 per 1M. [Official rates](https://developers.openai.com/api/docs/pricing) — checked 2026-12-16
- GPT-6 Luna: input $0.1 / output $0.5 per 1M tokens — [official pricing](https://developers.openai.com/api/docs/pricing) — checked 2026-12-16
  - Prompt caching: write $0.125 / read $0.01 per 1M. Batch: input $0.05 / output $0.25 per 1M. [Official rates](https://developers.openai.com/api/docs/pricing) — checked 2026-12-16
- GPT-4o: input $2.5 / output $10 per 1M tokens — [official pricing](https://developers.openai.com/api/docs/pricing) — checked 2026-12-16
  - Prompt caching: write $2.5 / read $1.25 per 1M. Batch: input $1.25 / output $5 per 1M. [Official rates](https://developers.openai.com/api/docs/pricing) — checked 2026-12-16
- GPT-5.4 mini: input $0.75 / output $4.5 per 1M tokens — [official pricing](https://developers.openai.com/api/docs/pricing) — checked 2026-12-16
  - Prompt caching: write $0.75 / read $0.075 per 1M. Batch: input $0.375 / output $2.25 per 1M. [Official rates](https://developers.openai.com/api/docs/pricing) — checked 2026-12-16

## Anthropic

Use the five-minute cache write price and short-context Haiku rates. The editor caps input below the Haiku long-context price breakpoint.

- Claude Fable 5.2: input $8 / output $40 per 1M tokens — [official pricing](https://platform.claude.com/docs/en/about-claude/pricing) — checked 2026-12-16
  - Prompt caching: write $10 / read $0.2 per 1M. Batch: input $4 / output $20 per 1M. [Official rates](https://platform.claude.com/docs/en/about-claude/pricing) — checked 2026-12-16
- Claude Sonnet 5.5: input $2 / output $10 per 1M tokens — [official pricing](https://platform.claude.com/docs/en/about-claude/pricing) — checked 2026-12-16
  - Prompt caching: write $2.5 / read $0.1 per 1M. Batch: input $1 / output $5 per 1M. [Official rates](https://platform.claude.com/docs/en/about-claude/pricing) — checked 2026-12-16
- Claude Haiku 5.5: input $0.1 / output $0.5 per 1M tokens — [official pricing](https://platform.claude.com/docs/en/about-claude/pricing) — checked 2026-12-16
  - Prompt caching: write $0.125 / read $0.01 per 1M. Batch: input $0.05 / output $0.25 per 1M. [Official rates](https://platform.claude.com/docs/en/about-claude/pricing) — checked 2026-12-16

## Google

Use implicit cache hits only. The dated Gemini 4 estimate precedes the announced January 2027 cache-write change. Explicit cache storage is outside this scenario.

- Gemini 4 Carbon: input $4 / output $20 per 1M tokens — [official pricing](https://aistudio.google.com/docs/pricing) — checked 2026-12-16
  - Prompt caching: write $4 / read $0.2 per 1M. Batch: input $2 / output $10 per 1M. [Official rates](https://aistudio.google.com/docs/pricing) — checked 2026-12-16
- Gemini 4 Neon: input $3 / output $15 per 1M tokens — [official pricing](https://aistudio.google.com/docs/pricing) — checked 2026-12-16
  - Prompt caching: write $3 / read $0.15 per 1M. Batch: input $1.5 / output $7.5 per 1M. [Official rates](https://aistudio.google.com/docs/pricing) — checked 2026-12-16
- Gemini 4 Hydrogen: input $1.5 / output $7.5 per 1M tokens — [official pricing](https://aistudio.google.com/docs/pricing) — checked 2026-12-16
  - Prompt caching: write $1.5 / read $0.075 per 1M. Batch: input $0.75 / output $3.75 per 1M. [Official rates](https://aistudio.google.com/docs/pricing) — checked 2026-12-16
- Gemini 3.5 Flash-Lite: input $0.3 / output $2.5 per 1M tokens — [official pricing](https://aistudio.google.com/docs/pricing) — checked 2026-12-16
  - Prompt caching: write $0.3 / read $0.03 per 1M. Batch: input $0.15 / output $1.25 per 1M. [Official rates](https://aistudio.google.com/docs/pricing) — checked 2026-12-16

## Mistral

Use the model-specific cached-input price and 64-token cache blocks. Batch text runs at half the ordinary rate.

- Mistral Large 4: input $0.7 / output $2.1 per 1M tokens — [official pricing](https://docs.mistral.ai/inference/pricing) — checked 2026-12-16
  - Prompt caching: write $0.7 / read $0.07 per 1M. Batch: input $0.35 / output $1.05 per 1M. [Official rates](https://docs.mistral.ai/inference/pricing) — checked 2026-12-16
- Mistral Small 4: input $0.15 / output $0.6 per 1M tokens — [official pricing](https://docs.mistral.ai/inference/pricing) — checked 2026-12-16
  - Prompt caching: write $0.15 / read $0.015 per 1M. Batch: input $0.075 / output $0.3 per 1M. [Official rates](https://docs.mistral.ai/inference/pricing) — checked 2026-12-16
- Ministral 3B: input $0.1 / output $0.1 per 1M tokens — [official pricing](https://docs.mistral.ai/inference/pricing) — checked 2026-12-16
  - Prompt caching: write $0.1 / read $0.01 per 1M. Batch: input $0.05 / output $0.05 per 1M. [Official rates](https://docs.mistral.ai/inference/pricing) — checked 2026-12-16

## DeepSeek

Use peak rates for both plans. Off-peak is half these rates and depends on the request time. The two distinct direct endpoints are Pro and Flash. Legacy aliases resolve to Flash. The rate card provides no third mid-tier endpoint or 24-hour batch discount.

- DeepSeek V4 Pro: input $1.32 / output $3.96 per 1M tokens — [official pricing](https://api-docs.deepseek.com/quick_start/pricing/) — checked 2026-12-16
  - Prompt caching: write $1.32 / read $0.044 per 1M. Batch: input $1.32 / output $3.96 per 1M. [Official rates](https://api-docs.deepseek.com/quick_start/pricing/) — checked 2026-12-16
- DeepSeek V4.1 Flash: input $0.3 / output $1.2 per 1M tokens — [official pricing](https://api-docs.deepseek.com/quick_start/pricing/) — checked 2026-12-16
  - Prompt caching: write $0.3 / read $0.006 per 1M. Batch: input $0.3 / output $1.2 per 1M. [Official rates](https://api-docs.deepseek.com/quick_start/pricing/) — checked 2026-12-16

## Together AI

Use serverless inference. The batch discount list applies only to selected audio models. These text models use ordinary rates for deferred traffic.

- Kimi K3.1 Pro: input $2 / output $10 per 1M tokens — [official pricing](https://www.together.ai/pricing) — checked 2026-12-16
  - Prompt caching: write $2 / read $0.2 per 1M. Batch: input $2 / output $10 per 1M. [Official rates](https://www.together.ai/pricing) — checked 2026-12-16
- DeepSeek V4.1 Flash 1214: input $0.24 / output $0.96 per 1M tokens — [official pricing](https://www.together.ai/pricing) — checked 2026-12-16
  - Prompt caching: write $0.24 / read $0.0048 per 1M. Batch: input $0.24 / output $0.96 per 1M. [Official rates](https://www.together.ai/pricing) — checked 2026-12-16
- Qwen3.5 9B: input $0.17 / output $0.25 per 1M tokens — [official pricing](https://www.together.ai/pricing) — checked 2026-12-16
  - Prompt caching: write $0.17 / read unpublished, savings disabled per 1M. Batch: input $0.17 / output $0.25 per 1M. [Official rates](https://www.together.ai/pricing) — checked 2026-12-16

## Scope and billing details

The baseline assumes standard, synchronous uncached traffic and no negotiated discount. Enter all billed output including reasoning. Regional pricing, tools, audio, storage, taxes and existing credits are outside the model.

- Cache behaviour: [OpenAI](https://developers.openai.com/api/docs/guides/prompt-caching), [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-caching), [Google](https://aistudio.google.com/docs/caching), [Mistral](https://docs.mistral.ai/inference/conversations/advanced/prompt-caching), [DeepSeek](https://api-docs.deepseek.com/guides/kv_cache/).
- Discount eligibility: [Together batch models](https://docs.together.ai/docs/inference/batch/overview), [Mistral batch](https://docs.mistral.ai/capabilities/batch).
- The 80% warm-hit rate, minimum 4,096-token threshold for Together and Flash-Lite, task-specific easy-request shares and fictional 20% commitment are modelling assumptions. The engine prices cache and batch as alternative ways of serving a deferred request. Confirm these inputs in billing telemetry.
