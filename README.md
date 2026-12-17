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

For a production Node service, supply DATABASE_URL or set DATA_DIR to a persistent volume, then run `npm start`. Set PUBLIC_ORIGIN to the public HTTPS origin so emails and crawler metadata use the correct hostname.

| Setting | Purpose |
| --- | --- |
| PORT, PUBLIC_ORIGIN | Node listener port and canonical origin. |
| DATA_DIR | Persistent PGlite directory for a single Node instance. |
| DATABASE_URL | Optional operator-managed PostgreSQL in the Node deployment. |
| OPENAI_API_KEY | Dedicated server-side key enabling structured intake. |
| RESEND_API_KEY, EMAIL_FROM | Transactional mail and a verified sender address. |
| TRUST_PROXY_HOPS | Trusted reverse proxy count for Node IP limits. Defaults to 0. |
| VITE_STANDALONE | Build flag for the public browser-only calculator. |

### Deploy with Cloudflare Workers and D1

Run `npm ci`, `npm run build`, `npx wrangler login` and `npx wrangler deploy`. Wrangler provisions the D1 binding named DB. The Worker creates its three tables on first use. Upload integration secrets with `npx wrangler secret put OPENAI_API_KEY`, `npx wrangler secret put RESEND_API_KEY` and `npx wrangler secret put EMAIL_FROM`. The Worker uses its D1 binding directly. No PostgreSQL connection string goes to Cloudflare.

For a Node deployment, render.yaml describes the service and database. Review the selected Render plans before provisioning. GitHub Pages uses the included workflow and the repository’s Pages source set to GitHub Actions.

## Decisions

1. **Keep AI at intake.** A model can extract two jobs from a paragraph. The same reviewed workload should always produce the same dollar amounts.
2. **Compare complete plans.** Model selection accounts for the replacement’s cache and batch rates before ranking candidates. A cheaper headline token rate can lose on the user’s actual token mix.
3. **Price split routing separately.** A split retains the current model for hard requests. Treating it as an extra percentage off a full model replacement would overstate savings.
4. **Separate instant results from contact capture.** Reports hold structured assumptions. Email and company data live in a private table keyed to the report. Small savings trigger a price-alert option.
5. **Offer a browser-only edition.** A shareable calculation stays accessible during hosting interruptions. Private lead collection and AI parsing require the full-stack service.

## Submission evidence

Provider rates, editorial quality judgments, complete prompts, tests and the build history are documented at the repository root. On December 17, the deployed GitHub Pages calculator scored **94 Performance, 100 Accessibility and 100 Best Practices** on mobile Lighthouse. A fresh browser session reproduced a shared workload’s $1,200 monthly baseline. The December 16 full-stack preview scored 97, 100 and 100 respectively. Real customer interviews, five genuine commit dates, a retained full-stack host, live provider credentials and the Google Form destination remain outstanding. See CUSTOMER_CONVERSATIONS.md and BUILD_LOG.md.
