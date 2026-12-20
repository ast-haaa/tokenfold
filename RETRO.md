# Retrospective

## 1. The hardest bug and how it was found

The hardest bug was a production intake failure that looked like a simple application 503. The first part of the investigation showed that `/health` and report creation worked, so I did not change the UI or cost engine. I inspected the server's provider branch and saw two possibilities: no Gemini key or a provider rejection. A live request against Render established that the server was configured and reached the provider. The remaining question was the provider's actual response.

Earlier OpenAI work was more straightforward to identify: OpenAI returned a 429 explaining that the API account had no credits remaining. That led to a provider migration rather than adding a bypass or changing the application cap. With Gemini, a later live failure was a Zod validation error at `lines[0].requests`: the model had returned a formatted count instead of the integer required by the existing schema.

I fixed this by adding aligned Gemini JSON-schema bounds and normalizing only explicit request formats such as `40,000`, `40k`, `100,000`, and plain integers before Zod validation. Invalid values still fail. The regression tests and live Render probe confirmed `40,000` became `40000`. This bug was found by reading real response shapes and following the validation path, not by assuming that structured output guaranteed compatible types.

## 2. A decision that changed

One important decision was to keep financial estimation in deterministic application code. Gemini or OpenAI can extract a workload, but it should not calculate cache discounts, batch savings or routing totals. I kept those calculations in the shared engine, with provider prices, task tiers and the existing $5.00 daily intake guard handled separately. This made reports reproducible and prevented provider text or prompt changes from changing the arithmetic.

I also reviewed savings logic because model changes could double count caching and batch discounts. I kept provider-specific stacking rules and routed only easy-request fractions instead of applying a percentage discount twice. The selected plan is compared as a complete plan, so a lower headline token price is not recommended when repeated prefixes or batch behavior make another option cheaper.

Moving to Render also changed the deployment design. I kept Express and PostgreSQL in one Node process, used PGlite locally and for tests, and supplied `DATABASE_URL` in production. This gave reports, leads and quota state a durable shared store. Render deployment also made server-only provider and Brevo configuration necessary.

## 3. How the intake contract evolved

AI intake began as a prompt and JSON-schema experiment. I learned that successful provider output still needed strict application validation. The contract requires one line per distinct job, a supported model ID, bounded integer fields and an inferred-field list that records values the model had to guess.

The prompt was improved to distinguish supplied facts from estimates and to preserve explicit zeroes. It also specifies monthly request conversion and refuses to invent extra jobs or combine unrelated work. Gemini's structured output was connected to the existing Zod line and intake schemas, while a response parser validates the candidate text and finish state.

The most important validation change was numeric request normalization. Gemini could produce a formatted count even though the UI and Zod schema require an integer. I aligned `requests` with a minimum of 1 and a maximum of one billion, then added explicit format conversion only for that field. The tests cover `40,000`, `40k`, `100,000`, invalid text and the full HTTP-to-review response flow. The editor still pauses for mandatory review and highlights inferred values.

## 4. How AI tools were used

AI-assisted tools helped me move faster with TypeScript, documentation, test scaffolding and provider API work. I used them to draft changes, but I personally reviewed the implementation paths, ran the tests and corrected generated code where the evidence did not match the repository.

For example, the daily budget test exposed a real concurrency problem I had to verify against PGlite rather than accept a mocked result. I also reviewed provider payloads and response shapes when switching from OpenAI to Gemini. When Render returned provider errors, I followed the server branch and live HTTP response instead of treating the 503 as a UI issue.

I checked official pricing pages and provider model pages, then separated the result from my own model-tier judgments. I also reviewed the screenshots and verified which controls and labels were actually visible. Generated code was not presumed correct: lint, type-check, tests and production builds gave repeatable checks. Browser and API smoke checks then confirmed report navigation and live intake behavior.

AI tools did not provide customer interviews or independent quality benchmarks. I did not add customer quotes to compensate. The remaining limitation is real workload validation from teams paying for production API usage.

## 5. Self-rating

- **Discipline: 7/10.** The Git history and build log provide an audit trail, and I ran consistent verification before changing providers or UI states. Some dates and hours are approximated, and no recording is available for every working session.
- **Code quality: 8/10.** The shared Zod schemas, PGlite/PostgreSQL tests and deterministic engine are the strongest parts. The strict provider response and numeric regressions demonstrate that I tested the implementation at boundaries, although live-provider retries could need more observability over time.
- **Design sense: 8/10.** The workload editor, report breakdown and review banner keep the interface focused. The verified December 20 mobile Lighthouse result was strong: Performance 95, Accessibility 100, Best Practices 100 and SEO 100.
- **Problem-solving: 9/10.** I identified the Render/PostgreSQL path, resolved the Brevo sender and IP authorization requirement until email arrived, and moved from exhausted OpenAI credits to Gemini without weakening validation or the $5 daily cap. The Gemini numeric failure was traced to a concrete response-shape mismatch.
- **Product thinking: 6/10.** The core product clearly distinguishes API costs from subscriptions and separates technical savings from hypothetical commitment savings. The next useful step is confirmed customer research with real API-bill owners, held-out prompt testing and repeated workload evaluation before model migration recommendations.

I would not describe the project as fully validated with customers. It does have a deployed backend, live report creation, live Gemini intake, successful Brevo delivery and automated checks. The missing evidence is customer usage, controlled extraction quality across diverse prompts and a final demo video.
