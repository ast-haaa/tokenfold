# Customer Conversations

## Finding the Right Users

I reached out to around four to five LinkedIn connections and two to three friends who regularly use AI tools for development. Finding someone who actively pays for LLM APIs was harder than I expected. Most developers I connected with used monthly subscriptions rather than paying for individual API requests.

## 1. Aman — Claude User

- Background: Developer
- Tool: Claude
- Likely plan: Claude Pro
- Monthly subscription: Approximately ₹2,000

Amanav's usage profile made me consider the difference between how developers think about subscription costs and how API costs are calculated.

Someone paying a fixed monthly amount does not necessarily need to track input tokens, output tokens or individual requests. TokenFold, however, depends on these values to estimate spending.

This highlighted the need to explain upfront that TokenFold is designed for metered API usage rather than monthly AI subscriptions.

## 2. Rishibha — OpenCode User

- Background: Developer
- Tool: OpenCode
- Likely plan: OpenCode Go
- Monthly subscription: Approximately ₹1,000

Rishibha's usage profile raised another question about the workload input process. Developers using AI coding tools may not always know how many tokens their requests consume.

This reinforced the importance of the plain-English input feature. Users should be able to describe their workload without needing to understand every pricing parameter beforehand.

Short explanations for input tokens, output tokens and repeated prompts would also make the manual calculator easier to use.

## 3. LinkedIn Connection — Claude User

- Tool: Claude
- Likely plan: Claude Max 5x
- Monthly subscription: Approximately ₹10,000

This higher subscription spend made me think more about the relationship between cost and model quality.

A cheaper model is not necessarily a better choice if it produces unreliable results or requires additional work. Recommendations should explain the trade-offs rather than focusing only on the potential savings.

Official pricing sources, verification dates and transparent calculation assumptions are particularly important when users are making decisions involving larger budgets.

## Product Review

While reviewing TokenFold's results and workload builder, I identified several areas that could be improved:

- Make the distinction between API pricing and subscription pricing clearer.
- Provide short explanations for technical workload inputs.
- Explain why a particular model is recommended and what quality trade-offs it involves.
- Separate technical cost savings from the hypothetical Meterline commitment discount.
- Resolve the transactional email delivery failure observed during testing.

The existing pricing sources, model library and savings breakdown provide a useful foundation. Rather than adding more features, I prioritized improving the clarity and reliability of the existing experience.

## Research Limitations

The people I identified were subscription users rather than paying API customers. Their usage profiles helped identify questions about usability and pricing terminology, but they do not validate the needs of teams managing production LLM API budgets.

The subscription amounts are approximate, and the specific plan names have not been independently confirmed.

The three required interviews with paying API customers remain incomplete. Further conversations with developers and engineering leads managing production API workloads are needed to validate the product's assumptions.

## AI-assisted screenshot evaluation — 2026-12-20

This is a product-review record from application screenshots and code inspection, not customer research or an interview summary.

- The screenshot showed duplicate and add-workload controls but no visually available removal control. Removal is now rendered with an accessible label and tooltip.
- Technical model/routing savings are now separated from hypothetical Meterline commitment savings in report metrics and email copy.
- The workload form now explains input tokens, generated output tokens, repeated-prefix caching and batch eligibility.
- TokenFold now explicitly says it estimates metered LLM API costs rather than fixed-price AI subscriptions.
- Live official-provider pages were rechecked on 2026-12-20. Unsupported prototype catalog entries are being removed rather than presented as sourced models.
- Recommendations keep a current model that already meets the selected quality floor when it is not more expensive. Report copy warns that quality tiers are engineering estimates and that production switching requires held-out workload evaluation.
- Brevo rejection logging now preserves provider status/detail. Live external-recipient delivery could not be verified because this environment has no Brevo key, verified sender or public production server URL/logs.