# Metrics

## North Star metric

**Monthly reports that generate qualified leads.**

This measures the number of distinct completed reports whose authors voluntarily express interest in Meterline's services and have a relevant metered LLM API workload.

It connects user value with business value: visitors receive useful cost estimates, while Meterline identifies potential customers with meaningful optimization opportunities.

TokenFold is an occasional-use tool, so daily active users would not accurately represent its success.

## Three primary input metrics

| Metric | Measurement | Initial target |
|---|---|---|
| Workload completion rate | Completed reports / visitors who start a workload | 25% |
| Report sharing rate | Reports shared or emailed / completed reports | 20% |
| Qualified lead conversion | Qualified leads / completed reports | 10% |

These targets are initial hypotheses rather than measured production results.

## Conversion funnel

Landing visit → workload submission → review confirmation → report generation → report sharing or email → qualified lead → consultation → paying customer.

Additional supporting metrics include consultation booking rate and conversion from qualified leads to paying customers.

## Operational metrics

- **AI intake success:** Valid structured responses divided by total Gemini intake requests.
- **AI response latency:** Median and 95th percentile time required to return validated workload data.
- **Cost per report:** AI provider, hosting, database and email costs divided by completed reports.
- **Validation failure rate:** Invalid structured responses divided by total provider responses.
- **Email acceptance rate:** Successful Brevo message IDs divided by email delivery attempts.

Provider acceptance should be distinguished from confirmed inbox delivery.

## Measurement strategy

The current application stores reports and leads in PostgreSQL and records transactional email status. Browser analytics, consultation booking and payment tracking are not currently implemented.

I would first instrument workload starts, successful report creation, share actions and lead submissions. These events would identify where visitors leave the conversion funnel.

Analytics would use anonymous first-party session identifiers and opaque report IDs. Workload descriptions, email addresses and company information would not be included in analytics events.

## Decision thresholds

If fewer than 25% of visitors who start a workload complete a report, I would investigate input complexity, AI extraction reliability and the review experience.

If fewer than 5% of the first 100 completed reports generate qualified leads, I would revisit the target audience, consultation messaging and savings thresholds before expanding distribution.

If more than 5% of AI intake requests fail validation, I would prioritize extraction reliability and prompt improvements over additional features.

These thresholds provide measurable reasons to change direction rather than relying on vanity metrics or assumptions about user engagement.
