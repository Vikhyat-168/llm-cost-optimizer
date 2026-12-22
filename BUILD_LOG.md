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
