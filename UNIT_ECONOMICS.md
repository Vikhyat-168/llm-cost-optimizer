# Unit economics

No customers or revenue exist yet. Every input here is an assumption to test.

## What a converted customer is worth

| Assumption                             | Value                               |
| -------------------------------------- | ----------------------------------- |
| Customer's API spend at list price     | $5,000 per month                    |
| Price paid after the 20% discount      | $4,000 per month ($48,000 per year) |
| Meterline gross margin on that revenue | 15%                                 |
| Average customer lifetime              | 18 months                           |

Gross profit per customer = $4,000 × 15% × 18 = **$10,800**.

## Acquisition cost by channel

There is no paid budget, so the cost is time, valued at $25 per hour. User targets are from GTM.md.

A booked call costs about $120 in sales time (3 hours at $40). With 2% of reports booking a call and 20% of calls converting, cost per paying customer = (cost per user ÷ 0.004) + $600.

| Channel                        | Hours  | Cost       | Users   | Cost per user | Cost per paying customer |
| ------------------------------ | ------ | ---------- | ------- | ------------- | ------------------------ |
| Show HN                        | 8      | $200       | 40      | $5            | $1,850                   |
| Reddit                         | 8      | $200       | 25      | $8            | $2,600                   |
| Indie Hackers and Product Hunt | 10     | $250       | 20      | $12.50        | $3,725                   |
| Answering threads              | 6      | $150       | 10      | $15           | $4,350                   |
| Direct messages                | 12     | $300       | 15      | $20           | $5,600                   |
| **Total**                      | **44** | **$1,100** | **110** | **$10**       | **$3,100**               |

Hosting and LLM costs are left out. They should be small at this volume, but I have not measured them.

## Conversion needed to be profitable

At a $10 cost per user and 20% of calls converting:

- **Break-even:** about 0.5% of reports must book a call.
- **Healthy (gross profit at least 3 times acquisition cost):** about 1.7% must book a call.

My base case of 2% clears this, but not by much.

## What must be true for $1M ARR in 18 months

- $1,000,000 ÷ $48,000 = about **21 active customers**.
- Allowing for some churn, assume 26 must be signed.
- At 20% call-to-customer, that is 130 calls.
- At 2% report-to-call, that is **6,500 reports**, or about 360 per month.
- At $10 per user and $120 per call, acquisition costs about $80,600.

This requires:

1. Report volume grows well past the launch target of 110 users in the first month, mainly through shared links and Meterline's own sales outreach.
2. Enough visitors spend around $5,000 a month. Small users do not count toward this. The one person I spoke to spends about $23 a month.
3. Cost per user stays near $10 as volume grows. It may well rise.
4. Customers trust that cheaper models will not cost them more in corrections.

At $1M ARR and 15% margin, gross profit is only $150,000 a year, so margin is the assumption I would check first.
