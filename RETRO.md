# Retrospective

## 1. The hardest bug and how it was found

The hardest bug was a production intake failure that initially appeared as a generic application 503. The first part of the investigation showed that `/health` and report creation worked, so I avoided changing the UI or deterministic cost engine without evidence.

Earlier OpenAI failures were easier to identify: the provider returned HTTP 429 because the API account had exhausted its credits. That led to a provider migration rather than introducing a bypass or weakening the application budget.

After migrating to Gemini, a separate live failure appeared at `lines[0].requests`. The provider had returned a formatted request count instead of the integer required by the existing Zod schema. Although structured output was enabled, the actual response still failed application validation.

I fixed this by aligning Gemini's JSON-schema bounds with the application schema and normalizing recognized request formats such as `40,000`, `40k`, `100,000` and plain integers before applying strict Zod validation.

Invalid values continue to fail rather than being replaced with arbitrary defaults. Regression tests and a live Render request confirmed that `40,000` became `40000` and appeared correctly in the editable review.

The main lesson was that provider-level structured output does not eliminate the need for application-level validation. Following the actual response and validation path was more effective than making speculative changes to unrelated components.

## 2. A decision that changed

My initial deployment approach included a Cloudflare Worker and D1 persistence adapter. I later reversed that decision and consolidated the application into a single Node.js and PostgreSQL architecture.

Maintaining multiple persistence paths increased implementation and verification complexity. Reports, private leads and concurrent quota reservations needed consistent database behavior, and maintaining separate adapters would have made those guarantees harder to test.

I selected Express with managed PostgreSQL for production and PGlite for local development and integration tests. This reduced deployment complexity while retaining durable storage and transactional quota enforcement.

The trade-off is that a single Node process offers less independent scaling than separate frontend, API and background services. For the assignment's scope, however, simpler deployment and repeatable testing were more valuable.

I also changed the AI provider from OpenAI to Gemini after encountering exhausted API credits. The migration preserved strict validation, manual fallback and the existing $5 daily application budget.

These decisions reinforced the importance of separating infrastructure choices from product behavior. The deterministic cost engine remained independent of both the hosting architecture and AI provider, allowing the implementation to change without redesigning the core financial calculations.

## 3. How the intake contract evolved

AI intake began as a prompt and JSON-schema experiment. I learned that successful provider output still needed strict application validation.

The contract requires one line per distinct job, a supported model identifier, bounded integer fields and an inferred-field list recording assumptions, conversions and ambiguous mappings.

The prompt evolved to distinguish supplied facts from estimates, preserve valid explicit values, convert daily and weekly volumes into monthly requests and prevent unrelated jobs from being combined.

One representative input was:

> We run 40,000 monthly support chats on GPT-4o. Each request uses 2,000 input tokens and generates 5,600 output tokens. The prompt repeats a 60 percent shared prefix, and 30 percent of requests can wait 24 hours.

The intended extraction contains 40000 requests, 2000 input tokens, 5600 output tokens, 60% prefix reuse and 30% batch eligibility. Missing quality requirements must be identified as inferred.

The most important contract improvement was handling formatted request counts. I explicitly instructed the provider to return JSON integers and added normalization for recognized request-count formats before strict validation.

The application still rejects malformed values and requires user confirmation before calculating costs. This prevents uncertain extraction results from silently becoming financial recommendations.

## 4. How AI tools were used

AI-assisted tools helped me move faster with TypeScript implementation, documentation, test scaffolding, debugging and provider API integration.

I used these tools to draft changes, but I reviewed implementation paths, ran automated checks and corrected generated work when the available evidence did not match the application.

One concrete issue identified during AI-assisted development was the assumption that provider-level structured output would always produce application-compatible numeric types. Live Gemini responses demonstrated otherwise when formatted request counts failed Zod validation.

Rather than weakening the schema or accepting arbitrary defaults, I inspected the response shape and introduced narrowly scoped normalization followed by strict validation.

The daily budget implementation also required database-backed concurrency verification rather than relying only on mocked provider responses.

For pricing and model selection, I reviewed provider references and separated catalog assumptions from model-quality judgments. Complete independent verification remains necessary for some entries.

Lint, type-checking, automated tests, production builds and live smoke checks provided repeatable verification rather than treating generated code as inherently correct.

AI tools did not provide genuine customer interviews or independently measured model-quality results. I did not fabricate customer quotations or commercial outcomes to compensate for those limitations.

## 5. Self-rating

- **Discipline: 7/10.** The Git history and six-day build log provide an audit trail. I ran verification during development and provider changes, although working hours are approximate and not every session was recorded.

- **Code quality: 8/10.** Shared schemas, deterministic calculations, database-backed integration tests and numeric regression coverage are the strongest parts. Production observability and provider failure monitoring could be improved.

- **Design sense: 8/10.** The workload editor, editable AI review and savings breakdown prioritize clarity. The full-stack Render deployment achieved mobile Lighthouse scores of 97 Performance, 100 Accessibility, 100 Best Practices and 100 SEO on December 21, 2026.

- **Problem-solving: 9/10.** I resolved production database configuration, Brevo sender and IP authorization issues, exhausted OpenAI credits and Gemini numeric validation failures without removing core application safeguards.

- **Product thinking: 6/10.** The product distinguishes API costs from subscriptions and separates technical savings from hypothetical commitment discounts. However, confirmed research with paying API customers and controlled workload evaluations remain necessary.

TokenFold has a deployed backend, database-backed reports, live Gemini intake, successful Brevo email receipt and recorded automated verification.

The final 9-minute and 27-second product demonstration is linked in the README.

The project demonstrates working functionality, but I would not describe it as commercially validated. The next priority is genuine customer research, controlled extraction-quality evaluation and workload-specific validation of model recommendations.
