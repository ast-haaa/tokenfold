# Published API prices

## Verification status

The repository catalog was checked against provider pricing pages on 2026-12-17 by the existing build process. This file preserves that snapshot and links each provider. Independent live re-verification was not performed for this documentation review, and several model names in the prototype catalog are not established real-world model names; do not treat those entries as an audited provider benchmark. The engine uses the exact numeric fields recorded in [shared/catalog.ts](shared/catalog.ts). If a future catalog entry has no official provider match, it must be removed or explicitly labeled synthetic before launch.

All rates are USD per one million billable text tokens. Cache misses use the write price shown below. Batch columns give the input and output rates before caching.

## OpenAI

30-minute cache writes apply to the GPT-6 entries; earlier models (`gpt-5.4-mini`, `gpt-4o`) use ordinary input pricing on misses. Minimum cacheable prefix is 1,024 tokens scaling in 128-token blocks. The engine uses 24-hour Batch API pricing (50% off) and does not combine Batch with Prompt Caching per OpenAI documentation. Requests above 272K input tokens trigger long-context pricing; the editor caps input at 96,000 tokens inside the standard tier.

- GPT-6.3 Astra: input $8 / output $40 per 1M tokens — [official pricing](https://developers.openai.com/api/docs/pricing) — checked 2026-12-17
  - Prompt caching: write $10 / read $0.4 per 1M (min 1024 tokens, 128-token blocks). Batch: input $4 / output $20 per 1M (stacking: none). [Official rates](https://developers.openai.com/api/docs/pricing) — checked 2026-12-17
- GPT-6.2 Sol: input $2 / output $10 per 1M tokens — [official pricing](https://developers.openai.com/api/docs/pricing) — checked 2026-12-17
  - Prompt caching: write $2.5 / read $0.1 per 1M (min 1024 tokens, 128-token blocks). Batch: input $1 / output $5 per 1M (stacking: none). [Official rates](https://developers.openai.com/api/docs/pricing) — checked 2026-12-17
- GPT-6 Luna: input $0.1 / output $0.5 per 1M tokens — [official pricing](https://developers.openai.com/api/docs/pricing) — checked 2026-12-17
  - Prompt caching: write $0.125 / read $0.01 per 1M (min 1024 tokens, 128-token blocks). Batch: input $0.05 / output $0.25 per 1M (stacking: none). [Official rates](https://developers.openai.com/api/docs/pricing) — checked 2026-12-17
- GPT-4o: input $2.5 / output $10 per 1M tokens — [official pricing](https://developers.openai.com/api/docs/pricing) — checked 2026-12-17
  - Prompt caching: write $2.5 / read $1.25 per 1M (min 1024 tokens, 128-token blocks). Batch: input $1.25 / output $5 per 1M (stacking: none). [Official rates](https://developers.openai.com/api/docs/pricing) — checked 2026-12-17
- GPT-5.4 mini: input $0.75 / output $4.5 per 1M tokens — [official pricing](https://developers.openai.com/api/docs/pricing) — checked 2026-12-17
  - Prompt caching: write $0.75 / read $0.075 per 1M (min 1024 tokens, 128-token blocks). Batch: input $0.375 / output $2.25 per 1M (stacking: none). [Official rates](https://developers.openai.com/api/docs/pricing) — checked 2026-12-17

## Anthropic

Uses the five-minute cache write price (1.25x input) with a 512-token minimum prefix. Claude Haiku 5.5 uses <=100K prompt rates ($0.10/$0.50; >100K shifts to $0.50/$2.50, cache read $0.05, write $0.625); the editor caps input at 96,000 tokens inside the <=100K tier. Message Batches apply a 50% discount and stack multiplicatively with Prompt Caching (with best-effort batch cache hits).

- Claude Fable 5.2: input $8 / output $40 per 1M tokens — [official pricing](https://platform.claude.com/docs/en/about-claude/pricing) — checked 2026-12-17
  - Prompt caching: write $10 / read $0.2 per 1M (min 512 tokens, 1-token blocks). Batch: input $4 / output $20 per 1M (stacking: multiplicative). [Official rates](https://platform.claude.com/docs/en/about-claude/pricing) — checked 2026-12-17
- Claude Sonnet 5.5: input $2 / output $10 per 1M tokens — [official pricing](https://platform.claude.com/docs/en/about-claude/pricing) — checked 2026-12-17
  - Prompt caching: write $2.5 / read $0.1 per 1M (min 512 tokens, 1-token blocks). Batch: input $1 / output $5 per 1M (stacking: multiplicative). [Official rates](https://platform.claude.com/docs/en/about-claude/pricing) — checked 2026-12-17
- Claude Haiku 5.5: input $0.1 / output $0.5 per 1M tokens — [official pricing](https://platform.claude.com/docs/en/about-claude/pricing) — checked 2026-12-17
  - Prompt caching: write $0.125 / read $0.01 per 1M (min 512 tokens, 1-token blocks). Batch: input $0.05 / output $0.25 per 1M (stacking: multiplicative). [Official rates](https://platform.claude.com/docs/en/about-claude/pricing) — checked 2026-12-17

## Google

Uses implicit cache hits only with a 4,096-token minimum prefix; explicit cache storage is outside this model. Dated Gemini 4 rates precede the announced January 12, 2027 1.25x cache-write change. Batch API discounts input and output by 50%; Gemini 4 applies implicit caching across Batch, while Gemini 3.5 Flash-Lite bills batch cache reads at the standard $0.03 read rate.

- Gemini 4 Carbon: input $4 / output $20 per 1M tokens — [official pricing](https://aistudio.google.com/docs/pricing) — checked 2026-12-17
  - Prompt caching: write $4 / read $0.2 per 1M (min 4096 tokens, 1-token blocks). Batch: input $2 / output $10 per 1M (stacking: multiplicative). [Official rates](https://aistudio.google.com/docs/pricing) — checked 2026-12-17
- Gemini 4 Neon: input $3 / output $15 per 1M tokens — [official pricing](https://aistudio.google.com/docs/pricing) — checked 2026-12-17
  - Prompt caching: write $3 / read $0.15 per 1M (min 4096 tokens, 1-token blocks). Batch: input $1.5 / output $7.5 per 1M (stacking: multiplicative). [Official rates](https://aistudio.google.com/docs/pricing) — checked 2026-12-17
- Gemini 4 Hydrogen: input $1.5 / output $7.5 per 1M tokens — [official pricing](https://aistudio.google.com/docs/pricing) — checked 2026-12-17
  - Prompt caching: write $1.5 / read $0.075 per 1M (min 4096 tokens, 1-token blocks). Batch: input $0.75 / output $3.75 per 1M (stacking: multiplicative). [Official rates](https://aistudio.google.com/docs/pricing) — checked 2026-12-17
- Gemini 3.5 Flash-Lite: input $0.3 / output $2.5 per 1M tokens — [official pricing](https://aistudio.google.com/docs/pricing) — checked 2026-12-17
  - Prompt caching: write $0.3 / read $0.03 per 1M (min 4096 tokens, 1-token blocks). Batch: input $0.15 / output $1.25 per 1M (stacking: standard_read). [Official rates](https://aistudio.google.com/docs/pricing) — checked 2026-12-17

## Mistral

Mistral Large 4 lists a $0.07/1M cached input rate with 64-token cache blocks. Mistral Small 4 and Ministral 3 (3B) list no cached input rate (`—`) on the official pricing table, so prompt caching savings are disabled (`read: null`). Batch text runs at 50% off without documented stacking with caching.

- Mistral Large 4: input $0.7 / output $2.1 per 1M tokens — [official pricing](https://docs.mistral.ai/inference/pricing) — checked 2026-12-17
  - Prompt caching: write $0.7 / read $0.07 per 1M (min 64 tokens, 64-token blocks). Batch: input $0.35 / output $1.05 per 1M (stacking: none). [Official rates](https://docs.mistral.ai/inference/pricing) — checked 2026-12-17
- Mistral Small 4: input $0.15 / output $0.6 per 1M tokens — [official pricing](https://docs.mistral.ai/inference/pricing) — checked 2026-12-17
  - Prompt caching: unpublished or not listed on official pricing grid, savings disabled. Batch: input $0.075 / output $0.3 per 1M (stacking: none). [Official rates](https://docs.mistral.ai/inference/pricing) — checked 2026-12-17
- Ministral 3B: input $0.1 / output $0.1 per 1M tokens — [official pricing](https://docs.mistral.ai/inference/pricing) — checked 2026-12-17
  - Prompt caching: unpublished or not listed on official pricing grid, savings disabled. Batch: input $0.05 / output $0.05 per 1M (stacking: none). [Official rates](https://docs.mistral.ai/inference/pricing) — checked 2026-12-17

## DeepSeek

Uses peak rates for both direct plans (`deepseek-v4-pro` and `deepseek-flash`). Off-peak is half these rates during off-peak UTC windows. Uses 64-token cache storage blocks. Legacy aliases resolve to Flash. The rate card provides no third mid-tier endpoint or 24-hour batch discount.

- DeepSeek V4 Pro: input $1.32 / output $3.96 per 1M tokens — [official pricing](https://api-docs.deepseek.com/quick_start/pricing/) — checked 2026-12-17
  - Prompt caching: write $1.32 / read $0.044 per 1M (min 64 tokens, 64-token blocks). Batch: input $1.32 / output $3.96 per 1M (stacking: none). [Official rates](https://api-docs.deepseek.com/quick_start/pricing/) — checked 2026-12-17
- DeepSeek V4.1 Flash: input $0.3 / output $1.2 per 1M tokens — [official pricing](https://api-docs.deepseek.com/quick_start/pricing/) — checked 2026-12-17
  - Prompt caching: write $0.3 / read $0.006 per 1M (min 64 tokens, 64-token blocks). Batch: input $0.3 / output $1.2 per 1M (stacking: none). [Official rates](https://api-docs.deepseek.com/quick_start/pricing/) — checked 2026-12-17

## Together AI

Uses serverless inference (`Kimi K3.1 Pro`, `DeepSeek V4.1 Flash 1214` FP4 endpoint, `Qwen3.5 9B`). Qwen3.5 9B publishes no cached read price (`savings disabled`). Together AI's 50% batch discount list applies only to selected audio models, so these text models use ordinary rates for deferred traffic.

- Kimi K3.1 Pro: input $2 / output $10 per 1M tokens — [official pricing](https://www.together.ai/pricing) — checked 2026-12-17
  - Prompt caching: write $2 / read $0.2 per 1M (min 4096 tokens, 1-token blocks). Batch: input $2 / output $10 per 1M (stacking: none). [Official rates](https://www.together.ai/pricing) — checked 2026-12-17
- DeepSeek V4.1 Flash 1214: input $0.24 / output $0.96 per 1M tokens — [official pricing](https://www.together.ai/pricing) — checked 2026-12-17
  - Prompt caching: write $0.24 / read $0.0048 per 1M (min 4096 tokens, 1-token blocks). Batch: input $0.24 / output $0.96 per 1M (stacking: none). [Official rates](https://www.together.ai/pricing) — checked 2026-12-17
- Qwen3.5 9B: input $0.17 / output $0.25 per 1M tokens — [official pricing](https://www.together.ai/pricing) — checked 2026-12-17
  - Prompt caching: unpublished or not listed on official pricing grid, savings disabled. Batch: input $0.17 / output $0.25 per 1M (stacking: none). [Official rates](https://www.together.ai/pricing) — checked 2026-12-17

## Scope and billing details

The baseline assumes standard, synchronous uncached traffic and no negotiated discount. Enter all billed output including reasoning. Regional pricing, tools, audio, storage, taxes and existing credits are outside the model.

- Cache behaviour: [OpenAI](https://developers.openai.com/api/docs/guides/prompt-caching), [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-caching), [Google](https://aistudio.google.com/docs/caching), [Mistral](https://docs.mistral.ai/inference/conversations/advanced/prompt-caching), [DeepSeek](https://api-docs.deepseek.com/guides/kv_cache/).
- Discount eligibility: [OpenAI Batch](https://developers.openai.com/api/docs/guides/batch), [Together batch models](https://docs.together.ai/docs/inference/batch/overview), [Mistral batch](https://docs.mistral.ai/capabilities/batch).
- The 80% warm-hit rate, minimum 4,096-token threshold for Together Kimi/DeepSeek, task-specific easy-request shares and fictional 20% commitment are modelling assumptions. Non-stacking providers (OpenAI, Mistral) choose the cheaper of ordinary batch or cached online per deferrable pool without double-counting. Confirm these inputs in billing telemetry.
