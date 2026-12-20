# Assignment compliance matrix

| Requirement | Status | Evidence / unresolved blocker |
| --- | --- | --- |
| Landing page and workload editor | Verified | Implemented React UI and browser Playwright flow |
| Manual workload calculation | Verified | Shared deterministic engine and engine/API tests |
| AI workload intake | Implemented | `/api/intake`, Gemini structured JSON, prompt/schema and provider fixtures; requires `GEMINI_API_KEY` |
| Stored reports | Implemented, public URL unverified | PostgreSQL/PGlite report storage and `/api/reports` tests |
| Lead capture | Implemented, live unverified | `/api/leads` validation and private lead table |
| Transactional email | Implemented, live unverified | Brevo integration tests; no live key/domain |
| Dynamic OG metadata and PNG | Implemented, public URL unverified | Metadata/social card code and tests |
| Public full-stack deployment | Blocked | No hosting account, production database, public origin or credentials |
| Production security controls | Partially verified | Strict Zod validation, 20 KB JSON limits, IP and budget quotas exist; live deployment and live key checks remain blocked |
| CI workflow | Implemented | [.github/workflows/ci.yml](.github/workflows/ci.yml) runs lint, type-check, tests and build; live GitHub Actions status was not accessible |
| Lighthouse full-stack target | Blocked | No final public URL or full-stack audit |
| Three production screenshots | Implemented locally, public evidence blocked | Genuine screenshots exist in [media/](media/) from local/browser and standalone runs |
| README | Completed | Final URL status, setup and environment requirements documented |
| Architecture | Completed | Mermaid flow, data flow, trade-offs, scaling and security decisions documented |
| Automated test inventory | Completed | Every existing test file and command documented |
| Pricing sources | Qualified | Official links retained; independent live re-verification is outstanding |
| Model tiers | Qualified | Matrix and judgment boundary retained; benchmark numbers require independent source verification |
| Production prompts | Completed | Exact system prompt, user behavior and schema documented |
| Build log | Completed with unknown hours | Day 1 estimate supplied; Days 2–4 marked not recorded |
| Retrospective | Completed | Five 150–400-word sections with genuine implementation evidence and open questions |
| GTM plan | Completed | One target customer, 30-day plan and week-one targets |
| Unit economics | Completed | Hypothetical calculations and ARR bridge clearly labeled |
| Customer conversations | Blocked | Zero completed interviews; template prepared |
| Landing copy | Completed | Matches implemented interface and contains five FAQs |
| Metrics | Completed | North Star, three inputs and instrumentation threshold documented |
| Secret scan | Completed | No `.env`, data directory or private database file is tracked |
| Documentation commit | Pending | Commit after final verification |
