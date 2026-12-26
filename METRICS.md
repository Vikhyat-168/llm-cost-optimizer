# Metrics

## North Star

**Qualified reports saved per month:** reports showing more than $1,000 a month in savings where the user leaves an email.

This tool is used a few times a year and exists to generate leads, so daily active users would tell us little. This number requires a finished report, savings large enough to matter to Meterline, and enough trust to share contact details.

## Input metrics

1. **Completion rate:** completed reports divided by visitors. Target 20%.
2. **Qualified share:** completed reports showing over $1,000 a month in savings. Target 5%.
3. **Email save rate:** saved emails divided by completed reports. Target 15%.

## What I would instrument first

These events are a plan and are not tracked yet:

- `form_started`
- `intake_used` and `intake_failed`
- `report_completed`, with a savings band
- `email_saved`
- `shared_report_viewed`
- `call_requested`

I would start with `report_completed` and its savings band, because it shows whether the right people are arriving. No prompt text or email would be sent to analytics.

## When I would change direction

After 200 completed reports:

- If fewer than 5% show over $1,000 a month in savings, the audience is too small for Meterline. I would change channels to reach larger spenders.
- If fewer than 0.5% book a call, the unit economics do not break even. I would interview users about trust before building more.
