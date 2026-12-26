# Retrospective

## 1. The hardest bug

My first attempt to save a report failed with a 503 error. The message was vague, so it did not tell me whether the problem was my code, the environment variables or the database.

At first I had also pasted the wrong Supabase key, so configuration was a reasonable suspect. The step that worked was logging the real database error instead of relying on the generic response. It showed that the service role had no permissions on the tables. Running a GRANT statement in Supabase fixed it, and reports then saved correctly.

What made this hard was that the error shown to the user and the real cause were far apart. A friendly message is right for visitors, but the server log needs the underlying error, or I am only guessing. Next time I will log the real error from the start and check database permissions whenever I create new tables.

During the same day I also exposed a Gemini API key in a screenshot. I replaced the key and stopped showing `.env.local`. It was not the bug I was chasing, but it taught me to treat screenshots as public.

## 2. A decision I reversed

My first quality rules allowed cheap small models too widely. The first results showed a 99% saving, which looked impressive but was not believable for a user who needs good chat answers.

That result changed my mind. A cost tool is only useful if an engineer trusts its recommendations, and an inflated number would damage that trust. I tightened the rule so that small models are only allowed for classification and summarisation, while "good enough" chat stays on the top quality tier.

The trade-off is that the headline savings are smaller and less exciting to share. I accepted that because a smaller figure the user can act on is better than a large one they would reject after testing. I added an engine test for this rule so that a later change cannot silently undo it.

My later customer conversation supported the direction: the person said that time spent correcting weak output can cancel out a lower price. The tool still does not measure that correction cost, so users should test a recommended model on their own prompts before switching.

## 3. How the intake prompt evolved

The input was similar to the brief's example: "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets."

The first test went wrong on the nightly job in two ways. It picked a different model for that line, and it read "200k tickets" as 200k per night, which would inflate the monthly volume about thirty times and make the savings badly wrong.

I changed the prompt so that a named model class carries across to every line without its own model, and so that converted volumes are marked as inferred. The prompt states how to convert nightly, daily and weekly counts, and treats a long system prompt as about 2,000 input tokens.

Prompt rules alone are not a guarantee, which is why the extracted values are shown for review before any cost is calculated, with guesses marked. The reply is also validated against a schema, and invalid output sends the user to the manual form. Schema validation cannot catch a plausible but wrong number, so the review step matters. One thing I would tidy is that the conversion rule appears twice in the prompt.

## 4. How I used AI tools

I used Claude. It helped with code, debugging, planning the steps and drafting the written documents, including the go-to-market plan, unit economics and this retrospective, which I reviewed and edited. It was mostly right.

I did not treat its output as proof that something worked. I ran the tests, checked the pages and reviewed what was committed. Cost calculations and recommendations are deterministic code, so no model decides the numbers a user sees.

The customer conversation was with a real person, and the quotes are his own words, not generated ones.

The lesson for me is that AI speeds up the work, but I remain responsible for it. I need to be able to explain every decision in this repository, including the parts that were drafted with help. Where a document rests on assumptions, such as the unit economics, I have tried to label them as assumptions rather than results.

## 5. Self-rating

- **Discipline: 10/10.** I committed work on six different days, from 21 to 26 December, and kept a build log alongside it instead of leaving everything to the last day.
- **Code quality: 8/10.** The code is typed, LLM output is validated against a schema, and 31 tests cover the cost engine, validation and limits, though there is still room to simplify.
- **Design sense: 7/10.** The flow from description to report works and inferred values are labelled, but the visual design of the results page could be stronger for sharing.
- **Problem-solving: 7/10.** I traced a vague save error to missing database permissions, but I have not tested many unusual workload descriptions.
- **Product thinking: 8/10.** I built around the user's need to trust the savings figure, but I completed only one of the three customer conversations the brief asked for.
