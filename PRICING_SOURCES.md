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
