# TokenFold landing copy

## Headline

**Find the lowest-cost model mix for your LLM workload.**

## Subheadline

Enter monthly volume, token usage and quality needs to compare metered API costs across models, prompt caching, batch processing and routing. Build a shareable estimate before changing production traffic.

## Primary CTA

**Generate a free cost report**

Enter a workload manually or describe it with AI. Review inferred fields, confirm the assumptions and generate a free report.

## High-savings CTA

**Saving more than $1,000 per month?**

Request a demo Meterline consultation about a possible routing or capacity plan. The calculator's 20% commitment is hypothetical and is separate from the technical savings in your report.

## Low-savings CTA

**Saving less than $50 per month?**

Email your report and opt in to price-drop updates. This keeps the estimate available while we notify you when provider prices or your workload assumptions change.

## How it works

1. Enter requests per month, input and output tokens, task type and minimum quality.
2. Optionally describe the workload in plain English and review the extracted fields.
3. Compare current and optimized spend, caching, batch and routing options.
4. Review the technical savings separately from the hypothetical 20% commitment.
5. Copy a share link or email the report.

## Product evidence

**Verified product capabilities**

- Live Render deployment at `https://tokenfold.onrender.com`
- 31 passing automated tests
- Successful Gemini extraction of a 40,000-request workload with editable inferred fields
- Successful Brevo external email delivery
- Shareable reports backed by PostgreSQL
- Mobile Lighthouse scores of 95 Performance, 100 Accessibility, 100 Best Practices and 100 SEO

These are implementation results, not customer testimonials or commercial performance claims.

## FAQs

### How are LLM costs and savings calculated?

TokenFold starts with the current model's metered input and output token rates, then compares eligible models at the selected quality floor. It also accounts for repeated-prefix caching and batch eligibility when the provider supports those features. Technical savings are shown separately from the hypothetical 20% Meterline commitment.

### Which providers and models are supported?

The catalog includes OpenAI, Anthropic, Google, Mistral, DeepSeek and hosted Together AI models. Provider prices and cache or batch rules are documented separately from their model-tier assumptions.

### Does TokenFold support monthly AI subscriptions?

No. TokenFold estimates metered LLM API usage. Consumer subscriptions such as Claude Pro or ChatGPT plans are fixed-price products and are not used in the API cost calculations.

### Will switching to cheaper models affect quality?

It might. TokenFold applies a minimum quality tier, but a tier is an engineering judgment rather than a guarantee of equivalent accuracy. Run held-out prompts and representative edge cases before changing production traffic.

### How is workload and personal information handled?

The workload and report snapshot are available through a public report link. Email, company, role and monthly-spend lead fields are stored separately and are not included in the public report. Gemini and Brevo calls use server-side API keys, and provider or budget errors return the visitor to the manual workflow.
