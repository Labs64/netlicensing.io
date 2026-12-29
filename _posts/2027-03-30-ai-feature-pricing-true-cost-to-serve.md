---
layout: post
title: "AI Feature Pricing: Your Costs Don't Stop at Tokens"
description: "Tokens can be the smallest part of what an AI feature costs you. Work out a price floor with retries, review and support, using a short Python script."
author:
  name: NetLicensing
  url: https://netlicensing.io
image:
  url: /img/blog/netlicensing-ai-cost-to-serve-hero.png
  alt: "Iceberg of AI feature costs: tokens above the water, human review, support, retries and tools below"
tags:
  - AI Pricing
  - Cost to Serve
  - SaaS Pricing
  - Pay-per-Use
  - Software Monetization
  - NetLicensing
sitemap:
  images:
    - /img/blog/netlicensing-ai-cost-to-serve-hero.png
    - /img/blog/netlicensing-ai-cost-to-serve.png
---

Your new AI feature drafts contract summaries. Each one costs four cents in tokens, you charge a comfortable multiple, and the spreadsheet looks great.

Then the feature goes live. Some drafts fail and run again. A colleague checks one in ten before it goes out. Two customers call every week to ask why a clause is missing. None of that is in the spreadsheet, and all of it is on your payroll.

This post works through one example, line by line, until the price covers what the feature really costs. All numbers are **assumptions chosen for the arithmetic**, so replace them with yours.

## Key takeaways

- Count five costs: the first attempt, retries, tools, human review and support.
- In our example the first attempt is 9% of the cost, and human review is 71%.
- A flat price can lose money on your keenest customers. Work out where that starts.
- Charge for finished tasks. Customers shouldn't have to pay for your retries.

## The five costs

Take one customer who runs 1,000 tasks a month.

| Cost | Assumption | Per month |
| --- | --- | --- |
| First attempt | $0.04 per task | $40 |
| Retries and failures | 1.6 attempts per task on average | $24 |
| Tools | $0.01 per attempt for search and storage | $16 |
| Human review | 10% of tasks, 3 minutes each, $60 an hour | $300 |
| Support | 45 minutes a month, $60 an hour | $45 |
| **Total** | | **$425** |

![Bar chart of the monthly cost for 1,000 tasks: first attempt 40 dollars, retries 24, tools 16, human review 300 and support 45]({{ "/img/blog/netlicensing-ai-cost-to-serve.png" | relative_url }})

Suppose you want a gross margin of 70%. Looking only at the first attempt, the lowest price you could accept is about $133. With all five costs it is about $1,417.

Sell at $133 and this customer costs you $292 more than they pay, every month. They may also be your happiest customer.

> The people who love the feature most are the ones who find the hole in its price.

## Run it with your numbers

The script needs only Python 3. Save it as `floor.py` and edit the first block:

```python
"""Price floor for one AI feature, per customer and month. Replace every number with yours."""
runs = 1000             # tasks the customer starts
tokens_per_run = 0.04   # model cost of one attempt, in dollars
attempts = 1.6          # average attempts per task, counting retries and failed runs
tools_per_run = 0.01    # search, storage and other calls per attempt
review_share = 0.10     # share of tasks a person on your side checks
review_minutes = 3
support_minutes = 45    # support time for this feature
hourly_cost = 60        # loaded cost of an hour of staff time
margin = 0.70           # target gross margin

model = runs * tokens_per_run
retries = runs * tokens_per_run * (attempts - 1)
tools = runs * attempts * tools_per_run
review = runs * review_share * review_minutes / 60 * hourly_cost
support = support_minutes / 60 * hourly_cost
total = model + retries + tools + review + support

for name, cost in [("Model, first attempt", model), ("Retries and failures", retries),
                   ("Tools", tools), ("Human review", review), ("Support", support)]:
    print(f"{name:22}{cost:8.2f}  {cost / total:4.0%}")
print(f"{'Cost to serve':22}{total:8.2f}")
print(f"{'Floor, tokens only':22}{model / (1 - margin):8.2f}")
print(f"{'Floor, full cost':22}{total / (1 - margin):8.2f}")
print(f"{'Full floor per task':22}{total / (1 - margin) / runs:8.2f}")
```

