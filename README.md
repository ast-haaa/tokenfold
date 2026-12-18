# TokenFold

TokenFold helps engineers and founders estimate what their LLM workloads cost and compare cheaper ways to serve them. Describe or enter multiple workloads, review task-specific model options, and share an itemised estimate of monthly and annual savings.

[Open the public browser calculator](https://ast-haaa.github.io/tokenfold/) · [Watch the demo](https://raw.githubusercontent.com/ast-haaa/tokenfold/main/media/walkthrough.webm) · [CI checks](https://github.com/ast-haaa/tokenfold/actions/workflows/ci.yml)

The public browser edition supports manual input, persistent drafts, model comparisons, cost attribution and share links. The full-stack edition adds AI intake, stored reports, social preview images, private lead capture and email. Its temporary Cloudflare deployment was verified on December 16 and expired before the account was claimed.

## Screenshots

![Workload editor with input and output spend](media/workload-studio.png)

![Savings report with model recommendations and a lever breakdown](media/savings-report.png)

![Searchable catalog and price comparison](media/model-library.png)

[Mobile screenshot](media/mobile-calculator.png)

## Quick start

Use Node 22.18 or newer. Run from the repository root.

~~~sh
npm ci
npm run dev
~~~

Open http://localhost:3000. Local development uses disk-backed PostgreSQL in the ignored data directory. Configure integrations by copying .env.example to .env. The manual calculator, public snapshots, leads and PNG generation work without external keys.

~~~sh
npm run lint
npm run typecheck
npm test
npm run build
~~~

For a production Node service, supply `DATABASE_URL` (recommended managed PostgreSQL) or set `DATA_DIR` to a persistent volume, then run `npm start`. Set `PUBLIC_ORIGIN` to the public HTTPS origin so emails and crawler metadata use the correct hostname.

| Setting | Purpose |
| --- | --- |
| `PORT`, `PUBLIC_ORIGIN` | Node listener port and canonical origin for links, emails, and Open Graph tags. |
| `DATABASE_URL` | Managed PostgreSQL connection string for production (`pg.Pool`). |
| `DATA_DIR` | Persistent embedded PostgreSQL (`PGlite`) directory when `DATABASE_URL` is unset. |
| `OPENAI_API_KEY` | Dedicated server-side key enabling structured intake (`gpt-5.4-mini-2026-03-17`). |
| `RESEND_API_KEY`, `EMAIL_FROM` | Transactional mail API key and verified sender domain address (`Name <user@domain>`). |
| `TRUST_PROXY_HOPS` | Trusted reverse proxy count for Node IP rate limiting. Defaults to `0`. |
| `VITE_STANDALONE` | Build flag (`1`) for the stateless browser-only GitHub Pages calculator. |

### Integrations, credentials, and email domain setup

1. **PostgreSQL persistence (single production path):** Deploy with `render.yaml` (or any Node 22.18+ host with `DATABASE_URL`). `server/db.ts` runs idempotent schema migrations (`reports`, `leads`, `quotas`) on startup. The expired Phase-1 Cloudflare Worker/D1 adapter was retired to maintain a single PostgreSQL backend; GitHub Pages remains a static browser-only calculator.
2. **OpenAI plain-English intake:** Set `OPENAI_API_KEY` server-side. Without it, `/api/intake` returns HTTP `503` and users fall back to the manual builder. The server enforces a `$5.00` UTC daily cap with atomic worst-case microdollar reservation and post-usage reconciliation.
3. **Resend transactional email:** Create a Resend API key (`RESEND_API_KEY`), add and verify your sending domain in Resend (publish the required SPF and DKIM DNS records), and set `EMAIL_FROM` to an address on that verified domain (for example, `TokenFold <reports@your-verified-domain.example>`). Without both `RESEND_API_KEY` and a valid `EMAIL_FROM`, leads still save privately to PostgreSQL while the UI clearly notifies the user that email delivery is disabled (never faking delivery).

GitHub Pages uses `.github/workflows/pages.yml` with the repository’s Pages source set to GitHub Actions.

## Decisions

1. **Keep AI at intake.** A model can extract two jobs from a paragraph. The same reviewed workload should always produce the same dollar amounts.
2. **Compare complete plans.** Model selection accounts for the replacement’s cache and batch rates before ranking candidates. A cheaper headline token rate can lose on the user’s actual token mix.
3. **Price split routing separately.** A split retains the current model for hard requests. Treating it as an extra percentage off a full model replacement would overstate savings.
4. **Separate instant results from contact capture.** Reports hold structured assumptions. Email and company data live in a private table keyed to the report. Small savings trigger a price-alert option.
5. **Offer a browser-only edition.** A shareable calculation stays accessible during hosting interruptions. Private lead collection and AI parsing require the full-stack service.

## Submission evidence

Provider rates, editorial quality judgments, complete prompts, tests and the build history are documented at the repository root. On December 17, the deployed GitHub Pages calculator scored **94 Performance, 100 Accessibility and 100 Best Practices** on mobile Lighthouse. A fresh browser session reproduced a shared workload’s $1,200 monthly baseline. The December 16 full-stack preview scored 97, 100 and 100 respectively. Real customer interviews, five genuine commit dates, a retained full-stack host, live provider credentials and the Google Form destination remain outstanding. See CUSTOMER_CONVERSATIONS.md and BUILD_LOG.md.
