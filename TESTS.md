# Verification

The repository has 31 automated tests across five Node test files. The complete `npm test` run passed on December 20, 2026, with 31/31 tests passing.

## Automated cost-engine tests

`tests/engine.test.ts` covers:

- Input and output token costs separately producing a baseline.
- Repeated-prefix caching, cache misses and cold-request limits.
- OpenAI cache blocks and uncached Mistral behavior.
- Batch discounts, Anthropic multiplicative caching and Gemini standard-read caching.
- Provider stacking without double-counting cache and batch savings.
- Full-plan model selection and quality-floor constraints.
- Routing that retains complex work on the current model.
- Commitment discounts applied once across technical levers.
- Zero-savings and cost-increase cases.
- Invalid requests, zero token counts and extreme workload limits.
- Catalog identifiers and the removal of unsupported model entries.

These are at least five cost-engine checks and include model selection, caching, batching, routing and commitment behavior.

## Automated AI intake and backend tests

`tests/intake.test.ts` covers:

- Valid multi-job extraction, inferred-field deduplication and explicit zero preservation.
- Strict rejection of malformed, empty, oversized, extra or unknown-field responses.
- Formatted monthly counts: `40,000`, `40k` and `100,000`.
- Rejection of invalid counts instead of arbitrary replacement.
- Exact synchronization with the production system prompt and runtime JSON response schema.

`tests/providers.test.ts` covers:

- Gemini structured JSON generation with the bounded workload schema.
- Two-job extraction and inferred-field lists.
- Exact normalization of a `40,000` Gemini request count to `40000`.
- Refused, truncated, malformed, unavailable and timed-out provider responses.
- One retry for transient upstream failures.
- Payload and worst-case usage budgeting.

`tests/api.test.ts` covers:

- PGlite-backed PostgreSQL migrations and atomic `$5.00` daily AI reservations.
- Concurrent rate-limit and budget reservations.
- Reconciliation and conservative retention after provider failure.
- Gemini `200` success and provider `503` fallback behavior.
- Manual report creation still working when AI is exhausted or capped.
- Lead and report IP limits, Brevo success/failure, duplicate sends and private lead isolation.
- Report metadata, PNG generation and SSR routes.
- Exact formatted-count intake through the HTTP API.

## Commands

Run all verification locally:

~~~sh
npm ci
npm run lint
npm run typecheck
npm test
npm run build
~~~

Run the browser smoke script only against a running full-stack server:

~~~sh
npm run dev
node scripts/browser-check.mjs
~~~

Set `TEST_ORIGIN` instead of the default `http://localhost:3000` when testing another server.

## Latest CI status

The latest accessible GitHub Actions runs for commit `d1279c0` both completed successfully:

- `Verify TokenFold`: success
- `Publish browser calculator`: success

GitHub Actions executes lint, type-check, tests and the production build, followed by the standalone Pages deployment.

## Manually verified production behavior

- Render `/health` returned `200 {"ok":true}`.
- Render report creation was verified previously with a valid API payload and the response included a public report ID.
- Live Brevo external email receipt was successful.
- Live Gemini intake verified a workload with 40,000 monthly requests, 2,000 input tokens, 5,600 output tokens, 60% repeated prefix and 30% batch eligibility. Gemini returned `40000`, `2000`, `5600`, `60` and `30` in the editable review response.
- Gemini's structured output appeared in the editable review form and inferred fields were highlighted in amber.
- Hourly IP protection was observed during the live intake testing: repeated requests can receive `429` responses while manual report creation remains available.
- Mobile Lighthouse was verified on December 20, 2026: Performance 95, Accessibility 100, Best Practices 100 and SEO 100.
- Lighthouse 13.6.0 used an emulated Moto G Power with Slow 4G throttling.

## Unverified scenarios

- A repeat live Brevo delivery should be checked against the configured sender and inbox.
- Gemini free-tier quota and provider limits can change outside the application.
- Final full-browser automated and Lighthouse checks against a public full-stack Render URL are not covered by the mock-based test suite.
- The demo video remains pending.
- No genuine paid-API customer interviews or controlled quality benchmark was verified.
