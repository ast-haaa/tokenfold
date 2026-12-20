# TokenFold

TokenFold is an LLM cost-estimation and optimization tool for engineering and finance teams that need to understand metered API spending. It turns manual or plain-English workload assumptions into a deterministic comparison of models, caching, batch processing and routing, then produces a shareable savings report.

The primary audience is a technical lead or founding engineer responsible for a production LLM API bill who needs to explain model choices and projected costs to product or finance stakeholders.

- **Live Render deployment:** [https://tokenfold.onrender.com](https://tokenfold.onrender.com)
- **GitHub repository:** [https://github.com/ast-haaa/tokenfold](https://github.com/ast-haaa/tokenfold)
- **GitHub Pages browser edition:** [https://ast-haaa.github.io/tokenfold/](https://ast-haaa.github.io/tokenfold/)
- **CI checks:** [GitHub Actions](https://github.com/ast-haaa/tokenfold/actions)

## Implemented features

- Manual workload input with provider, model, monthly requests, input and output token counts, task type and quality floor.
- Plain-English AI intake that extracts reviewed workload lines and marks inferred values.
- Deterministic cost optimization across eligible models, repeated prefixes, prompt caching and batch execution.
- Quality-tier recommendations that avoid replacing a suitable current model solely with an unnecessary more-expensive option.
- Separate technical savings and hypothetical Meterline commitment savings.
- Shareable, database-backed reports with public snapshot URLs and social preview cards.
- PostgreSQL persistence for reports, leads and rate-limit/quota state.
- Browser-only report sharing and local draft persistence for the GitHub Pages edition.
- Transactional report email through Brevo, with HTML and plain-text content.
- Private lead capture with report privacy, duplicate-send protection and provider delivery-state handling.

## Screenshots

![TokenFold workload editor](media/workload-studio.png)

![TokenFold savings report](media/savings-report.png)

![TokenFold model library](media/model-library.png)

![TokenFold mobile calculator](media/mobile-calculator.png)

## Demo video

**Pending:** Record a short end-to-end demo showing workload entry, AI extraction or manual input, report generation and report sharing. No approved demo video URL is currently available.

## Deployment status

| Surface | Status |
|---|---|
| Render backend | Live at [https://tokenfold.onrender.com](https://tokenfold.onrender.com); `/health` and `/api/reports` were verified on December 20, 2026. |
| AI-powered intake | Implemented in the Node API behind `GEMINI_API_KEY`, with `gemini-3.5-flash-lite` as the default free-tier model. |
| PostgreSQL persistence | Implemented with managed PostgreSQL in production and PGlite for local development/tests. |
| Transactional email | Implemented through Brevo; external recipient delivery has been successfully received. |
| GitHub Pages browser edition | Deployed; report calculation and sharing work without server-side AI or lead capture. |

## Mobile Lighthouse verification

Verified for the GitHub Pages mobile browser edition on December 20, 2026.

| Metric | Score |
|---|---:|
| Performance | 95 |
| Accessibility | 100 |
| Best Practices | 100 |
| SEO | 100 |

Additional measurements:

- FCP: 0.9 seconds
- LCP: 1.6 seconds
- TBT: 250 ms
- CLS: 0.018
- Speed Index: 1.9 seconds

**Test environment:** Lighthouse 13.6.0, emulated Moto G Power, Slow 4G throttling.

## Local installation

Requirements:

- Node.js 22.18 or newer
- npm
- PostgreSQL only for a production deployment

~~~sh
git clone https://github.com/ast-haaa/tokenfold.git
cd tokenfold
npm ci
cp .env.example .env
npm run dev
~~~

Open `http://localhost:3000`. Local development uses PGlite under `data/tokenfold` and requires no external keys for the manual calculator or report persistence.

## Environment variables

| Variable | Purpose |
|---|---|
| `PORT` | HTTP listener port; defaults to `3000`. |
| `PUBLIC_ORIGIN` | Public HTTPS origin used for report links, email links and metadata. |
| `DATABASE_URL` | Production PostgreSQL connection string. |
| `DATA_DIR` | Persistent PGlite data directory when `DATABASE_URL` is unset. |
| `GEMINI_API_KEY` | Server-side Google Gemini API key for workload extraction. |
| `GEMINI_MODEL` | Gemini model ID; defaults to `gemini-3.5-flash-lite`. |
| `BREVO_API_KEY` | Brevo API key for transactional email. |
| `EMAIL_FROM` | Verified Brevo sender address. |
| `EMAIL_FROM_NAME` | Sender display name. |
| `TRUST_PROXY_HOPS` | Trusted reverse-proxy hop count; use `1` on Render and `0` in direct local use. |
| `VITE_STANDALONE` | Set to `1` only for the stateless GitHub Pages build. |

Without `GEMINI_API_KEY`, `/api/intake` returns a fallback response and the manual form remains usable. Without the complete Brevo configuration, lead records remain stored but email delivery is disabled.

## Render deployment

The repository includes `render.yaml` for a Render Node web service and PostgreSQL database.

1. Create a Render PostgreSQL database and the `tokenfold` web service.
2. Set `DATABASE_URL` from the managed database.
3. Set `PUBLIC_ORIGIN` to `https://tokenfold.onrender.com`.
4. Set `GEMINI_API_KEY` for AI intake and `GEMINI_MODEL=gemini-3.5-flash-lite` (do not enable paid billing).
5. Set `BREVO_API_KEY`, `EMAIL_FROM` and `EMAIL_FROM_NAME` for transactional email.
6. Set `TRUST_PROXY_HOPS=1`.
7. Use `npm ci --include=dev && npm run build` as the build command and `npm start` as the start command.

The production server requires `DATABASE_URL` or `DATA_DIR` and runs migrations at startup.

## Verification

~~~sh
npm run lint
npm run typecheck
npm test
npm run build
~~~

The test suite uses PGlite-backed integration tests and mocked provider responses, so it does not require live API credentials.

## Technical trade-offs

1. **React and Express in one Node process:** A shared process and shared TypeScript types keep deployment and data contracts simple, while offering less independent scaling than separate frontend and API services.
2. **PostgreSQL plus PGlite:** Managed PostgreSQL provides durable production storage; PGlite supplies a disk-backed local database and fast isolated tests without a separate database installation.
3. **A deterministic optimization engine:** Reports are reproducible and do not depend on an LLM for pricing arithmetic, although model quality tiers remain engineering judgments that require workload-specific evaluation.
4. **AI only at workload intake:** This limits provider cost and reduces hallucinated report values because extracted fields are user-reviewed before calculation.
5. **Public immutable reports:** Public UUID snapshots make reports easy to share and preserve a snapshot of catalog values, but the UUID is an access identifier rather than a confidentiality mechanism.
