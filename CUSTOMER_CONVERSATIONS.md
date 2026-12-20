# Customer Conversations

## Finding the Right Users

I reached out to around four to five LinkedIn connections and two to three friends who regularly use AI tools for development. Finding someone who actively pays for LLM APIs was harder than I expected. Most developers I connected with used monthly subscriptions rather than paying for individual API requests.

## 1. Aman — Claude User

- Background: Developer
- Tool: Claude
- Likely plan: Claude Pro
- Monthly subscription: Approximately ₹2,000

Aman's usage profile made me consider the difference between how developers think about subscription costs and how API costs are calculated.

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

A cheaper model is not necessarily a better choice if it produces unreliable results or requires additional work. Recommendations should explain the trade-offs rather than focusing only on potential savings.

Official pricing sources, verification dates and transparent calculation assumptions are particularly important when users are making decisions involving larger budgets.

## Product Review

Based on these usage profiles and my own review of TokenFold, I identified several areas where the product could be clearer and more reliable.

During development, I made and verified the following improvements:

- Clarified the distinction between API pricing and subscription pricing.
- Added concise helper texts for input tokens, output tokens, repeated prefixes and batch eligibility.
- Kept inferred fields visible and editable during Gemini AI review, with mandatory confirmation before calculation.
- Verified that Gemini correctly extracts 40,000 monthly requests and the associated workload parameters.
- Improved explanations of model recommendations and their potential quality trade-offs.
- Separated technical cost savings from the hypothetical Meterline commitment discount.
- Resolved the Brevo IP authorization issue and confirmed successful email delivery.

These improvements were informed by my own product review rather than direct customer interview feedback.

The existing pricing sources, model library and savings breakdown provide a useful foundation. Rather than adding more features, I prioritized improving the clarity and reliability of the existing experience.

## Research Limitations

The people I identified were subscription users rather than paying API customers. Their usage profiles helped identify questions about usability and pricing terminology, but they do not validate the needs of teams managing production LLM API budgets.

The subscription amounts are approximate, and the specific plan names have not been independently confirmed.

Customer research is currently limited to subscription-based AI users. Further conversations with teams managing production LLM API workloads are needed to validate TokenFold's assumptions.