# Architecture

TokenFold uses a React workload editor and a deterministic TypeScript cost engine within a full-stack Node.js and PostgreSQL application. The production service runs on Render, while a standalone browser-only edition is deployed on GitHub Pages using `VITE_STANDALONE=1`.

Production instances connect to managed PostgreSQL through `DATABASE_URL` using `pg.Pool`. Local development and integration tests use embedded PostgreSQL through PGlite.

## System diagram

~~~mermaid
flowchart LR
  Visitor --> Editor[React workload editor]
  Editor --> Draft[Local browser draft]
  Editor -->|Optional description| Intake[Intake endpoint]
  Intake -->|Reserve daily allowance| DB[(PostgreSQL)]
  Intake -->|Structured request| AI[Gemini Developer API]
  AI --> Validator[Zod validation]
  Validator --> Review[Editable inferred fields]
  Review --> Editor
  Editor -->|Confirmed workload| Engine[Deterministic cost engine]
  Engine --> DB
  DB --> Public[Public report and PNG card]
  Public -->|Optional contact form| Lead[Private lead record]
  Lead --> DB
  Lead --> Mail[Brevo transactional email]
~~~

## Data flow and stack

TypeScript maintains consistent model identifiers, task types, pricing categories and workload fields across the browser and server. React manages multiple workload lines, local draft persistence and editable inferred fields.

Vite produces optimized static assets and self-hosted fonts. Express (`server/app.ts`) serves API endpoints, static assets and server-rendered social metadata.

Local development uses disk-backed PGlite, while production uses managed PostgreSQL with idempotent migrations for reports, leads and quotas. The initial Cloudflare Worker/D1 adapter was retired to maintain a single PostgreSQL persistence path.

The plain-English intake endpoint sends a bounded description and structured-output schema to Gemini. The response is normalized and validated using Zod before suggested workload lines are returned. Inferred values remain visible and editable, and calculation stays paused until the user confirms the extracted fields.

The report API accepts structured workloads and the optional commitment flag. It generates a versioned snapshot containing the catalog version, referenced model metadata and calculated results under a random UUID.

Public reports are retrieved without joining private lead records. Crawlers receive server-rendered Open Graph and Twitter metadata and a dynamically generated 1200×630 PNG without requiring client-side JavaScript.

## Cost attribution

The engine first calculates the current model's monthly cost using synchronous, uncached list prices.

Eligible replacement models are filtered by the selected task and quality requirement, then ranked by estimated serving cost after applicable caching and batch discounts.

The engine compares a complete model replacement against a split-routing plan in which easier requests use a smaller model and difficult requests remain on the current model. Frontier workloads disable easy-request routing.

The assumed easy-request fractions are:

| Task | Easy-request share | Reasoning |
|---|---:|---|
| Chat | 25% | Greetings and predictable support requests |
| Classification / extraction | 40% | Regular records and fixed schemas |
| Summarisation | 25% | Templated documents |
| Code generation | 10% | Boilerplate and simple transformations |
| RAG / Q&A | 20% | Single-passage retrieval questions |
| Agentic workflows | 10% | Simple routing and tool-selection steps |

These fractions are engineering assumptions. Teams should validate their ability to identify easier requests before changing production traffic.

Caching and batch discounts are applied separately to eligible traffic pools without double-counting. Repeated prefixes must satisfy provider-specific minimum lengths and block increments. The engine assumes an 80% warm-cache hit rate with at least one cold write per eligible pool.

Providers with supported combined caching and batch discounts apply both according to their documented pricing behavior. For non-stacking providers, the engine selects the cheaper applicable mechanism rather than crediting both.

The optional hypothetical 20% Meterline commitment is applied once to the remaining optimized cost. Technical savings and commitment savings are presented separately.

A higher quality requirement can produce a cost increase rather than artificial savings. Pricing sources and model-quality assumptions are documented in `PRICING_SOURCES.md` and `MODEL_TIERS.md`.

## Bounded intake and abuse controls

AI intake accepts descriptions of up to 2,000 characters within a 20 KB JSON body. Gemini requests are made exclusively on the server using `GEMINI_API_KEY` and a configurable `GEMINI_MODEL`, defaulting to `gemini-3.5-flash-lite`.

