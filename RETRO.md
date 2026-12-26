# Retrospective

## 1. The hardest bug

No bug took very long, but the one I found most useful was on the shared report page. It told visitors to "book a call below" and "sign up below", although the shared page has no form. I noticed it when I opened a saved report's public link after my conversation with Shailesh.

The cause was that the results view was written with the main page in mind and then reused for shared reports. On the main page the text was correct, because the lead form sits underneath. On a shared page the same words pointed to nothing.

The fix was to show different text on shared pages: they now say "Run your own report", while the main page keeps the form and its original wording. This matters because shared links are the growth loop. A stranger arriving from a link needs a clear next step, and a broken instruction would reduce trust in the numbers above it.

What I learned is that passing tests did not catch this. The calculations were correct, but the page was wrong for that visitor. I should open every page as a new user would, not only as the person who built it.

## 2. A decision I changed

I did not reverse any major product decision. The closest thing was how rate limits and the daily LLM cap are stored. The limiter first kept counts in server memory. On day 5 I moved the counts into Supabase.

The reason is that a serverless deployment can run several instances, and each has its own memory. A limit held in memory therefore applies per instance and resets when an instance restarts, so the daily cap was not a reliable total. That matters because the brief requires that visitors cannot run up unbounded cost on my key.

I kept the memory limiter as a fallback for when the database is unreachable. The trade-off is that during a database outage the cap is weaker, but the tool keeps working instead of refusing every request. I added tests for the fallback and to check that the raw IP address is never stored in the key. If the LLM calls became expensive, I would reconsider and switch the AI helper off during an outage, since the manual form works without it.

## 3. How the intake prompt evolved

The input that exposed a problem was similar to the example in the brief: "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets."

It describes two workloads but names a model class only once. The early version did not carry that class across to the nightly tagging job. I added a rule: if a model family or class is named anywhere, use the closest model for every line that does not name its own, and mark it as inferred.

In the same fix I also kept "good enough" chat on the top quality tier, which is a rule in the deterministic code rather than the prompt.

The prompt also spells out how to convert nightly, daily and weekly counts into monthly ones, and treats a long system prompt as about 2,000 input tokens. These are assumptions, so inferred values are marked and shown for review before any cost is calculated. The reply is validated against a schema, and invalid output sends the user to the manual form. One thing I would tidy is that the conversion rule currently appears twice in the prompt.

## 4. How I used AI tools

I used Claude. It helped with code, debugging, planning the steps and drafting the written documents, including the go-to-market plan, unit economics and this retrospective, which I reviewed and edited. It was mostly right.

I did not treat its output as proof that something worked. I ran the tests, checked the pages and reviewed what was committed. Cost calculations and recommendations are deterministic code, so no model decides the numbers a user sees.

The customer conversation was with a real person, and the quotes are his own words, not generated ones.

The lesson for me is that AI speeds up the work, but I remain responsible for it. I need to be able to explain every decision in this repository, including the parts that were drafted with help. Where a document rests on assumptions, such as the unit economics, I have tried to label them as assumptions rather than results.

## 5. Self-rating

- **Discipline: 10/10.** I committed work on six different days, from 21 to 26 December, and kept a build log alongside it instead of leaving everything to the last day.
- **Code quality: 8/10.** The code is typed, LLM output is validated against a schema, and 31 tests cover the cost engine, validation and limits, though there is still room to simplify.
- **Design sense: 7/10.** The flow from description to report works and inferred values are labelled, but the visual design of the results page could be stronger for sharing.
- **Problem-solving: 7/10.** I resolved the errors that came up, including the shared-page wording, but I have not yet tested the tool against many unusual workload descriptions.
- **Product thinking: 8/10.** I built around the user's need to trust the savings figure, but I completed only one of the three customer conversations the brief asked for.
