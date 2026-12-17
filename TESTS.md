# Verification

Run `npm ci` and `npm test`. The seventeen tests use Node’s test runner via tsx. PostgreSQL integration tests start isolated in-memory PGlite instances and require no API keys.

| File | Automated case |
| --- | --- |
| tests/engine.test.ts | Input and output rates independently produce a $1,000 baseline. |
| tests/engine.test.ts | Repeated-prefix reads and cold writes use the selected model’s separate rates. |
| tests/engine.test.ts | Short prefixes and a single cold request earn zero cache savings. |
| tests/engine.test.ts | Deferred requests receive only the incremental batch reduction. |
| tests/engine.test.ts | Replaced models earn no discounts and contributions reconcile to the final difference. |
| tests/engine.test.ts | Frontier quality bars routing and may increase spend. |
| tests/engine.test.ts | Split routing leaves hard requests on the original model. |
| tests/engine.test.ts | The lowest-cost suitable configuration can have zero savings. |
| tests/engine.test.ts | Commitment applies once after technical levers across multiple lines. |
| tests/engine.test.ts | Three candidates meet the task floor and rank by effective monthly cost. |
| tests/intake.test.ts | Valid multi-job extraction preserves inference flags and explicit zeros. |
| tests/intake.test.ts | Malformed, empty and oversized response shapes fail parsing. |
| tests/intake.test.ts | Unknown model, wrong type, out-of-range values, private extra field and incorrect inference key are rejected. |
| tests/providers.test.ts | A mocked two-job OpenAI response exercises the exact schema, bounded token request, and separate inferred-field lists. |
| tests/providers.test.ts | Refused, truncated, malformed and timed-out provider responses fail extraction. |
| tests/api.test.ts | Twelve concurrent reservations produce at most four successes and a new window resets the allowance. |
| tests/api.test.ts | Report creation, duplicate lead handling, private lead isolation, PNG signature, manual fallback and IP limits run over HTTP against a real database. |

## Browser and deployment checks

Run `node scripts/browser-check.mjs` against a full-stack server on port 3000, or set `TEST_ORIGIN`. Install Chrome and run `npx playwright install ffmpeg` first. The script checks reload persistence, add/remove, public report creation, social metadata, search, disabled-AI fallback, JavaScript errors and mobile overflow. It captures the README images and WebM. Run it on a test instance with AI disabled.

GitHub Actions runs lint, TypeScript, tests and a production build on pushes to main and pull requests. The mobile Lighthouse audit of the Cloudflare calculator on December 16 scored 97 Performance, 100 Accessibility and 100 Best Practices.

On December 17, the deployed GitHub Pages calculator scored 94 Performance, 100 Accessibility and 100 Best Practices in Lighthouse 12.8.2 mobile mode. Chrome verified draft persistence and reopened a share link in a fresh session with the same $1,200 baseline. A separate Wrangler local D1 check verified report and lead writes, public-field isolation, social tags and an 8,407-byte PNG on the full-stack build.
