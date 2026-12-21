# Verification

The repository contains 31 automated tests across four TypeScript test files, executed using the Node.js test runner through `tsx`.

The latest local verification was completed on **December 21, 2026**.

| Metric | Result |
|---|---:|
| Total tests | 31 |
| Passed | 31 |
| Failed | 0 |
| Cancelled | 0 |
| Skipped | 0 |
| Todo | 0 |
| Execution time | 11.06 seconds |

All automated tests passed, including synchronization between `PROMPTS.md` and the production intake contract.

## Test inventory

| Test file | Tests | Primary coverage |
|---|---:|---|
| `tests/engine.test.ts` | 14 | Deterministic cost calculations and optimization |
| `tests/intake.test.ts` | 6 | Structured extraction and strict validation |
| `tests/providers.test.ts` | 5 | Provider integration, failure handling and usage budgeting |
| `tests/api.test.ts` | 6 | Database, HTTP endpoints, email and public reports |
| **Total** | **31** | |

## 1. Deterministic cost-engine tests

File: `tests/engine.test.ts`

The 14 tests cover:

1. Baseline calculation using separate input and output token rates.
2. Cache misses charged at the configured write price and discounts applied only to repeated tokens.
3. Zero cache savings for short prefixes and single cold requests.
4. Provider-specific caching and batch stacking without double-counting.
5. OpenAI 128-token cache blocks and uncached model behavior.
6. No savings credit for cache or batch discounts belonging to a replaced model.
7. Frontier-quality requirements applied to every request, including cases that increase spending.
8. Split routing that retains complex requests on the current model.
9. Efficient workloads producing exactly zero savings.
10. Unique catalog identifiers and removal of unsupported prototype identifiers.
11. Prevention of more expensive replacements when the current model already meets the quality floor.
12. Hypothetical commitment discounts applied once after technical savings across multiple workload lines.
13. Optimization options satisfying quality requirements and sorted by net cost.
14. Handling of zero token counts, extreme workloads, single requests and invalid inputs.

These tests cover baseline pricing, model selection, caching, batch processing, routing, quality constraints and commitment calculations.

The engine explicitly tests that discounts are not double-counted.

## 2. AI intake validation tests

File: `tests/intake.test.ts`

The six tests cover:

1. Valid multi-job extraction while preserving inferred and explicitly supplied fields.
2. Normalization of formatted monthly request counts such as `40,000`, `40k` and `100,000`.
3. Strict rejection of invalid request counts instead of silently assigning defaults.
4. Rejection of malformed, refused, empty and oversized responses.
5. Rejection of unsupported models, out-of-range counts, unexpected personal fields and unknown inference flags.
6. Exact synchronization of `PROMPTS.md` with the production intake model, system prompt and runtime JSON response schema.

These tests ensure that provider-generated data must satisfy application validation before reaching the editable workload review.

## 3. Provider integration tests

File: `tests/providers.test.ts`

The five tests cover:

1. Structured provider requests containing two distinct jobs and inferred-field annotations.
2. Normalization of Gemini's formatted request count into the editable intake response.
3. Rejection of refused, truncated, malformed and unavailable provider responses.
4. One retry for transient provider failures without changing the response schema.
5. Worst-case intake cost estimation and conservative usage reconciliation.

Provider responses are controlled during automated testing to make success and failure scenarios reproducible.

Live provider availability and extraction quality across diverse real workloads require separate production evaluation.

## 4. Backend and database integration tests

File: `tests/api.test.ts`

The six tests cover:

1. Atomic PostgreSQL-backed $5 daily AI budget reservations under concurrent requests, including conservative reconciliation.
2. Actual usage reconciliation, uncertain failure reservations, concurrent HTTP budget enforcement and manual report availability during provider failures.
3. HTML escaping and preservation of dollar amounts in report metadata.
4. Brevo email success, duplicate-send prevention, provider failure and invalid configuration.
5. Server-rendered Open Graph and Twitter metadata, missing-report handling and Phase-1 schema upgrades.
6. Report creation, private lead capture, public report access, PNG generation and disabled AI intake.

