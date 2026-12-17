# Architecture

TokenFold’s React workload editor and deterministic TypeScript cost engine run in three environments. The full-stack Node service uses PostgreSQL. The Cloudflare Worker serves the same HTTP API with a native D1 binding. GitHub Pages runs the calculator in the browser and encodes reviewed inputs in share links.

~~~mermaid
flowchart LR
  Visitor --> Editor[React workload editor]
  Editor --> Draft[Local browser draft]
  Editor -->|optional description| Intake[Intake endpoint]
  Intake -->|reserve daily allowance| DB[(D1 or PostgreSQL)]
  Intake -->|bounded structured request| AI[OpenAI]
  AI --> Validator[Zod validation]
  Validator --> Review[Editable inferred fields]
  Review --> Editor
  Editor -->|confirmed lines| Engine[Deterministic cost engine]
  Engine --> DB
  DB --> Public[Public report and PNG card]
  Public -->|optional contact form| Lead[Private lead record]
  Lead --> Mail[Resend transactional email]
~~~

## Data flow and stack

TypeScript keeps model IDs, supported tasks, rate categories and workload fields consistent across browser and server. React manages repeated lines and editable inferred fields. Vite produces ordinary static files and self-hosted fonts. Express handles HTTP requests in Node and through Cloudflare’s Node HTTP bridge. Local development defaults to disk-backed PGlite, an embedded PostgreSQL build. Teams can supply a PostgreSQL URL or use a D1 binding.

The intake endpoint sends a bounded description and structured-output schema to a pinned model. The server validates the response before returning suggested lines. Costs stay paused until the visitor confirms the extracted fields. The report API accepts only the structured workload and commitment flag. Each stored report gets a random UUID. The public reader fetches its snapshot without joining the leads table. Crawlers receive server-rendered Open Graph and Twitter metadata together with a generated 1200×630 PNG.

## Cost attribution

First price the current model at synchronous uncached list rates. Rank eligible replacements by estimated serving cost after their own cache and batch discounts. Compare the lowest-cost full switch to a separate split plan whose harder requests stay on the current model. Frontier disables easy-request routing. A split qualifies only if the original model can cover difficult requests at the quality floor.

For chat, extraction, summarisation, code, RAG and agents, the assumed easy fractions are 25%, 40%, 25%, 10%, 20% and 10%. They represent greetings, regular records, templated documents, boilerplate, single-passage retrieval and simple routing steps respectively. Each team must establish that it can identify these requests reliably.

Apply caching and batch pricing cleanly per traffic pool without double-counting. Only repeated prefix tokens meeting the provider's minimum length and block increment (128 tokens for OpenAI, 64 for Mistral and DeepSeek) qualify for caching, assuming 80% warm hits with at least one cold write per pool. Providers that document combined Batch and Prompt Caching discounts (Anthropic multiplicatively across input, output, write, and read; Gemini 4 multiplicatively; Gemini 3.5 Flash-Lite with standard cached read floors) apply both without double-counting. Non-stacking providers (OpenAI and Mistral) select the cheaper of ordinary batch or cached online per deferrable pool and credit only the mechanism actually used. Apply the optional 20% Meterline commitment once to the remaining total. A higher quality floor can produce a negative saving (cost increase).

## Bounded intake and abuse controls

Intake accepts 2,000 description characters inside a 20 KB JSON body. Before budget reservation or transmission, serialised upstream requests must fit within 16,000 UTF-8 bytes. Using byte-length as a conservative BPE token upper bound plus 4,000 framing tokens (`<= 20,000` input tokens) and `max_completion_tokens=1,600` (`reasoning_effort=none`) bounds worst-case cost at $0.0222 (`22,200` microdollars) per request at $0.75/$4.50 per million. An atomic SQL upsert reserves worst-case microdollars against a $5.00 (`5,000,000` microdollars) UTC daily cap before calling OpenAI. When OpenAI returns valid `usage`, the server atomically reconciles the reservation to actual token spend; timeouts, errors, or missing `usage` retain the full worst-case charge conservatively. [Model pricing](https://developers.openai.com/api/docs/models/gpt-5.4-mini)

Intake and leads each allow five requests per IP per hour. Report creation allows 60. Email delivery allows three attempts per destination per day. Cloudflare supplies the originating IP. Direct Node trusts socket peers unless configured for a known proxy. An hourly hash identifies the IP bucket. A conditional SQL upsert enforces the limit across concurrent requests. The schema limits individual private fields. A unique lead key and a Resend idempotency key protect retries. Intake has a 15-second timeout and email a 10-second timeout. Budget exhaustion and provider errors return the visitor to the manual form.

## At 10,000 reports a day

Queue delivery in a transactional outbox and record bounces separately from provider acceptance. Cache immutable HTML and PNGs by report ID, then track cache hit rates. Preserve display metadata with each catalog version before removing a model. Prune old quotas and establish a retention period for contact information. Load-test bursty writes against the daily budget counter and separate the latency of arithmetic from inference. Expand server capacity independently of the daily key allowance.
