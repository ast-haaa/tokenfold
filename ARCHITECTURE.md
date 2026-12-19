# Architecture

TokenFold’s React workload editor and deterministic TypeScript cost engine run in a single full-stack Node + PostgreSQL service (`server/index.ts` + `server/db.ts`), plus the stateless browser-only GitHub Pages build (`VITE_STANDALONE=1`). Production Node instances connect to managed PostgreSQL via `DATABASE_URL` (`pg.Pool`) while local development and integration tests run zero-config embedded PostgreSQL (`PGlite`).

~~~mermaid
flowchart LR
  Visitor --> Editor[React workload editor]
  Editor --> Draft[Local browser draft]
  Editor -->|optional description| Intake[Intake endpoint]
  Intake -->|reserve daily allowance| DB[(PostgreSQL)]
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

TypeScript keeps model IDs, supported tasks, rate categories and workload fields consistent across browser and server. React manages repeated lines and editable inferred fields. Vite produces ordinary static files and self-hosted fonts. Express (`server/app.ts`) serves the API, static assets, and SSR metadata routes in Node. Local development defaults to disk-backed `PGlite`, while production uses `pg.Pool` via `DATABASE_URL` with idempotent schema migrations (`reports`, `leads`, `quotas`). The temporary Phase-1 Cloudflare Worker/D1 adapter was retired in favor of maintaining one reliable PostgreSQL persistence path.

The intake endpoint sends a bounded description and structured-output schema to a pinned model. The server validates the response before returning suggested lines and deduplicates inferred field badges. Costs stay paused until the visitor confirms the extracted fields. The report API accepts only the structured workload and commitment flag, generating a self-contained versioned snapshot (`version`, `catalogVersion`, and referenced model metadata) under a random UUID. The public reader fetches its snapshot without joining the leads table. Crawlers receive server-rendered Open Graph and Twitter metadata together with a generated 1200×630 PNG without requiring client-side JavaScript.

## Cost attribution

First price the current model at synchronous uncached list rates. Rank eligible replacements by estimated serving cost after their own cache and batch discounts. Compare the lowest-cost full switch to a separate split plan whose harder requests stay on the current model. Frontier disables easy-request routing. A split qualifies only if the original model can cover difficult requests at the quality floor.

For chat, extraction, summarisation, code, RAG and agents, the assumed easy fractions are 25%, 40%, 25%, 10%, 20% and 10%. They represent greetings, regular records, templated documents, boilerplate, single-passage retrieval and simple routing steps respectively. Each team must establish that it can identify these requests reliably.

Apply caching and batch pricing cleanly per traffic pool without double-counting. Only repeated prefix tokens meeting the provider's minimum length and block increment (128 tokens for OpenAI, 64 for Mistral and DeepSeek) qualify for caching, assuming 80% warm hits with at least one cold write per pool. Providers that document combined Batch and Prompt Caching discounts (Anthropic multiplicatively across input, output, write, and read; Gemini 4 multiplicatively; Gemini 3.5 Flash-Lite with standard cached read floors) apply both without double-counting. Non-stacking providers (OpenAI and Mistral) select the cheaper of ordinary batch or cached online per deferrable pool and credit only the mechanism actually used. Apply the optional 20% Meterline commitment once to the remaining total. A higher quality floor can produce a negative saving (cost increase).

## Bounded intake and abuse controls

Intake accepts 2,000 description characters inside a 20 KB JSON body. Before budget reservation or transmission, serialised upstream requests must fit within 16,000 UTF-8 bytes. Using byte-length as a conservative BPE token upper bound plus 4,000 framing tokens (`<= 20,000` input tokens) and `max_completion_tokens=1,600` (`reasoning_effort=none`) bounds worst-case cost at $0.0222 (`22,200` microdollars) per request at $0.75/$4.50 per million. An atomic SQL upsert reserves worst-case microdollars against a $5.00 (`5,000,000` microdollars) UTC daily cap before calling OpenAI. When OpenAI returns valid `usage`, the server atomically reconciles the reservation to actual token spend; timeouts, errors, or missing `usage` retain the full worst-case charge conservatively. [Model pricing](https://developers.openai.com/api/docs/models/gpt-5.4-mini)

Intake and leads each allow five requests per IP per hour. Report creation allows 60. Email delivery allows three attempts per destination per day. Direct Node trusts socket peers unless `TRUST_PROXY_HOPS` is configured for a known reverse proxy. An hourly SHA-256 hash identifies the IP bucket. A conditional SQL upsert enforces the limit across concurrent requests. The schema limits individual private fields and checks lead intent values. A unique `(report_id, email, intent)` constraint and a Resend `Idempotency-Key` protect retries, while Resend acceptance is verified from the returned email ID before marking `emailed=true`. Intake has a 15-second timeout and email a 10-second timeout. Budget exhaustion and provider errors return the visitor to the manual form.

## At 10,000 reports a day

Queue delivery in a transactional outbox and record bounces separately from provider acceptance. Cache immutable HTML and PNGs by report ID, then track cache hit rates. Preserve display metadata with each catalog version before removing a model. Prune old quotas and establish a retention period for contact information. Load-test bursty writes against the daily budget counter and separate the latency of arithmetic from inference. Expand server capacity independently of the daily key allowance.

## Stack rationale

Express was retained because it provides a small server boundary around the existing React and TypeScript code without introducing a separate runtime. PostgreSQL provides durable reports and conditional atomic quota upserts across concurrent workers. PGlite is intentionally used for local and test databases, with the same migration SQL kept as close as practical to PostgreSQL. Vite is retained for optimized static assets and server-side HTML transformation. OpenAI and Resend are isolated behind server endpoints so browser bundles never receive provider secrets.

## Privacy and security decisions

- The public report snapshot contains only the workload, model metadata and calculated values.
- Lead, company, role and email fields are stored separately and are not joined into public report responses.
- AI descriptions are sent only to the server; the browser must not receive an API key.
- Intake bodies are bounded, schemas are strict, and provider responses are validated again before browser review.
- IP buckets are hourly SHA-256 identifiers, not stored raw addresses.
- The `$5.00` daily OpenAI cap is reserved atomically before provider calls and reconciled when usage is known.
- Providers, data and database errors use generic public messages; private provider/error details remain server-side.

## Concrete 10,000-report scaling plan

1. Use at least two Node instances and a managed PostgreSQL pool with health checks and connection limits.
2. Add a short-lived cache for immutable report HTML and 1200×630 PNG responses; keep report writes authoritative in PostgreSQL.
3. Move lead email delivery to a transactional outbox with worker retries and provider bounce/complaint reconciliation.
4. Partition or prune hourly quota rows and add a defined retention/deletion policy for lead data and old reports.
5. Load-test report creation, public reads and concurrent quota reservations at 10,000 writes per day plus expected peak bursts.
6. Move static assets to the CDN, separate build/deployment releases, and alert on database pool saturation, 5xx rates and provider timeouts.

## Deployment status

The architecture is implemented, but deployment evidence is incomplete. The repository has a Render blueprint and a public GitHub Pages browser build. A full-stack public URL, production database, live OpenAI key and live verified Resend sender have not been provided or verified.
