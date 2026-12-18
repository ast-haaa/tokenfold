# Build log

The six-day window starts with the first actual commit on December 16, 2026. Hours below are estimates of active assistant-assisted work and exclude long gaps between sessions. Future entries are reserved for dated evidence.

## Day 1 — 2026-12-16

**Hours worked:** Approximately 0.5  
**Shipped today:** Initialized the repository, researched six providers, wrote the deterministic engine, built the editor and report pages, implemented PostgreSQL/D1 storage, recorded the walkthrough and pushed the first verified revision. Deployed a temporary Cloudflare Worker and verified report creation, PNG delivery and mobile Lighthouse.  
**Learned:** Provider aliases can point to the same model. DeepSeek has two distinct direct-API models. Separate real endpoints from aliases in the catalog.  
**Stuck on:** The original quota migration used a reserved SQL word. Fixed it and verified a concurrent reservation test. The preview subsequently expired, and no OpenAI or Resend credentials were available.  
**Tomorrow:** Publish the durable browser edition, document assumptions and complete reproducible launch evidence.

## Day 2 — 2026-12-17

**Hours worked:** Approximately 0.25 (initial Pages release) plus a subsequent audit/hardening session (unmeasured)  
**Shipped today:** Published the browser calculator on GitHub Pages, generated the pricing, tier and prompt references, documented acquisition economics and added provider-response fixtures. Subsequently completed a full security, pricing, and engine audit: verified all 20 model rates and caching/batch stacking rules against official provider documentation, corrected Mistral Small 4 / Ministral 3B uncached status, added OpenAI 128-token cache blocks, separated provider-specific Batch+Caching stacking without double-counting, upgraded daily AI spending controls to atomic microdollar reservations against the $5.00 UTC daily cap with post-usage reconciliation, hardened metadata escaping and Worker 404/error handling, updated MODEL_TIERS.md with public benchmark citations separated from engineering judgment, and expanded automated verification to 22 tests.  
**Learned:** Mistral's official pricing table omits cached input discounts (`—`) on Mistral Small 4 and Ministral 3B, while Anthropic and Google Gemini allow combining Batch and Prompt Caching whereas OpenAI prohibits stacking them. Also confirmed `String.prototype.replace` dollar-sign pitfalls and `.wrangler/` lint exclusions.  
**Stuck on:** Permanent backend hosting requires a connected account. Three real interviews and their resulting product changes require first-hand evidence, and live OpenAI/Resend API keys remain unconfigured for end-to-end provider smoke tests.  
**Tomorrow:** Verify any newly connected deployment and run a provider-backed intake and mail test if credentials are available.

## Day 3 — 2026-12-18

**Hours worked:** Assistant-assisted Phase 2 backend integration session (exact elapsed time unmeasured)  
**Shipped today:** Consolidated production persistence onto Node + PostgreSQL (`pg.Pool` via `DATABASE_URL` with `PGlite` local fallback), retired the duplicate Cloudflare Worker/D1 backend, strengthened idempotent migrations (`version`, `ON DELETE CASCADE`, `CHECK` constraints, `email_error`, indexes) and graceful DB shutdown, added self-contained `catalogVersion` and referenced model metadata to report snapshots, completed the accessible HTML+text Resend email template with provider-ID acceptance checks, clarified the fictional Meterline demonstration consultation flow and technical-savings threshold in lead capture, hardened intake prompt ambiguity/injection rules and `PROMPTS.md` synchronization, extracted `server/app.ts` with DB-backed `/health` and `404 noindex` SSR metadata, expanded automated backend/SSR/email tests to 25 cases, and redesigned the landing, workload and report surfaces for a clearer Product Hunt-ready SaaS presentation. Added a concise five-question FAQ, labeled example workload, explicit AI-review state, four-part savings metrics, native sharing fallback, technical-versus-hypothetical commitment attribution, and dated provider pricing sources.
**Verification today:** Playwright passed reload persistence, add/remove workload, report navigation, AI-intake fallback, public report metadata and 390 px mobile overflow checks. Production Lighthouse returned Performance 87, Accessibility 100 and Best Practices 96 on mobile. Updated screenshots were captured under the production build.
**Learned:** Consolidating on one PostgreSQL backend eliminates dual-dialect DDL friction (`ALTER TABLE ... ADD COLUMN IF NOT EXISTS`, `CHECK`, `jsonb`), and storing referenced model metadata on each report snapshot prevents future catalog changes from corrupting historical shared reports.  
**Stuck on:** Live `OPENAI_API_KEY`, `RESEND_API_KEY`, verified `EMAIL_FROM` domain DNS, persistent production hosting (`DATABASE_URL`), and 3 real customer interviews remain external blockers.  
**Tomorrow:** Provision PostgreSQL + Node hosting (`render.yaml`), configure OpenAI and verified Resend secrets, and conduct customer discovery interviews.

## Day 4 — 2026-12-19

**Hours worked:** Pending  
**Shipped today:** Pending dated work.  
**Learned:** Pending.  
**Stuck on:** Pending.  
**Tomorrow:** Pending.

## Day 5 — 2026-12-20

**Hours worked:** Pending  
**Shipped today:** Pending dated work.  
**Learned:** Pending.  
**Stuck on:** Pending.  
**Tomorrow:** Pending.

## Day 6 — 2026-12-21

**Hours worked:** Pending  
**Shipped today:** Pending dated work.  
**Learned:** Pending.  
**Stuck on:** Pending.  
**Tomorrow:** Pending.

