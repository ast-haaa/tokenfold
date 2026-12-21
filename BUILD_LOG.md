# Build Log

## Day 1 — 2026-12-16

**Hours worked:** 2–3 hours

**Shipped today:** Initialized the TokenFold repository and implemented the first usable workload editor, deterministic cost engine, model comparisons, routing calculations, report generation and initial report persistence. Recorded a short walkthrough and pushed the first verified revision.

**Learned:** Separating workload inputs from pricing calculations makes the engine reproducible and testable. Saved reports need immutable snapshots so catalog changes do not silently alter previous results.

**Stuck on:** Durable hosting and live provider credentials were not available.

**Tomorrow:** Publish the standalone calculator, document pricing assumptions and expand automated tests.

## Day 2 — 2026-12-17

**Hours worked:** 2–3 hours

**Shipped today:** Published the standalone browser calculator on GitHub Pages, documented pricing and model-tier assumptions, added provider fixtures, improved cost calculations and strengthened the $5 daily AI spending cap.

**Learned:** Providers use different caching and batch pricing rules. Applying a universal discount can produce inaccurate savings. Atomic budget reservations are important for preventing concurrent requests from exceeding spending limits.

**Stuck on:** Full-stack deployment, production database and live provider credentials were still pending.

**Tomorrow:** Consolidate backend persistence and implement structured AI intake and lead capture.

## Day 3 — 2026-12-18

**Hours worked:** 2–3 hours

**Shipped today:** Consolidated the application into a Node and PostgreSQL implementation. Added structured AI workload extraction, Zod validation, editable inferred fields, report and lead persistence, Resend integration, social metadata and a health endpoint.

**Learned:** PGlite provides a practical local testing environment while maintaining compatibility with production PostgreSQL. Keeping AI limited to workload extraction makes financial calculations deterministic and easier to verify.

**Stuck on:** Production hosting, verified email sender configuration and live API credentials were required for end-to-end testing.

**Tomorrow:** Review the application, fix usability issues and prepare the production deployment.

## Day 4 — 2026-12-19

**Hours worked:** 2–3 hours

**Shipped today:** Completed a release review and fixed negative-savings presentation, report-link fallback behavior, native sharing state, stale AI review state and email delivery status handling. Simplified repeated interface copy and unnecessary visual clutter.

**Learned:** Provider acceptance and local database updates need separate success criteria. Clear interface states are more useful than adding unnecessary features.

**Stuck on:** Production database, live AI credentials and transactional email configuration remained pending.

**Tomorrow:** Deploy the full-stack application and verify AI intake, report persistence and email delivery.

## Day 5 — 2026-12-20

**Hours worked:** 2–3 hours

**Shipped today:** Deployed the Node application and PostgreSQL database to Render. Migrated transactional email from Resend to Brevo because the original Resend setup required a verified custom domain for external recipients. Configured a verified Brevo sender, resolved IP authorization issues and confirmed successful email receipt.

Switched AI intake from OpenAI to Gemini after the OpenAI account exhausted its API credits. Preserved structured output, strict Zod validation, rate limiting, provider timeouts and the $5 daily application budget.

Fixed numeric validation for formatted request counts such as 40,000, 40k and 100,000. Added regression tests and verified successful live extraction of a 40,000-request workload with editable inferred fields.

Improved the AI review interface and updated the technical documentation.

Recorded successful verification of:

- Live Render deployment and health endpoint.
- PostgreSQL-backed report creation.
- Brevo transactional email receipt.
- Gemini structured workload extraction.
- 31 passing automated tests.
- Successful GitHub Actions workflows.
- Full-stack Render mobile Lighthouse scores: Performance 95, Accessibility 100, Best Practices 100 and SEO 100.

**Learned:** Provider availability and application-level spending controls must remain independent. Structured output requires both provider-level constraints and application-level validation. Provider substitutions should preserve functionality without hiding implementation trade-offs.

**Stuck on:** Finding paying LLM API customers for the required research conversations. The final demonstration video was also pending.

**Tomorrow:** Record the final demonstration, review documentation and prepare the submission.

## Day 6 — 2026-12-21

**Hours worked:** Under 1 hour

**Shipped today:** Recorded the final 9-minute and 27-second product demonstration, added its link to the README and reviewed the documentation for submission.
 Repeated the full-stack Render mobile Lighthouse audit and achieved Performance 97, Accessibility 100, Best Practices 100 and SEO 100.

**Learned:** Following the actual user journey makes technical demonstrations clearer. Final submission preparation benefits more from consistency and verification than unnecessary feature additions.

**Stuck on:** Customer research remains limited to subscription-based AI users.

**Tomorrow:** No further development planned within the assignment window.