With the numbers above, `python3 floor.py` prints:

```text
Model, first attempt     40.00    9%
Retries and failures     24.00    6%
Tools                    16.00    4%
Human review            300.00   71%
Support                  45.00   11%
Cost to serve           425.00
Floor, tokens only      133.33
Floor, full cost       1416.67
Full floor per task       1.42
```

If you don't know a value, measure it for two weeks. Attempts per task and review minutes are the two that people most often guess too low.

## Review is the number to watch

Change only the share of tasks that a person checks, and the floor moves a long way:

| Tasks reviewed | Cost per month | Lowest price at 70% margin |
| --- | --- | --- |
| None | $125 | $417 |
| 5% | $275 | $917 |
| 10% | $425 | $1,417 |
| 25% | $875 | $2,917 |

With these assumptions, a cheaper model that needs more checking is a bad deal. Saving half a cent on tokens is worth $5 a month here before retries. One extra percentage point of review costs $30.

It also shows where engineering time pays off. Better tests, clearer inputs and a preview the customer approves themselves can all do more for your margin than a token discount.

## Find the customer who breaks the flat price

Now sell the feature for a flat $1,000 a month and look at three customers:

| Tasks per month | Your cost | Gross margin |
| --- | --- | --- |
| 300 | $159 | 84% |
| 1,000 | $425 | 58% |
| 3,000 | $1,185 | -19% |

Each extra task costs $0.38 in this example, so the margin drops below 70% at about 670 tasks, and you lose money after about 2,500.

You don't have to give up the flat price. You need a limit inside it. Including 650 tasks and charging for the rest keeps the simple offer and protects you from the third row.

How to split a price between seats, usage and a base fee is a topic of its own. We compared the options in [seat, usage and token pricing for AI products]({{ "/blog/2027/02/23/seat-usage-token-pricing-ai-products/" | relative_url }}).

## Charge for tasks, not attempts

Customers understand "one summary". They don't understand 1.6 attempts, and they shouldn't have to. If your feature needs three tries, that is your cost and your motivation to improve it.

So count one unit per finished task and let the price cover the average number of attempts. Then decide two things and write them into your terms:

- What counts as finished? A delivered summary, or an accepted one?
- What happens to a failed task? Not charging for it is easy to explain.

## Put the limit into your licensing

With NetLicensing you have two ways to set that limit:

- **[Quota](https://netlicensing.io/wiki/quota)** returns a fixed limit, for example 650 tasks a month. Your application counts the usage and resets it. It is available from the Basic plan.
- **[Pay-per-Use](https://netlicensing.io/wiki/pay-per-use)** keeps a balance of credits and counts it down. It is available from the Premium plan.

For AI tasks, reserve before you work. A validation with `reserveQuantity` takes the credit first and refuses if there aren't enough, so you don't pay for a task the customer can't. Reserve one credit per task, and leave the retries out of it.

A [warning level](https://netlicensing.io/wiki/warning-level) can tell you when a balance runs low. That is the moment to offer more credits, before the customer hits the limit in the middle of something.

## Questions people ask

### What is cost to serve?

Everything it costs you to deliver a feature to one customer over a period: infrastructure, retries, third-party calls, and the time your people spend on it.

### Should development cost be part of the floor?

No. The floor covers what grows with use. Development is an investment that the margin above the floor has to earn back.

### What if model prices fall?

The first two rows get cheaper. Review and support don't. In our example, free tokens would lower the cost from $425 to $361.

### How often should I recalculate?

Every quarter, and whenever you change the model, the review process or the price. Keep the old results so that you can see the trend.

## Start with one customer

Take your busiest customer, count last month's tasks, attempts and review minutes, and put them into the script. If the floor is above the price, you know what the next pricing meeting is about. The [pricing page]({{ "/pricing/" | relative_url }}) shows which NetLicensing plan includes the model you need.

*Happy Licensing!*