Serialized upstream requests are limited to 16,000 UTF-8 bytes. Provider requests use a 15-second timeout with one retry for transient failures.

An atomic SQL upsert reserves estimated worst-case cost against the application's $5 daily budget before a provider request is made. The budget resets according to UTC dates.

Free-tier Gemini usage is treated as zero billable API cost under the current deployment assumptions. Failed requests, timeouts and missing usage information retain the conservative reservation.

Additional safeguards include:

- Five intake requests per IP per hour.
- Five lead submissions per IP per hour.
- Sixty report creation requests per IP per hour.
- Three email delivery attempts per destination per day.
- Strict request and response schema validation.
- Hourly hashed IP identifiers.
- Conditional SQL upserts for concurrent quota enforcement.
- Server-side provider credentials.
- A 10-second transactional email timeout.

The application trusts direct socket peers unless `TRUST_PROXY_HOPS` is explicitly configured for a known reverse proxy.

A unique `(report_id, email, intent)` constraint protects lead retries. Brevo acceptance is checked using its returned `messageId` before marking an email as sent. Provider acceptance and confirmed inbox delivery are treated as separate outcomes.

When the AI provider fails, returns invalid data or reaches its budget limit, the visitor can continue using the manual workload editor.

## Stack rationale

| Technology | Reason for selection |
|---|---|
| React | Supports interactive workload forms, repeated input lines and editable AI review states. |
| TypeScript | Keeps workload schemas, model identifiers and cost calculations consistent and testable. |
| Vite | Produces optimized assets and supports both full-stack and standalone browser deployments. |
| Express | Provides a lightweight server boundary around the existing TypeScript application. |
| PostgreSQL | Supports durable report storage, private lead records and atomic quota enforcement. |
| PGlite | Provides a low-configuration local and integration testing database. |
| Gemini | Supports structured workload extraction through a server-side API. |
| Brevo | Provides transactional email delivery using a verified sender without purchasing a custom domain. |
| Render | Hosts the Node application and managed PostgreSQL database. |
| GitHub Actions | Automates linting, type-checking, tests and browser deployment. |

AI is intentionally restricted to workload extraction. Financial arithmetic and recommendations remain deterministic application code.

## Privacy and security decisions

- Public report snapshots contain workload parameters, model metadata and calculated results.
- Email, company, role and monthly-spend lead fields are stored separately from public reports.
- AI descriptions are processed through the server without exposing provider API keys to the browser.
- Request bodies are bounded and provider responses are validated before review.
- Raw IP addresses are not stored in quota records.
- The daily AI budget is reserved atomically before provider calls.
- Public error messages avoid exposing private provider credentials or database details.

## Scaling to 10,000 reports per day

The current architecture prioritizes simplicity and reliability. To support higher production traffic, I would introduce the following changes:

1. Run multiple Node instances behind a load balancer with health checks and managed PostgreSQL connection pooling.
2. Cache immutable report HTML and generated PNG cards by report ID, while keeping PostgreSQL authoritative for report writes.
3. Move transactional email delivery to an outbox and background worker with retry handling and bounce reconciliation.
4. Preserve catalog-version metadata so historical reports remain reproducible when model prices change.
5. Prune expired quota records and introduce defined retention and deletion policies for private lead information.
6. Load-test report creation, public reads and concurrent budget reservations at 10,000 reports per day, including peak traffic bursts.
7. Serve static assets through a CDN and monitor database pool saturation, API error rates, provider latency and cache hit rates.
8. Scale application capacity independently from AI provider quotas and spending limits.

These changes are proposed scaling improvements, not claims about the current deployment's measured capacity.

## Deployment status

TokenFold is deployed at:

- Full-stack application: https://tokenfold.onrender.com
- Standalone browser edition: https://ast-haaa.github.io/tokenfold/
- Source repository: https://github.com/ast-haaa/tokenfold

PostgreSQL report persistence, Gemini structured AI intake and Brevo transactional email receipt have been verified during development.

The final 9-minute and 27-second product demonstration is linked in `README.md`.