The integration tests use PGlite to exercise PostgreSQL-compatible database behavior locally without requiring an external database service.

Production persistence uses managed PostgreSQL through `DATABASE_URL`.

## Running verification locally

Install dependencies:

~~~sh
npm ci
~~~

Run the complete verification sequence:

~~~sh
npm run lint
npm run typecheck
npm test
npm run build
~~~

Run automated tests independently:

~~~sh
npm test
~~~

The test command executes:

~~~sh
tsx --test tests/*.test.ts
~~~

## Latest local test result

December 21, 2026:

~~~text
tests 31
suites 0
pass 31
fail 0
cancelled 0
skipped 0
todo 0
duration_ms 11062.5134
~~~

Simulated Gemini and Brevo HTTP 502 errors appear during the test run because provider failure handling is intentionally exercised.

These messages are expected test output and do not represent failed automated tests.

## Browser smoke testing

Start the full-stack application in one terminal:

~~~sh
npm run dev
~~~

Run the browser smoke script in a separate terminal:

~~~sh
node scripts/browser-check.mjs
~~~

The default application origin is:

`http://localhost:3000`

Set `TEST_ORIGIN` to test a different running deployment.

## Continuous integration

GitHub Actions configuration:

[.github/workflows/ci.yml](.github/workflows/ci.yml)

The repository uses automated verification for linting, TypeScript type-checking, tests and production builds.

The previously recorded successful workflows are:

- `Verify TokenFold`
- `Publish browser calculator`

Workflow history:

[GitHub Actions](https://github.com/ast-haaa/tokenfold/actions)

The December 21 local test result is recorded separately from historical CI results. The final submission commit must also complete its CI workflows successfully.

## Manually verified production behavior

The following checks were recorded during deployment and development:

- Render `/health` returned HTTP 200 with `{"ok":true}`.
- Live report creation returned a public report identifier.
- Brevo accepted a transactional email request and the message arrived in the configured inbox.
- Live Gemini intake successfully extracted a workload containing 40,000 monthly requests, 2,000 input tokens, 5,600 output tokens, 60% repeated prefix and 30% batch eligibility.
- Formatted request counts were normalized into valid integer values.
- AI-generated workloads appeared in an editable review before calculation.
- Inferred fields were identified in the review interface.
- Repeated intake requests triggered HTTP 429 rate-limit responses.
- Manual report creation remained available independently of AI intake.

Production application:

[https://tokenfold.onrender.com](https://tokenfold.onrender.com)

## Mobile Lighthouse verification

The full-stack Render deployment was tested in mobile mode on December 21, 2026.

**Target:** [https://tokenfold.onrender.com/](https://tokenfold.onrender.com/)

| Category | Score |
|---|---:|
| Performance | 97 |
| Accessibility | 100 |
| Best Practices | 100 |
| SEO | 100 |

| Metric | Result |
|---|---:|
| First Contentful Paint | 0.9 s |
| Largest Contentful Paint | 1.5 s |
| Total Blocking Time | 200 ms |
| Cumulative Layout Shift | 0 |
| Speed Index | 1.4 s |

All required assignment thresholds were exceeded: Performance 85, Accessibility 90 and Best Practices 90.

The previous mobile audit on December 20 also passed, with Performance 95, Accessibility 100, Best Practices 100 and SEO 100.

## Product demonstration

A 9-minute and 27-second product demonstration was recorded on December 21, 2026.

The demonstration link is available in [README.md](README.md).

## Remaining verification limitations

- Final CI verification after submission-related documentation changes.
- Repeat Brevo delivery to a distinct external recipient.
- Long-running production load and concurrency testing against managed PostgreSQL.
- Controlled extraction-quality evaluation across diverse workload descriptions.
- Complete independent verification of catalog pricing and model availability.
- Genuine customer validation with teams paying for production LLM API usage.

Automated tests establish reproducible application behavior under the tested conditions. They do not establish commercial validation, guaranteed provider availability or production model-quality equivalence.
