# Architecture

## System diagram

```mermaid
flowchart TD
  U[Visitor] --> P[Next.js page: form and intake box]
  P -->|plain-English text| I[POST /api/intake]
  I --> L1[Limits: 1500 chars, per-IP, daily cap]
  L1 --> G[Gemini 3.5 Flash-Lite, JSON output]
  G --> V[zod validation in code]
  V -->|valid lines, inferred fields marked| P
  V -->|invalid, timeout or cap hit| F[Manual form with a clear message]
  P -->|user reviews and edits| E[Cost engine: deterministic TypeScript]
  E --> R[Results view]
  R -->|Create link| S[POST /api/reports]
  S --> E2[Server recalculates from the inputs]
  E2 --> DB[(Supabase: reports, leads, rate_hits)]
  DB --> SP[/r/id public page + Open Graph image/]
  R -->|Save report| LD[POST /api/leads]
  LD --> DB
  LD --> M[Resend email with the report link]
```

## Data flow: from plain-English input to final report

1. The visitor types a description, for example "a support bot on GPT-4-class models, 40k chats a month, and a nightly job that tags 200k tickets".
2. `/api/intake` rejects text over 1500 characters, applies the per-IP limit and the daily cap, then asks Gemini 3.5 Flash-Lite for JSON only (temperature 0, 1500 output tokens, 10 second timeout).
3. The raw reply is never trusted. It is parsed and validated against a zod schema built from the same model list the engine uses. An unknown model id, a share outside 0 to 1 or invalid JSON fails validation.
4. On success the form is filled in and the fields the model guessed are labelled "Estimated by AI". The user can edit anything. Nothing is calculated until they click Calculate.
5. On any failure (error, timeout, invalid reply, cap reached, no key) the user gets a clear message and the manual form, which works on its own.
6. The cost engine runs in the browser for an instant answer. When the user creates a link, `/api/reports` validates the inputs again and recalculates on the server. The browser's numbers are never stored or trusted.
7. Only the inputs and three totals are stored. The public page `/r/[id]` recalculates from the stored inputs, so a shared report always matches the current engine.
8. Email and company go to a separate `leads` table. The public report type is built by copying named fields, so private data cannot leak by accident. The Open Graph image is generated per report and shows the savings figure.

## Why this stack

- **Next.js (App Router) and TypeScript:** one codebase for the pages, the API routes and the dynamic share images, deployed on Vercel with no extra servers. TypeScript gives the engine, schema and database rows one set of types.
- **Tailwind:** fast to build, with no component library or template.
- **Zod:** one schema validates the form, the saved reports and the LLM's output.
- **Supabase (Postgres):** a real backend on a free tier. Tables are locked with row-level security, and only the server key can read or write them.
- **Gemini 3.5 Flash-Lite on the free tier, Resend test sender:** no budget was available. Neither can create a bill: the key has no billing attached.
- **Vitest:** fast tests that run in CI on every push.

## How LLM cost and latency stay bounded

- The AI is used in one place only, the intake. Prices, tiers, savings and recommendations are deterministic code.
- Input is capped at 1500 characters, and output at 1500 tokens. Temperature is 0 and the request times out after 10 seconds.
- Limits are stored in Supabase so every serverless instance shares them: 6 intake calls per IP per 10 minutes and a hard cap of 300 calls a day. IPs are hashed before they are stored.
- The Gemini key is on the free tier with no billing attached, so spend cannot exceed $0 whatever happens.
- When any limit is hit, the user sees a message and the manual form. If the database is unreachable, the limiter falls back to in-memory counters per instance.

## What I would change to handle 10,000 reports a day

- Replace the fixed-window counters with Redis (for example Upstash) and clean up old `rate_hits` rows on a schedule. The table has no cleanup today.
- Put a queue in front of the LLM and add a paid tier with a real spend cap, because the free tier allows about 500 requests a day.
- Cache the share pages and preview images at the CDN. Reports never change once saved, so they can be cached for a long time.
- Verify a sending domain for email, so reports reach every user and not only the account owner.
- Add indexes on `leads.created_at` and `reports.created_at`, and move price and tier data into the database with an update job, so a price change does not need a deploy. Re-running saved reports on a price change would then be a scheduled job.
- Add error tracking and a dashboard for the funnel (report, lead, call booked).
