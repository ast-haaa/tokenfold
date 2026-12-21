# Assignment Compliance Matrix

**Status definitions:** PASS indicates implemented functionality with recorded verification. PARTIAL indicates remaining verification, research or specification limitations. PENDING indicates incomplete work. FAIL indicates a confirmed mismatch.

| Requirement | Status | Evidence |
|---|---|---|
| Landing page and workload editor | PASS | Responsive React landing page and workload editor are implemented and deployed. |
| Manual workload calculation | PASS | Deterministic TypeScript engine supports multiple workload lines and cost comparisons. |
| Plain-English AI intake | PASS | Gemini extracts structured workload parameters from natural-language descriptions. |
| Editable AI review | PASS | Inferred fields are visible and editable. Calculation requires user confirmation. |
| Structured validation | PASS | Gemini JSON schema, strict Zod validation and formatted request-count normalization are implemented. |
| Manual fallback | PASS | The manual workload editor remains available when AI intake fails or is unavailable. |
| Workload draft persistence | PASS | Workload drafts are retained locally in the browser. |
| Six-provider pricing catalog | PARTIAL | Nineteen models across six providers. DeepSeek and Together AI lack a distinct third tier. Some provider-specific pricing rules remain unverified. |
| Task-specific model quality tiers | PARTIAL | All nineteen models have documented task-specific classifications, provider references and engineering rationale. Independent task-level validation remains incomplete. |
| Deterministic cost engine | PASS | Calculates baseline costs, model replacements, caching, batch processing and routing. |
| Discount attribution | PASS | Provider-specific discount rules prevent double-counting. |
| Hypothetical commitment discount | PASS | Optional 20% commitment discount is applied separately from technical savings. |
| Savings report | PASS | Displays monthly and annual estimates, optimization recommendations and savings breakdowns. |
| High- and low-savings CTAs | PASS | Savings-dependent consultation and update-interest flows are implemented. |
| PostgreSQL report persistence | PASS | Live report creation and database-backed persistence were verified on Render. |
| Lead capture | PASS | Private lead records are stored separately from public report data. |
| Transactional email | PARTIAL | Production email delivery through Brevo was successfully verified by the developer. Functional delivery passes; Brevo is a disclosed substitution for the specified providers. |
| Public report URLs | PASS | Unique public report URLs are generated using UUIDs. |
| Dynamic social metadata | PASS | Server-rendered Open Graph and Twitter metadata were verified. |
| Dynamic social card | PASS | The live social card endpoint returned HTTP 200 and a valid PNG. |
| IP-based rate limiting | PASS | Intake, lead and report endpoints enforce separate request limits. |
| Hard $5 daily AI budget | PASS | Atomic database reservations and concurrency tests cover application-level budget enforcement. |
| Server-side API credentials | PASS | AI and email provider credentials are configured on the server. |
| Render deployment | PASS | The full-stack application is deployed at https://tokenfold.onrender.com. |
| GitHub Pages deployment | PASS | Standalone calculator is deployed at https://ast-haaa.github.io/tokenfold/. |
| Mobile Lighthouse | PASS | Full-stack Render mobile audit: Performance 97, Accessibility 100, Best Practices 100 and SEO 100. All required thresholds exceeded. |
| Automated cost-engine tests | PASS | Tests cover baseline pricing, caching, batch, routing, commitment discounts and invalid inputs. |
| AI validation tests | PASS | Tests cover structured responses, malformed values, formatted counts and inferred fields. |
| Automated verification | PASS | Last recorded verification: 31 passing tests, successful lint, type-check and production build. |
| GitHub Actions | PASS | Successful verification and browser deployment workflows were recorded during development. |
| Commit history | PASS | Commits span five distinct calendar dates from December 16–20, 2026. |
| README documentation | PASS | Includes deployment links, setup instructions, environment variables, technical decisions, screenshots and demo link. |
| README screenshots | PASS | Four product screenshots are included in the repository. |
| Demo video | PASS | A 9-minute and 27-second product demonstration is linked in README.md. |
| Architecture documentation | PASS | Includes system diagram, data flow, stack rationale, cost controls and proposed scaling strategy. |
| Build log | PASS | Six dated entries follow the required Hours worked, Shipped today, Learned, Stuck on and Tomorrow format. |
| Retrospective | PASS | Covers implementation challenges, decisions, prompt evolution, AI-assisted development and self-assessment. |
| Go-to-market strategy | PASS | Documents target customers, acquisition channels, distribution strategy and initial targets. |
| Unit economics | PASS | Documents customer value, pricing assumptions, acquisition costs and revenue projections. |
| Pricing sources | PARTIAL | Official provider references and catalog assumptions are documented. Conservative caching rules are retained where published rates or eligibility are uncertain. |
| Prompt documentation | PASS | Includes the exact system prompt, runtime schema, validation approach, design rationale and failed approaches. |
| Landing copy | PASS | Includes headline, subheadline, CTAs, product evidence and five FAQs. |
| Metrics documentation | PASS | Includes North Star metric, three input metrics, instrumentation priorities and numerical decision thresholds. |
| Customer conversations | PARTIAL | Preliminary conversations with subscription-based AI users are documented. Required paying-API customer interviews remain incomplete. |
| Required Markdown files | PASS | All required documentation files are present. |
| Secret handling | PARTIAL | A pattern-based scan of reachable Git history found no matching secrets outside .env.example. Historical template matches require placeholder confirmation. |
| AI-assisted development disclosure | PASS | RETRO documents AI assistance, implementation decisions and verification responsibilities. |

## Remaining limitations

1. Customer research is limited to subscription-based AI users.
2. Brevo was selected as an alternative transactional email provider.
3. Additional pricing, benchmark and production verification remains outstanding.

## Verification summary

- Full-stack deployment: https://tokenfold.onrender.com
- Standalone calculator: https://ast-haaa.github.io/tokenfold/
- Source repository: https://github.com/ast-haaa/tokenfold
- Last recorded automated test result: 31 passing tests.
- Mobile Lighthouse: Render deployment scored 97 Performance, 100 Accessibility, 100 Best Practices and 100 SEO on December 21, 2026.
- Product demonstration: 9 minutes and 27 seconds, linked in README.md.

The matrix reflects recorded implementation and verification evidence. Proposed improvements and commercial assumptions are not presented as completed functionality.
