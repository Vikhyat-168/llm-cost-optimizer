## OpenAI

Source: https://developers.openai.com/api/docs/pricing (checked 2026-12-22; Standard, Short context, per 1M tokens)

- GPT-6.3 Astra: input $8.00 / cached input $0.40 / output $40.00; cache write 30m $10.00, 12h $20.00
- GPT-6.2 Sol: input $2.00 / cached input $0.10 / output $10.00; cache write 30m $2.50, 12h $5.00
- GPT-6 Luna: input $0.10 / cached input $0.01 / output $0.50; cache write 30m $0.125, 12h $0.25
- Batch API (Batch/Flex tab, Short context, per 1M tokens; Batch API only, Flex not supported for these models):
  - GPT-6.3 Astra: input $4.00 / output $20.00
  - GPT-6.2 Sol: input $1.00 / output $5.00
  - GPT-6 Luna: input $0.05 / output $0.25

## Anthropic

Source: https://platform.claude.com/docs/en/about-claude/pricing (checked 2026-12-22; per 1M tokens)

- Claude Fable 5.2: input $8 / output $40; cache write 5m $10, 1h $16; cache hit $0.20
- Claude Sonnet 5.6: input $2 / output $10; cache write 5m $2.50, 1h $4; cache hit $0.10
- Claude Haiku 5.5 (prompts up to 100,000 tokens): input $0.10 / output $0.50; cache write 5m $0.125, 1h $0.20; cache hit $0.01
- Claude Haiku 5.5 (prompts over 100,000 tokens): input $0.50 / output $2.50; cache write 5m $0.625, 1h $1; cache hit $0.05
- Batch API (50% discount on input and output; https://platform.claude.com/docs/en/about-claude/pricing#batch-processing; per 1M tokens):
  - Claude Fable 5.2: input $4 / output $20
  - Claude Sonnet 5.6: input $1 / output $5
  - Claude Haiku 5.5 (prompts up to 100,000 tokens): input $0.05 / output $0.25
  - Claude Haiku 5.5 (prompts over 100,000 tokens): input $0.25 / output $1.25

## Google (Gemini)

Source: https://aistudio.google.com/docs/pricing (checked 2026-12-22; paid tier, per 1M tokens; implicit caching only, so no cache write fee)

- Gemini Carbon (gemini-4-carbon): input $4.00 / output $20.00 / cached $0.20; batch input $2.00 / output $10.00 / cached $0.10
- Gemini Neon (gemini-4-neon): input $3.00 / output $15.00 / cached $0.15; batch input $1.50 / output $7.50 / cached $0.075
- Gemini Helium (gemini-helium): input $1.50 / output $7.50 / cached $0.075; batch input $0.75 / output $3.75 / cached $0.0375
- Gemini Hydrogen (gemini-4-hydrogen): input $1.50 / output $7.50 / cached $0.075; batch input $0.75 / output $3.75 / cached $0.0375
- Gemini 3.5 Flash-Lite (gemini-3.5-flash-lite): input $0.30 / output $2.50 / cached $0.03 plus cache storage $1.00 per 1M tokens per hour; batch input $0.15 / output $1.25 / cached $0.015

## Mistral

Source: https://docs.mistral.ai/inference/pricing (checked 2026-12-22; per 1M tokens, default inference region; table lists no cache write fee)

- Mistral Large 4: input $0.70 / cached input $0.07 / output $2.10
- Mistral 5 Flash: input $0.21 / cached input $0.025 / output $0.60
- Mistral 5 Nano: input $0.105 / cached input $0.0125 / output $0.30
- Batch (Batch tab, USD, per 1M tokens; 50% discount per https://docs.mistral.ai/inference/batch-processing):
  - Mistral Large 4: input $0.35 / cached input $0.035 / output $1.05
  - Mistral 5 Flash: input $0.105 / cached input $0.0125 / output $0.30
  - Mistral 5 Nano: input $0.0525 / cached input $0.00625 / output $0.15

## DeepSeek

Source: https://api-docs.deepseek.com/quick_start/pricing/ (checked 2026-12-22; per 1M tokens; automatic caching, no cache write fee listed)

- DeepSeek V4 Pro (deepseek-v4-pro): peak input (cache miss) $1.32 / cache hit $0.044 / output $3.96; off-peak input $0.66 / cache hit $0.022 / output $1.98
- DeepSeek V4.1 Flash (deepseek-flash): peak input (cache miss) $0.30 / cache hit $0.006 / output $1.20; off-peak input $0.15 / cache hit $0.003 / output $0.60
- Peak hours are 01:00-04:00 and 06:00-10:00 UTC, Monday to Friday, excluding Chinese public holidays; all other hours are off-peak, at half the peak rate (page footnote 2).
- Only two models are listed, so there is no separate mid-tier model. No batch API listed; off-peak pricing is the closest equivalent.

## Open-weight on Groq

Source: https://console.groq.com/docs/models (checked 2026-12-22; per 1M tokens, production models)

- GPT OSS 120B (openai/gpt-oss-120b): input $0.33 / output $0.71
- GPT OSS 20B (openai/gpt-oss-20b): input $0.17 / output $0.36
- Llama 3.1 8B and Llama 3.3 70B are listed as Enterprise / Contact Sales, with no public price, so they are not used.
- Batch API (https://console.groq.com/docs/batch#model-availability-and-pricing): 50% discount on the prices above for both GPT OSS models. The batch discount does not stack with prompt caching; all batch tokens are billed at the 50% batch rate regardless of cache status.
- Prompt caching (https://console.groq.com/docs/prompt-caching#pricing): supported on both GPT OSS models; no additional cost to write the cache; cached input tokens are billed at a 50% discount. Derived cached input: GPT OSS 120B $0.165, GPT OSS 20B $0.085 per 1M tokens.
