## Day 1 — 2026-12-21

**Hours worked:** 1
**Shipped today:** Next.js + TypeScript app, Vercel deployment, first cost function with a unit test, GitHub Actions CI.
**Learned:** Vitest 5 needed newer Node type definitions than my project had. Moved the engine to src/lib to keep it separate from the pages.
**Stuck on:** Vitest install conflict (fixed). I don't yet know anyone to interview about LLM API usage.
**Tomorrow:** Collect official model pricing and build the cost engine.

## Day 2 — 2026-12-22

**Hours worked:** 4
**Shipped today:** Collected official prices for six providers (PRICING_SOURCES.md), quality tiers with benchmark sources (MODEL_TIERS.md), typed model data, a cost engine with ordered levers (model change, caching, batch, committed discount), and 7 engine tests.
**Learned:** Providers differ a lot: Groq's batch discount replaces its caching discount, DeepSeek has peak and off-peak prices instead of a batch API, and some Gemini caching charges a storage fee. Four models have no public benchmark score, so they are marked unrated.
**Stuck on:** Several sites hid their price tables; Groq's pricing page was not where I expected. Still no one to interview about LLM API usage.
**Tomorrow:** Workload form with persistence, plain-English intake with schema validation, and the results page.

## Day 3 — 2026-12-23

**Hours worked:** 3
**Shipped today:** Workload form saved in localStorage, plain-English intake through Gemini 3.5 Flash-Lite with schema validation and a fallback to the manual form, per-IP rate limit, 1500-character input cap and a 300-call daily cap, results view with headline numbers, lever bars, per-line reasons and top-three options, plus tests for the schema, intake validation and limits.
**Learned:** The first intake test went wrong on the nightly job: it picked a different model for line 2 and read "200k tickets" as 200k per night. I changed the prompt to carry a named model class across lines and to mark converted volumes as inferred. The first results also showed a 99% saving, which made me tighten the quality rule so small models are only allowed for classification and summarisation.
**Stuck on:** Still no one to interview. The free Gemini tier has a daily request limit, so the AI helper can run out and fall back to the form.
**Tomorrow:** Email capture and storage, shareable report URL with an image preview, and the email with the report link.

## Day 4 — 2026-12-24

**Hours worked:** 4
**Shipped today:** Supabase backend with reports and leads tables, API route that recalculates and saves a report, public share page at /r/[id] that strips email and company, lead form after the results with email validation, honeypot and per-IP rate limit, environment variables on Vercel, plus tests for report privacy and lead validation.
**Learned:** My first save failed with a vague 503. Logging the real database error showed the service role had no table permissions, and a GRANT fixed it. I also pasted the wrong Supabase key at first and leaked a Gemini key in a screenshot, so I replaced it and now never show .env.local.
**Stuck on:** Still no customer conversations. The free Supabase and Gemini tiers have limits, so the AI helper and saving can fall back to errors under load.
**Tomorrow:** Open Graph preview image showing the savings figure, the email with the report link, and moving the rate-limit and daily-cap counters out of server memory.

## Day 5 — 2026-12-25

**Hours worked:** 2
**Shipped today:** Page title and metadata, dynamic Open Graph and Twitter preview image that shows each report's savings figure, report-link email through Resend's test sender, and rate limits plus the daily LLM cap moved from server memory into Supabase with hashed IP keys and a memory fallback.
**Learned:** Resend's test sender only delivers to my own signup address and returns 403 for anyone else, so the lead still saves and the page tells the user honestly that email delivery is limited in the demo. In-memory counters reset on every new serverless instance, which is why the daily cap now lives in the database.
**Stuck on:** Still no customer conversations. I have not found people who pay for LLM APIs yet.
**Tomorrow:** README with screenshots and demo video, ARCHITECTURE, TESTS, PROMPTS, RETRO, GTM, UNIT_ECONOMICS, LANDING_COPY and METRICS, a Lighthouse check, and the form submission.

## Day 6 — 2026-12-26

**Hours worked:** 3
**Shipped today:** ARCHITECTURE, one customer conversation, a fix for wording on shared report pages, TESTS, PROMPTS, GTM, UNIT_ECONOMICS, LANDING_COPY, METRICS, RETRO and README.
**Learned:** Passing tests did not catch a page that told visitors to use a form that was not there. For my one interviewee, correction time matters as much as token price.
**Stuck on:** I completed only one of the three customer conversations.
**Tomorrow:** Submit the form and keep looking for people to interview.
