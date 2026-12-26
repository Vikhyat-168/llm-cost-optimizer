# TokenTrim

A free web app that estimates what you could save on LLM API bills. It is for founders and engineers who run LLM features and have not had time to compare models, caching and batch pricing. Describe your workload in plain English or fill in the form, then get a shareable report.

**Live app:** https://llm-cost-optimizer-swart-five.vercel.app

## Screen Recording

[▶ Watch the complete product walkthrough (MP4)](https://drive.google.com/file/d/1BxdPtp9IkatdPA0Ua6gsEn3Z_HcPmwdA/view?usp=sharing)

## Screenshots

### Workload form

![Workload form](screenshots/form.png)

### Results

![Results](screenshots/results.png)

### Shared report

![Shared report](screenshots/share.png)

## Features

- Plain-English intake, with guessed values marked for review
- Manual form that is saved across page reloads
- Models from OpenAI, Anthropic, Google, Mistral, DeepSeek and Groq
- Savings from model changes, caching, batch pricing, routing and an assumed 20% committed-capacity discount
- Top three model options for each workload line
- Public report links with a preview image

## Tech stack

Next.js, TypeScript, Zod, Supabase, Gemini, Resend, Vitest, GitHub Actions and Vercel.

## Quick start

```bash
git clone https://github.com/Vikhyat-168/llm-cost-optimizer
cd llm-cost-optimizer
npm install
npm run dev
```

Open http://localhost:3000. Run tests with `npm test`.

### Environment variables

Create `.env.local` in the project root:

| Variable                    | Used for                        |
| --------------------------- | ------------------------------- |
| `GEMINI_API_KEY`            | Plain-English intake            |
| `SUPABASE_URL`              | Saved reports, leads and limits |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side database access     |
| `RESEND_API_KEY`            | Report email                    |

Without the Gemini key, the manual form still works. Saving reports needs a Supabase project with the matching tables.

## Deploy

1. Import the repository into Vercel.
2. Add the four environment variables above.
3. Deploy.

## Decisions

1. **Deterministic math, LLM only for intake.** Costs are testable and repeatable, but prices and tiers must be updated by hand.
2. **Conservative quality tiers.** Small models are limited to classification and summarisation. Headline savings are lower but more believable.
3. **Limits stored in Supabase, with a memory fallback.** Counts are shared across serverless instances. During a database outage the limits are weaker, but the tool keeps working.
4. **A small hosted model with a manual fallback.** Gemini Flash-Lite keeps intake cheap. It can make mistakes, so users review the values first.
5. **Resend's test sender instead of a custom domain.** It was quick to set up, but it only delivers to my own address.

## Known limitations

- Report emails do not reach other visitors. The report is still saved.
- Savings are estimates from list prices. Test a model on your own prompts before switching.

## More documentation

- [Architecture](ARCHITECTURE.md)
- [Tests](TESTS.md)
- [Prompts](PROMPTS.md)
- [Pricing sources](PRICING_SOURCES.md)
- [Model tiers](MODEL_TIERS.md)
- [Build log](BUILD_LOG.md)
