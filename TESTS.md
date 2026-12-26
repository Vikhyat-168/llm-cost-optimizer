# Tests

31 tests in 9 files, using Vitest.

```bash
npm ci
npm test                              # run all tests
npx vitest run --reporter=verbose     # show each test name
npx vitest run src/lib/engine.test.ts # run one file
```

No API key is needed to run them.

| File (in `src/lib/`) | Tests | What it covers                                                                                                        |
| -------------------- | ----- | --------------------------------------------------------------------------------------------------------------------- |
| `engine.test.ts`     | 9     | Cost engine: current monthly cost, quality tier rules, no invented savings, batch share, routing, totals across lines |
| `cost.test.ts`       | 1     | Prices are applied per million tokens                                                                                 |
| `intake.test.ts`     | 6     | LLM output validation: valid and fenced JSON, non-JSON, made-up model id, empty list, model ids in the prompt         |
| `schema.test.ts`     | 4     | Workload schema: valid input, unknown model id, out-of-range values, empty or wrong shape                             |
| `lead.test.ts`       | 4     | Lead form: email normalising, bad email, bad report id, over-long fields                                              |
| `limits.test.ts`     | 2     | Per-IP rate limit window and daily cap reset                                                                          |
| `limitsDb.test.ts`   | 2     | Memory fallback when the database is down, raw IP never stored in the key                                             |
| `report.test.ts`     | 2     | Private fields stripped from public reports, URL-safe unique ids                                                      |
| `email.test.ts`      | 1     | Report email has a subject and the report link                                                                        |

**No double-counting:** in `engine.test.ts`, the test "does not double-count" checks that caching is priced on the recommended model and that the lever savings add up to the total.
