# Verification

Run `npm ci` and `npm test`. The 25 tests use Node’s test runner via tsx. PostgreSQL integration tests start isolated in-memory PGlite instances and require no API keys.

| File | Automated case |
| --- | --- |
| tests/engine.test.ts | Input and output rates independently produce a $1,000 baseline. |
| tests/engine.test.ts | Repeated-prefix reads and cold writes use the selected model’s separate rates. |
| tests/engine.test.ts | Short prefixes and a single cold request earn zero cache savings. |
| tests/engine.test.ts | Batch and caching follow provider stacking rules without double-counting (OpenAI non-stacking, Anthropic multiplicative stacking, Gemini 3.5 Flash-Lite standard-read floor). |
| tests/engine.test.ts | OpenAI 128-token blocks, Mistral Small 4 / Ministral 3B uncached rates, DeepSeek non-batch behavior, and no-cost-increase quality-floor recommendations match the repository pricing snapshot. |
| tests/engine.test.ts | Replaced models earn no discounts and contributions reconcile to the final difference. |
| tests/engine.test.ts | Frontier quality bars routing and may increase spend. |
| tests/engine.test.ts | Split routing leaves hard requests on the original model. |
| tests/engine.test.ts | The lowest-cost suitable configuration can have zero savings. |
| tests/engine.test.ts | Commitment applies once after technical levers across multiple lines. |
| tests/engine.test.ts | Three candidates meet the task floor and rank by effective monthly cost. |
| tests/engine.test.ts | Zero token counts, extreme workloads, single-request routing guard, and invalid inputs behave safely or fail closed. |
| tests/intake.test.ts | Valid multi-job extraction preserves inference flags, deduplicates inferred entries, and preserves explicit zeros. |
| tests/intake.test.ts | Malformed, empty and oversized response shapes fail parsing. |
| tests/intake.test.ts | Unknown model, wrong type, out-of-range values, private extra field and incorrect inference key are rejected. |
| tests/intake.test.ts | `PROMPTS.md` remains synchronized with the live intake model, system prompt, and JSON schema. |
| tests/providers.test.ts | A mocked two-job Gemini response exercises the exact structured JSON schema, bounded token request, free-tier usage reconciliation and separate inferred-field lists. |
| tests/providers.test.ts | Refused, truncated, malformed and timed-out provider responses fail extraction. |
| tests/providers.test.ts | Intake preparation bounds worst-case microdollar cost and usage calculation reconciles actual tokens conservatively. |
| tests/api.test.ts | Atomic $5.00 daily microdollar budget prevents overshoot under concurrent reservations and reconciles downward cleanly. |
| tests/api.test.ts | HTTP intake reconciles actual usage, retains uncertain failure reservations, enforces concurrent $5.00 cap, and keeps manual reports working when capped. |
| tests/api.test.ts | Metadata tag generation escapes HTML and preserves dollar signs during string replacement. |
| tests/api.test.ts | Brevo email delivery verifies provider acceptance message IDs, builds HTML/text report links, avoids fake delivery on missing/invalid config or errors, skips duplicate resends, enforces lead IP rate limits, and preserves report privacy. |
| tests/api.test.ts | SSR routes (`/r/:id`, `/library`, `/methodology`, `/example`, `/health`) serve Open Graph/Twitter tags without JS, mark missing reports `404 noindex`, and upgrade Phase-1 PostgreSQL schemas idempotently. |
| tests/api.test.ts | Report creation, duplicate lead handling, private lead isolation, PNG signature, manual fallback and IP limits run over HTTP against a real database. |

## Browser and deployment checks

Run `node scripts/browser-check.mjs` against a full-stack server on port 3000, or set `TEST_ORIGIN`. Install Chrome and run `npx playwright install ffmpeg` first. The script checks reload persistence, add/remove, public report creation, social metadata, search, disabled-AI fallback, JavaScript errors and mobile overflow. It captures the README images and WebM. Run it on a test instance with AI disabled.

## Automated execution

Run the complete suite with:

~~~sh
npm ci
npm run lint
npm run typecheck
npm test
npm run build
~~~

The repository's GitHub Actions workflow runs lint, type-check, automated tests and the production build on pushes to `main` and pull requests. A passing local run does not establish the live CI status of a commit until GitHub Actions is accessible.

## Executed browser verification

The Playwright script [scripts/browser-check.mjs](scripts/browser-check.mjs) checks reload persistence, workload add/remove, public report creation, report metadata, model search, disabled-AI fallback and 390 px mobile overflow. It records screenshots and video in [media/](media/). It passed locally on December 18, 2026. It has not been run against a final full-stack public URL.

## Lighthouse status

No final full-stack production Lighthouse score is verified. Prior standalone/browser-only and temporary-preview scores must not be reused as evidence for the full-stack deployment.
