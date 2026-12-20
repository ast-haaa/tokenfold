# Unit Economics

These are planning estimates, not observed customer revenue or actual acquisition results. TokenFold is currently free to use.

## Cost per report

A report that uses no Gemini intake is mostly a database and server operation. I estimate $0.001–$0.005 for hosting and database work, plus $0.00 for model inference. Sending the report by email can add roughly $0.001–$0.005, subject to Brevo's plan.

Gemini 3.5 Flash-Lite is currently listed with free eligible API usage, so the application does not have a live provider invoice for a successful intake. I do not treat this as permanent. The app's existing guard reserves at conservative paid-model rates. The worst-case intake envelope is about 20,000 input tokens plus 1,600 output tokens. At the guard rates used in the code, the reserved cost is:

`(20,000 / 1,000,000 × $0.75) + (1,600 / 1,000,000 × $4.50) = $0.0222`

This is a budget reservation, not a Gemini bill. If paid Gemini or a comparable model is used, I estimate $0.02–$0.03 per intake. Mixed report volume could therefore cost roughly:

- Free-tier estimate: `$0.002–$0.010 per report`, excluding support labor.
- Paid-production estimate: `$0.02–$0.04 per report`, including intake, database, hosting and email.

## Operating assumptions

I estimate a small paid deployment at $25–$50 per month for Render hosting and managed PostgreSQL, depending on the selected plans. Brevo may be free for low email volume, then may cost roughly $25–$50 per month as sending increases. These estimates are placeholders until live usage reaches a stable bill. Gemini, hosting and database prices can change, so they should be rechecked before setting paid prices.

## Customer economics

The proposed subscription is $149 per month for repeat report access, saved work, price-drop alerts and a higher-touch account plan. An alternative $49 plan could reduce risk for small teams, but it is not needed for this base calculation. The projected average revenue per customer is $149/month.

Assume 25% of visitors complete a report, 10% of report authors submit a lead, and 10% of leads become paying customers. The visitor-to-paying-customer conversion is:

`25% × 10% × 10% = 0.25%`

Out of 1,000 visitors, this yields 2.5 estimated customers. At $149/month, first-month revenue is $372.50.

I estimate $150 of marketing effort or paid distribution per 1,000 visitors, plus $30 of sales time. CAC is:

`($150 + $30) ÷ 2.5 = $72`

I will use a conservative rounded CAC of $100 for the remaining calculations.

## Margin and payback

Assume $15/month per customer for variable infrastructure, email, provider use and support:

- Monthly gross profit: `$149 - $15 = $134`
- Gross margin: `$134 ÷ $149 = 89.9%`
- CAC payback: `$100 ÷ $134 = 0.75 months`

The fast payback depends on low support workload and immediate payment. It does not include engineering salaries, taxes or customer refunds.

## $1 million ARR

At $149/month, annual revenue per customer is:

`$149 × 12 = $1,788`

Required customers:

`$1,000,000 ÷ $1,788 = 559.3`, rounded to **560 paying customers**

At the projected 0.25% visitor-to-paying conversion, reaching 560 customers requires:

`560 ÷ 0.0025 = 224,000 qualified visitors`

If the same visitor volume is spread over 12 months, that is about 18,667 visitors/month. This does not include the $49 plan or customer churn. At 5% monthly churn, gross customer need is higher and revenue growth must replace lost accounts.

## Key risks

Visitor, lead and paid conversion rates are estimates, not actual results. Gemini free-tier quota may change, paid provider prices may be introduced, and Render or Brevo may increase costs. CAC may rise if community traffic does not convert or if direct outreach requires more sales time.

The main validation actions are to measure report completion, email and consultation intent, and actual conversion to paid customers. No claimed revenue, customer base or CAC currently supports a full commercial forecast.
