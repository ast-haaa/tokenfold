# Assignment compliance matrix

Status values: **PASS** is supported by code plus live or automated evidence; **PARTIAL** has implemented and verified parts with a remaining limitation; **PENDING** is not yet completed; **FAIL** has a verified current mismatch.

| Requirement | Status | Evidence / blocker |
|---|---|---|
| Landing page and workload editor | PASS | React editor and landing page are implemented. Render and GitHub Pages deployments expose the calculator. |
| Manual workload calculation | PASS | Shared deterministic engine calculates input, output, caching, routing and batch costs; engine tests cover these paths. |
| Gemini AI intake and editable review | PASS | Live Render request extracted 40,000 requests, 2,000 input, 5,600 output, 60% prefix and 30% batch, returned valid structured data and editable inferred fields. |
| Structured validation and numeric handling | PASS | Zod, Gemini JSON schema, request normalization and all 31 automated tests are implemented. PROMPTS.md now contains the exact source prompt and runtime JSON schema; the synchronization test passes. |
| PostgreSQL report persistence | PASS | PGlite/PostgreSQL migrations and `/api/reports` storage tests pass. Live `/health` and report creation are verified on Render. |
| Transactional email | PASS | Brevo integration resolved the sender/IP authorization issue and successfully delivered external email. Brevo is the implemented provider; this differs from an assignment that expected Resend or another named provider. |
| Public report URLs | PASS | Live Render report ID `c5cf0317-16f0-4d46-8162-552e69054993` returned a public report URL. |
| Dynamic OG/Twitter metadata | PASS | Live HTML contained canonical, `og:title`, `og:description`, `og:url`, `og:image`, `twitter:card` and `twitter:title`. |
| Social card PNG | PASS | Live `/api/cards/c5cf0317-16f0-4d46-8162-552e69054993.png` returned HTTP 200 and a PNG file. |
| Render deployment | PASS | `https://tokenfold.onrender.com/health` returned `{"ok":true}` and report creation was verified. |
| GitHub Pages deployment | PASS | The standalone browser edition is deployed at `https://ast-haaa.github.io/tokenfold/`. |
| Six-provider pricing catalog | PARTIAL | The 19 model IDs were cross-checked against PRICING_SOURCES.md and the catalog. Several future/proprietary model names and benchmark claims remain assumptions rather than fully independent benchmark evidence. |
| Quality-tier classifications | PARTIAL | All 19 models are classified and documented. Tier values are explicitly heuristic; held-out customer workload evidence is not available. |
| Five cost-engine test categories | PASS | Tests cover baseline rates, cache, batch, routing, commitment, model selection and invalid inputs. |
| Two LLM intake validation categories | PASS | Tests cover Gemini structured output, formatted and invalid request counts, malformed/refused responses and inferred fields. |
| IP and application rate limiting | PASS | Intake and lead limits use hashed IP buckets; report creation has a separate limit. Automated concurrency tests verify `$5.00` budget and HTTP 429 behavior. |
| Hard `$5` daily LLM cap | PASS | Atomic PostgreSQL/PGlite reservation enforces `DAILY_BUDGET_MICROS = 5,000,000`; tests verify concurrent and exhausted-budget behavior. |
| Automated verification | PASS | Final run: 31/31 tests passed. Lint and type-check passed. Production build passed. |
| GitHub Actions | PASS | Latest accessible runs for commit `d1279c0`: `Verify TokenFold` and `Publish browser calculator` completed successfully. |
| Commit history | PASS | Commits span December 16, 17, 18, 19 and 20, 2026: at least five distinct calendar dates. |
| Mobile Lighthouse | PASS | Verified December 20, 2026: Performance 95, Accessibility 100, Best Practices 100, SEO 100; FCP 0.9 s, LCP 1.6 s, TBT 250 ms, CLS 0.018, Speed Index 1.9 s. |
| README | PASS | Includes live Render URL, repository, implementation features, setup, environment variables, screenshots and pending demo status. |
| README screenshots | PASS | Four genuine images exist in `media/`: workload, savings, model library and mobile calculator. |
| Required Markdown files | PASS | README, RETRO, GTM, UNIT_ECONOMICS, TESTS, PRICING_SOURCES, MODEL_TIERS, PROMPTS, BUILD_LOG and LANDING_COPY are present. |
| Word limits | PASS | GTM is 675 words, Unit Economics 594, Metrics 443. GTM/Unit/Metrics meet their limits. Every RETRO mandatory section is 150–400 words. |
| Build log | PENDING | Five completed dates are documented; Day 6 is correctly marked pending. The final demo video remains pending. |
| Customer interviews | PENDING | No genuine paying-API customer interviews or quotes are claimed. Existing subscription-user profiles and research limitations are preserved. |
| Demo video | PENDING | The demo video is explicitly pending; no fabricated URL or completion is recorded. |
| Secret scan | PARTIAL | Tracked Git files contain no private key or `.env` file and the repository has an example environment file. Live environment secrets remain outside Git; a full git-history and external-secret scan would provide stronger evidence. |
| AI-assisted development disclosure | PASS | RETRO documents AI-assisted work and explicitly distinguishes personal review/testing from provider and customer evidence. |

## Mandatory blockers

1. Complete paying-API customer interviews or explicitly submit the assignment as incomplete for that requirement.
2. Record and link the final demo video.
3. Complete or replace the pending Day 6 work if the assignment requires a sixth active development day.

## Optional improvements

1. Verify independent live benchmark evidence for model-tier placements.
2. Add full-browser Lighthouse evidence on the final public full-stack Render URL.
3. Add campaign attribution and a booking/payment event system.
4. Add provider usage and cost reporting from live billing, without enabling paid billing.
