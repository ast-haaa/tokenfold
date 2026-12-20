# Metrics

## North Star

**Monthly reports that produce a qualified lead:** the number of distinct, valid reports whose authors voluntarily submit a lead for a paid-consumption use case. A qualified lead should be a separate person or company, not another share-link view. This reflects genuine user value because the user has completed a report and chosen further help.

No North Star volume is currently recorded; this is a proposed measure.

## Supporting metrics

- **Workload submissions:** distinct manual or Gemini intake submissions. Formula: successful `POST /api/intake` plus manual workload submissions / visitors.
- **Report-generation success:** reports created with HTTP `201` from `POST /api/reports`, divided by report-generation submissions.
- **Report sharing:** share-link copies or native share completions, divided by completed reports.
- **Lead capture:** lead forms submitted, divided by completed reports.
- **Lead conversion:** paying customers created within 30 days, divided by qualified leads. No booking or payment system is implemented yet.

The funnel is: landing visit → workload submission → review confirmation → report creation → share or email → lead intent → qualified lead → proposed paid conversion.

## Operational metrics

- **Gemini intake success:** successful parsed lines divided by Gemini intake requests. Target hypothesis: at least 95%.
- **AI response latency:** median and 95th percentile time from request to valid parsed data. Target hypothesis: median under 3 seconds and p95 under 15 seconds.
- **Cost per report:** provider tokens, Render/PostgreSQL usage and Brevo sends divided by reports. Gemini free-tier usage is currently estimated at no API cost, but future paid usage must be measured.
- **Validation failure rate:** malformed, extra-field or out-of-range responses divided by provider responses.
- **Email delivery success:** accepted Brevo `messageId` counts divided by email attempts. Delivery to an external inbox is verified manually.

## Proposed targets

These are hypotheses:

- 25% of visitors who start a workload complete a report.
- 20 of 100 completed reports are shared or emailed.
- 10% of completed reports create a lead.
- 10% of qualified leads become paying customers.
- Less than 5% of Gemini responses fail Zod or JSON validation.

Targets should inform experiments, not be reported as current results.

## Measurement strategy

The product currently stores reports and leads in PostgreSQL, and Brevo delivery status is recorded in lead rows. It does not collect browser analytics or identify users.

Future instrumentation should be privacy-conscious: use a random first-party session identifier and opaque report ID, with no workload text or personal fields in analytics. Store campaign source only when explicitly linked to consent. Deduplicate shares and leads so that one report remains one report.

The first test should compare live inputs with report completion and lead intent. High completion with low sharing may indicate usability or value problems. High sharing with low leads may indicate that the free report is useful but the consultation threshold is not.
