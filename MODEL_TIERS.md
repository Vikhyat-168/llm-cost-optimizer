# Model tiers

Checked 2026-12-22. Scores are read from the public Artificial Analysis charts (reasoning-effort setting in brackets on the site, mostly "max"). All scores are for the highest-effort setting, so real-world cost can be higher than list price suggests because reasoning uses more output tokens.

Sources:

- Intelligence Index: https://artificialanalysis.ai/models
- FrontierCode-AA 2.0 and Terminal-Bench 4.1 (Benchmarks section): https://artificialanalysis.ai/models#intelligence-breakdown
- DeepSeek V4.1 Flash page: https://artificialanalysis.ai/models/deepseek-v4-1-flash

## Tier rules (judgment: the cutoffs are mine)

| Benchmark           | Used for                                                | Tier 1      | Tier 2 | Tier 3    |
| ------------------- | ------------------------------------------------------- | ----------- | ------ | --------- |
| Intelligence Index  | chat, classification/extraction, summarisation, RAG/Q&A | 50 or more  | 30-49  | under 30  |
| FrontierCode-AA 2.0 | code generation                                         | 40% or more | 20-39% | under 20% |
| Terminal-Bench 4.1  | agentic / multi-step                                    | 60% or more | 30-59% | under 30% |

## Scores and tiers

| Model               | Index | Tier | FrontierCode | Tier    | Terminal-Bench 4.1 | Tier    |
| ------------------- | ----- | ---- | ------------ | ------- | ------------------ | ------- |
| Claude Fable 5.2    | 62    | 1    | 49%          | 1       | 62%                | 1       |
| GPT-6.3 Astra       | 61    | 1    | 48%          | 1       | 66%                | 1       |
| Claude Sonnet 5.6   | 59    | 1    | 49%          | 1       | 63%                | 1       |
| Gemini Neon         | 59    | 1    | not on chart | unrated | not on chart       | unrated |
| Gemini Carbon       | 55    | 1    | 41%          | 1       | 66%                | 1       |
| Gemini Helium       | 55    | 1    | 40%          | 1       | 62%                | 1       |
| GPT-6.2 Sol         | 54    | 1    | 44%          | 1       | 60%                | 1       |
| DeepSeek V4.1 Flash | 38    | 2    | 28%          | 2       | 53%                | 2       |
| Mistral 5 Flash     | 37    | 2    | 25%          | 2       | 44%                | 2       |
| Claude Haiku 5.5    | 34    | 2    | 35%          | 2       | 33%                | 2       |
| Mistral 5 Nano      | 33    | 2    | not on chart | unrated | not on chart       | unrated |
| GPT-6 Luna          | 24    | 3    | 25%          | 2       | 13%                | 3       |
| Mistral Large 4     | 24    | 3    | 15%          | 3       | 25%                | 3       |

## Unrated models

No Artificial Analysis score exists for these (pages show N/A, checked 2026-12-22): DeepSeek V4 Pro, GPT OSS 120B, GPT OSS 20B, Gemini 3.5 Flash-Lite.

- Pages: https://artificialanalysis.ai/models/deepseek-v4-pro, https://artificialanalysis.ai/models/gpt-oss-120b, https://artificialanalysis.ai/models/gpt-oss-20b, https://artificialanalysis.ai/models/gemini-3-5-flash-lite
- The engine never recommends an unrated model for "must stay frontier" or "good enough is fine". For "cheapest that works" it may, with a visible warning that no public benchmark exists.

## Quality requirement to tier

- Must stay frontier: Tier 1 only.
- Good enough is fine: Tier 1 or 2 for classification/extraction and summarisation; Tier 1 only for chat, code, RAG/Q&A and agentic (judgment: small models are reliable on bounded tasks, not on open-ended ones).
- Cheapest that works: Tier 1, 2 or 3, plus unrated models with a warning.

## Where I used judgment

- The tier cutoffs above are my own; the benchmarks give scores, not tiers.
- Chat, classification/extraction, summarisation and RAG/Q&A all use the general Intelligence Index, because I found no public benchmark per task type that covered our models readably.
- Models absent from a chart are marked unrated for that task, not guessed.
- Mistral Large 4 sits in Tier 3 on every benchmark, so its name does not predict its tier.
