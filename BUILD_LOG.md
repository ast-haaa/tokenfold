# Build Log

## Day 1 — December 16, 2026

**Approximate time:** 2–3 hours

**Built:**

I initialized the repository and built the first usable version of TokenFold. This included the workload editor, a deterministic cost engine, model and routing comparisons, report generation, and PostgreSQL/Worker-backed report storage. I also recorded a short walkthrough and pushed the first verified revision.

**Challenges and solutions:**

The main technical challenge was keeping cost calculations reproducible while supporting multiple model options, cache behavior and batch behavior. I separated workload inputs from the comparison engine and made the report snapshot explicit so that a saved report would not silently change when the model catalog changed.

**Decisions and learnings:**

I treated the cost engine as normal application code rather than an LLM task. That made estimates deterministic and testable. I also learned that provider aliases and model endpoints need to be kept separate, and that direct provider names should not be presented as the same product model.

**Remaining blockers:** The temporary hosting environment was not durable, and live provider credentials were not available yet.

## Day 2 — December 17, 2026

**Approximate time:** 2–3 hours

**Built:**

I published the standalone browser calculator on GitHub Pages and documented the pricing, tier and prompt assumptions. I also completed a first full pricing and engine audit, added provider fixtures, hardened the $5.00 daily AI spending cap and expanded the automated suite.

**Challenges and solutions:**

Several model rates and cache/batch rules are different across providers, so I checked provider-specific behavior rather than applying one universal discount. I corrected uncached Mistral entries, added OpenAI cache blocks and separated provider stacking behavior. I also verified that the engine could reserve and reconcile its daily budget atomically.

**Decisions and learnings:**

I decided to keep the browser calculator independent from the Node backend so the core experience could remain available even if hosting or provider credentials were unavailable. I also separated benchmark evidence from my engineering judgments in the model-tier documentation.

**Remaining blockers:** A durable full-stack deployment, production database and live AI/email credentials were still missing.

## Day 3 — December 18, 2026

**Approximate time:** 2–3 hours

**Built:**

I consolidated the application onto one Node and PostgreSQL implementation, then added AI workload intake, strict structured validation and an editable review state. I also added report and lead persistence, the HTML/text Resend integration, server-side social metadata, a health endpoint and a launch-focused interface.

**Challenges and solutions:**

I used PGlite for local and test databases and PostgreSQL for production, keeping the migration SQL compatible with both. I also strengthened report snapshots, idempotent migrations and lead privacy. For AI intake, I bounded the request payload and completion size, added strict Zod parsing and required review before calculation.

**Decisions and learnings:**

I kept AI at intake rather than in the pricing engine. Extracted fields can be user-reviewed, while model costs remain reproducible application logic. I learned that successful provider acceptance is separate from local delivery bookkeeping and that public report metadata should not expose private lead fields.

**Remaining blockers:** Live hosting credentials, a production database, verified email sender configuration and live provider keys were still required for end-to-end verification.

## Day 4 — December 19, 2026

**Approximate time:** 2–3 hours

**Built:**

I completed a release review and fixed concrete application issues, including negative-saving presentation, native sharing state, report-link fallback state, stale AI review state and provider-accepted email delivery. I simplified repeated interface copy and removed unnecessary visual clutter.

**Challenges and solutions:**

I separated report loading, clipboard copying and native sharing labels so each success state was accurate. I also made failed intake clear stale review mode and changed provider-accepted email handling so a later database bookkeeping error did not incorrectly call the email failed.

**Decisions and learnings:**

I chose clarity over adding features. The existing report, workload editor and model library were more useful when their behavior and language were consistent. Provider acceptance and local status updates also needed separate success criteria.

**Remaining blockers:** The full-stack Render deployment, live database, AI key and verified Brevo sender had not yet been connected.

## Day 5 — December 20, 2026

**Approximate time:** 2–3 hours

**Built:**

I completed the production deployment work and the final provider/debugging pass. I deployed the Node application and PostgreSQL database to Render, then migrated transactional email from Resend to Brevo. I configured server-only Brevo credentials and resolved the Brevo sender/IP authorization issue until external email was received successfully.

I then resolved AI intake provider failures. OpenAI requests reached the provider but the account had exhausted its API credits, so I switched the default intake provider to Gemini and made `GEMINI_MODEL` configurable. The default became the stable, free-tier-eligible `gemini-3.5-flash-lite` model. I preserved structured JSON output, strict Zod validation, IP and application rate limits, the 15-second provider timeout and the mandatory $5.00 daily AI spending cap.

I found a separate Gemini numeric-validation failure: a valid response could return formatted monthly request values as strings, which did not satisfy `lines[0].requests`. I added explicit numeric normalization for `40,000`, `40k`, `100,000` and plain integer strings, added aligned JSON-schema bounds, and kept invalid values strict rather than replacing them with arbitrary defaults. Regression tests passed for the exact failure and the complete API flow.

I verified live Gemini intake on Render with the realistic prompt: “We run 40,000 monthly support chats on GPT-4o. Each request has 2,000 input tokens and generates 500 output tokens.” The endpoint returned HTTP `200` with a valid structured line containing `40000` requests, and the workload appeared in the editable review form with inferred fields highlighted.

I also reviewed the deployed screenshots and made two final UI refinements: removal of the “Example workload” badge after extraction, while retaining it for the initial sample, and combining the AI review success and inferred-field warning into one concise banner. I removed the yellow background from workload helper text and updated the README and technical documentation.

**Verification:**

- Render backend and health endpoint were live.
- PostgreSQL-backed report creation worked on Render.
- Brevo external email receipt was successful.
- Live Gemini extraction for 40,000 monthly requests was successful.
- Both GitHub Actions workflows were passing.
- Mobile Lighthouse verification recorded Performance 95, Accessibility 100, Best Practices 100 and SEO 100.
- Lighthouse 13.6.0 used an emulated Moto G Power with Slow 4G throttling.
- FCP was 0.9 seconds, LCP 1.6 seconds, TBT 250 ms, CLS 0.018 and Speed Index 1.9 seconds.

**Decisions and learnings:**

The provider migration taught me to separate provider availability from application budget enforcement: Gemini quota is a provider concern, while TokenFold's own `$5.00` daily guard must still run first and remain independent. I also learned that response-shape enforcement should include provider-level numeric constraints and application-level Zod validation, but no field should be silently defaulted after a valid user-supplied count.

**Remaining blockers:** The final demo video is pending. No genuine customer interview quotations or paid-API customer validations were added.

## Day 6 — Pending

**Approximate time:** Not started

**Status:** Pending presentation and release-day activities.

No Day 6 deliverables or completed work are recorded yet. I would only add this section after a real future session occurs.
