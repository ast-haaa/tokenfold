# Published API Pricing Sources

All figures below are API token prices in USD per million text tokens. They are not consumer subscription prices. The verification status is based on a live recheck on **2026-12-20**.

The deterministic catalog in [shared/catalog.ts](shared/catalog.ts) is the engine's source of truth. It uses:

- Standard input and output rates.
- Provider cache read/write rates where supported.
- Provider batch rates or provider-specific non-batch handling.
- A hypothetical 20% Meterline commitment applied only after technical savings, not as an API discount.

## OpenAI

Source: [OpenAI API pricing](https://developers.openai.com/api/docs/pricing) and [Batch API guide](https://developers.openai.com/api/docs/guides/batch). Verified 2026-12-20.

| Model identifier | Standard input | Standard output | Cached input | Cache write | Batch input/output | Status |
|---|---:|---:|---:|---:|---:|---|
| `gpt-6.3-astra` | $8.00 | $40.00 | $0.40 | $10.00 | $4.00 / $20.00 | Verified |
| `gpt-6.2-sol` | $2.00 | $10.00 | $0.10 | $2.50 | $1.00 / $5.00 | Verified |
| `gpt-6-luna` | $0.10 | $0.50 | $0.01 | $0.125 | $0.05 / $0.25 | Verified |
| `gpt-4o` | $2.50 | $10.00 | $1.25 | $2.50 | $1.25 / $5.00 | Verified |
| `gpt-5.4-mini` | $0.75 | $4.50 | $0.075 | $0.75 | $0.375 / $2.25 | Verified |

OpenAI prompt caching and Batch processing do not stack in the catalog. The engine chooses the cheaper cached-online or batch execution path for each deferrable pool. Cache blocks are 128 tokens with a 1,024-token minimum prefix.

## Anthropic

Source: [Anthropic pricing](https://platform.claude.com/docs/en/about-claude/pricing) and [Message Batches](https://platform.claude.com/docs/en/build-with-claude/batch-processing). Verified 2026-12-20.

| Model identifier | Standard input | Standard output | Cache hit | Cache write | Batch input/output | Status |
|---|---:|---:|---:|---:|---:|---|
| `claude-fable-5-2` | $8.00 | $40.00 | $0.20 | $10.00 | $4.00 / $20.00 | Verified |
| `claude-sonnet-5-5` | $2.00 | $10.00 | $0.10 | $2.50 | $1.00 / $5.00 | Verified |
| `claude-haiku-5-5` | $0.10 | $0.50 | $0.01 | $0.125 | $0.05 / $0.25 | Verified |

The 50% Message Batches discount is multiplicative with prompt-caching cost in the engine. Claude Haiku 5.5 uses the displayed under-100K prompt rates because the editor caps input at 96,000 tokens. Cache minimum is 512 tokens.

## Google

Source: [Gemini Developer API pricing](https://aistudio.google.com/docs/pricing), [Batch API](https://ai.google.dev/gemini-api/docs/batch-api), and the official model pages linked below. Verified 2026-12-20.

| Model identifier | Standard input | Standard output | Implicit cache read | Cache write | Batch input/output | Status |
|---|---:|---:|---:|---:|---:|---|
| `gemini-4-carbon` | $4.00 | $20.00 | $0.20 | $4.00 | $2.00 / $10.00 | Verified |
| `gemini-4-neon` | $3.00 | $15.00 | $0.15 | $3.00 | $1.50 / $7.50 | Verified |
| `gemini-4-hydrogen` | $1.50 | $7.50 | $0.075 | $1.50 | $0.75 / $3.75 | Verified |
| `gemini-3.5-flash-lite` | $0.30 | $2.50 | $0.03 | $0.30 | $0.15 / $1.25 | Verified |

Official model sources:

- [Gemini 4 Carbon](https://aistudio.google.com/docs/models/gemini-4-carbon)
- [Gemini 4 Neon](https://aistudio.google.com/docs/models/gemini-4-neon)
- [Gemini 4 Hydrogen](https://aistudio.google.com/docs/models/gemini-4-hydrogen)
- [Gemini 3.5 Flash-Lite](https://aistudio.google.com/docs/models/gemini-3.5-flash-lite)

Gemini 3.5 Flash-Lite is free of charge in the free-tier standard API for eligible usage. That is separate from the paid standard and batch rates used as the deterministic cost-catalog baseline. Gemini cache entries are implicit and the engine uses a 4,096-token minimum prefix.

## Mistral

Source: [Mistral inference pricing](https://docs.mistral.ai/inference/pricing) and [Batch Processing](https://docs.mistral.ai/inference/batch-processing). Verified 2026-12-20.

| Model identifier | Standard input | Standard output | Cached input | Batch input/output | Status |
|---|---:|---:|---:|---:|---|
| `mistral-large-4` | $0.70 | $2.10 | $0.07 | $0.35 / $1.05 | Verified |
| `mistral-small-4` | $0.15 | $0.60 | Not listed | $0.075 / $0.30 | No cache discount in catalog |
| `ministral-3b` | $0.10 | $0.10 | Not listed | $0.05 / $0.05 | No cache discount in catalog |

The engine caches only Mistral Large 4. For Mistral Small 4 and Ministral 3B, `read: null` disables caching because the official pricing table does not list a cached-input rate. Batch processing is 50% for the catalog and does not stack with caching.

## DeepSeek

Source: [DeepSeek models and pricing](https://api-docs.deepseek.com/quick_start/pricing/). Verified 2026-12-20.

| Model identifier | Peak input miss | Peak output | Peak cache hit | Batch discount | Status |
|---|---:|---:|---:|---:|---|
| `deepseek-v4-pro` | $1.32 | $3.96 | $0.044 | None listed | Verified |
| `deepseek-flash` | $0.30 | $1.20 | $0.006 | None listed | Verified |

The exact API model `deepseek-flash` now serves `DeepSeek-V4.1-Flash-1214`; `deepseek-v4-flash` and `deepseek-v4-flash-vision-exp` are legacy aliases billed at the Flash rate. The catalog uses peak-hour rates. Off-peak input and output rates are half the peak rates. The engine uses 64-token cache blocks and does not apply a 24-hour batch discount.

## Hosted open-weight models

Source: [Together AI pricing](https://www.together.ai/pricing) and [Together Batch API](https://docs.together.ai/docs/inference/batch/overview). Verified 2026-12-20.

| Model identifier | Standard input | Standard output | Cached input | Batch discount | Status |
|---|---:|---:|---:|---:|---|
| `kimi-k3.1-pro` | $2.00 | $10.00 | $0.20 | None for catalog model | Verified |
| `hosted-v4.1-flash` | $0.24 | $0.96 | $0.0048 | None for catalog model | Verified |

Together API pricing for these text models is shown as serverless standard rates. Together's 50% Batch API discount applies only to selected models; neither catalog text model is listed as a discounted batch model, so the engine keeps them at standard batch execution rates.

## Hypothetical commitment

The 20% Meterline commitment is a fictional commercial assumption, not a provider API, cache or batch discount. The engine applies it once after technical model, routing, caching and batch savings. It is not added to provider input/output rates.

## Discrepancy report

No catalog numeric discrepancy was found in the 19 live-checkable engine entries for standard input, standard output or listed cache-read fields rechecked on 2026-12-20.

The following assumptions are modelled rather than documented as provider line items:

- The 80% warm-cache hit assumption.
- The task-specific easy-request routing fractions.
- The 20% hypothetical commitment.
- Provider stacking behavior, especially when caching and batch execution interact.

Provider-free-tier eligibility does not change the catalog's paid API baseline except where explicitly documented. Consumer subscription prices are not used anywhere in the catalog.
