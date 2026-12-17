# Measuring a tool people use when the bill changes

The North Star is the monthly count of distinct companies that book a savings review after completing a report with at least $1,000 in estimated monthly technical savings. Exclude the optional commitment when determining qualification. Deduplicate by verified company domain or CRM account after consent. Count a booked meeting once, even if three coworkers share the same report. This connects the calculator to Meterline’s pipeline and leaves low-spend users free to use it without identifying themselves.

## Three inputs

1. **Completed reports per 100 new calculator visitors.** Record a completion when storage returns a report ID. A second click on the same report should not count as another person acquired.
2. **Share of completed reports above the qualification threshold.** Split by acquisition source and task. An increase should follow a change in audience mix or audited rates. Review the cost assumptions any time the distribution shifts sharply.
3. **Qualified call requests that become booked meetings within 14 days.** This measures the handoff from an engineer asking for help to a scheduled discussion. Let the booking system confirm the meeting.

First instrument report creation, share-link copy, lead intent and booking confirmation. Join them using the opaque report ID and a random first-party session identifier. Keep workload descriptions and contact details out of analytics. Only the reports and lead-intent records currently exist in the product. Campaign attribution and confirmed booking events are proposed instrumentation.

After 200 distinct report authors, fewer than two qualified call requests would justify changing direction. Inspect whether the traffic contains teams with material spend, whether their quality requirements make migration plausible, and where qualified readers leave. If users save useful reports but rarely want a call, test price-change alerts as the next commercial touchpoint.
