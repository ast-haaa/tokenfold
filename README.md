# TokenFold

TokenFold is an LLM cost-estimation and optimization tool for engineering and finance teams that need to understand metered API spending. It turns manual or plain-English workload assumptions into a deterministic comparison of models, caching, batch processing and routing, then produces a shareable savings report.

The primary audience is a technical lead or founding engineer responsible for a production LLM API bill who needs to explain model choices and projected costs to product or finance stakeholders.

- **Live Render deployment:** [https://tokenfold.onrender.com](https://tokenfold.onrender.com)
- **GitHub repository:** [https://github.com/ast-haaa/tokenfold](https://github.com/ast-haaa/tokenfold)
- **GitHub Pages browser edition:** [https://ast-haaa.github.io/tokenfold/](https://ast-haaa.github.io/tokenfold/)
- **CI checks:** [GitHub Actions](https://github.com/ast-haaa/tokenfold/actions)

## Implemented features

- Manual workload input with provider, model, monthly requests, input and output token counts, task type and quality floor.
- Plain-English AI intake with structured extraction and editable inferred fields.
- Deterministic cost optimization across eligible models, repeated prefixes, prompt caching and batch execution.
- Task-specific model recommendations based on minimum quality requirements.
- Separate technical savings and hypothetical Meterline commitment savings.
- Shareable, database-backed reports with public snapshot URLs and social preview cards.
- PostgreSQL persistence for reports, leads and rate-limit/quota state.
- Browser-only report sharing and local draft persistence for the GitHub Pages edition.
- Transactional report email through Brevo, with HTML and plain-text content.
- Private lead capture with report privacy, duplicate-send protection and provider delivery-state handling.

## Screenshots

### Workload Studio

![TokenFold workload editor](media/workload-studio.png)

### Savings Report

![TokenFold savings report](media/savings-report.png)

### Model Library

![TokenFold model library](media/model-library.png)

### Mobile Calculator

![TokenFold mobile calculator](media/mobile-calculator.png)

## Demo video

[Watch the TokenFold end-to-end demonstration](https://1drv.ms/v/c/0b888d2cc4302628/IQCuuMs0_sbQTKD4V9hnDdyqAeQkp-t33ZyL6_gJI96pOAI?e=GvqBEv)

**Duration:** 9 minutes 27 seconds.

The walkthrough covers manual workload input, Gemini-powered extraction, editable review, cost optimization, savings reports, report sharing, model comparisons and calculation methodology.

## Deployment status

| Surface | Status |
|---|---|
| Render backend | Live at [https://tokenfold.onrender.com](https://tokenfold.onrender.com); `/health` and `/api/reports` were verified on December 20, 2026. |
| AI-powered intake | Implemented in the Node API behind `GEMINI_API_KEY`, with `gemini-3.5-flash-lite` as the default free-tier model. |
| PostgreSQL persistence | Implemented with managed PostgreSQL in production and PGlite for local development and tests. |
| Transactional email | Implemented through Brevo; successful email receipt was verified during production testing. |
| GitHub Pages browser edition | Deployed; report calculation and sharing work without server-side AI or lead capture. |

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

## Local installation

Requirements:

- Node.js 22.18 or newer
- npm
- PostgreSQL only for a production deployment

```sh
git clone https://github.com/ast-haaa/tokenfold.git
cd tokenfold
npm ci
cp .env.example .env
npm run dev
```

On Windows PowerShell, use:

```powershell
Copy-Item .env.example .env
```

Open `http://localhost:3000`.

Local development uses PGlite under `data/tokenfold` and requires no external keys for the manual calculator or report persistence.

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

Without `GEMINI_API_KEY`, `/api/intake` returns a fallback response and the manual form remains usable.

Without the complete Brevo configuration, lead records remain stored but email delivery is disabled.

## Render deployment

The repository includes `render.yaml` for a Render Node web service and PostgreSQL database.

1. Create a Render PostgreSQL database and the `tokenfold` web service.
2. Set `DATABASE_URL` from the managed database.
3. Set `PUBLIC_ORIGIN` to `https://tokenfold.onrender.com`.
4. Set `GEMINI_API_KEY` for AI intake and `GEMINI_MODEL=gemini-3.5-flash-lite` using the free-tier configuration.
5. Set `BREVO_API_KEY`, `EMAIL_FROM` and `EMAIL_FROM_NAME` for transactional email.
6. Set `TRUST_PROXY_HOPS=1`.
7. Use the following build command:

   ```sh
   npm ci --include=dev && npm run build
   ```

8. Use the following start command:

   ```sh
   npm start
   ```

The production server requires `DATABASE_URL` or `DATA_DIR` and runs migrations at startup.

## Verification

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

The test suite uses PGlite-backed integration tests and mocked provider responses, so it does not require live API credentials.

The last recorded verification completed successfully with 31 passing automated tests.

## Decisions

1. **React and Express in one Node process:** A shared process and shared TypeScript types keep deployment and data contracts simple, while offering less independent scaling than separate frontend and API services.

2. **PostgreSQL plus PGlite:** Managed PostgreSQL provides durable production storage; PGlite supplies a disk-backed local database and fast isolated tests without a separate database installation.

3. **A deterministic optimization engine:** Reports are reproducible and do not depend on an LLM for pricing arithmetic, although model quality tiers remain engineering judgments that require workload-specific evaluation.

4. **AI only at workload intake:** This limits provider cost and reduces hallucinated report values because extracted fields are user-reviewed before calculation.

5. **Public immutable reports:** Public UUID snapshots make reports easy to share and preserve a snapshot of catalog values, but the UUID is an access identifier rather than a confidentiality mechanism.

## Documentation

| Document | Description |
|---|---|
| [ARCHITECTURE.md](ARCHITECTURE.md) | System architecture, data flow, security and scaling strategy. |
| [BUILD_LOG.md](BUILD_LOG.md) | Six-day development and verification history. |
| [RETRO.md](RETRO.md) | Technical retrospective and AI-assisted development disclosure. |
| [TESTS.md](TESTS.md) | Automated test coverage and execution instructions. |
| [PRICING_SOURCES.md](PRICING_SOURCES.md) | Provider pricing references and assumptions. |
| [MODEL_TIERS.md](MODEL_TIERS.md) | Task-specific model quality classifications. |
| [PROMPTS.md](PROMPTS.md) | AI intake prompt, structured schema and validation strategy. |
| [GTM.md](GTM.md) | Go-to-market and customer acquisition strategy. |
| [UNIT_ECONOMICS.md](UNIT_ECONOMICS.md) | Commercial assumptions and revenue projections. |
| [CUSTOMER_CONVERSATIONS.md](CUSTOMER_CONVERSATIONS.md) | Preliminary customer research and limitations. |
| [LANDING_COPY.md](LANDING_COPY.md) | Product messaging, calls to action and FAQs. |
| [METRICS.md](METRICS.md) | Success metrics and measurement strategy. |
| [COMPLIANCE_MATRIX.md](COMPLIANCE_MATRIX.md) | Assignment requirements and verification status. |
