---
title: "Claude Code With a Pay As You Go API Key vs a Claude Subscription (2026): Limits, Billing and Team Use"
slug: claude-code-api-key-vs-subscription
description: "Compare Claude subscriptions with ZenMux Pay As You Go for code reviews. See how usage credits, prompt caching and per-developer budgets affect costs."
category: Product
---

If your team pays for code reviews, connect Claude Code to ZenMux’s Anthropic-compatible endpoint with a Pay As You Go API key. Each developer can use a separate key, so the organization can set individual spending limits while paying for production work from one balance. With a personal Claude subscription, reviews draw on the same allowance as your conversations on the web.

*Updated December 16, 2026.*

## TL;DR

- Run `/usage` in Claude Code to see how much of your plan you’ve used. The dollar amount under Session estimates the cost of the tokens in your current session.
- You can buy usage credits separately and enable them in Claude. Once you reach a plan limit, Anthropic charges subsequent calls at standard API rates against that prepaid balance.
- One review can involve several model calls. Add up their Cost entries in the ZenMux request logs to get the total.
- For recurring work, set a weekly limit per reviewer. If a pull request has a fixed budget, use a dedicated key for that review.

## How Claude Code Bills on a Subscription

Claude Pro, Max and Ultra include Claude Code. As long as you have enough usage left, asking Claude Code to check a fix costs nothing beyond your subscription fee. Team and Enterprise have their own billing terms.

Pro and Max have a five-hour session limit and a weekly limit. Verified Ultra accounts have a weekly limit with no five-hour cap. Max and Ultra also have a separate weekly limit for Fable.

### Shared usage across the web and the terminal

Suppose you’re adding a `last_seen_at` column to track the last time each user signed in. You discuss how to populate it with Claude on the web, then open Claude Code in the repository to check the query.

```text
Find the query that populates last_seen_at.
What value will it give an account with no sign-in history?
Show the relevant expression and the test that covers it.
```

If the query substitutes the migration time for a missing login, a report could count someone who has never signed in as active. A regression test can check that `last_seen_at` stays NULL for that account.

On Pro and Max, the web discussion counts toward your weekly limit, so you may have less usage left for the review. If the five-hour window is still open, both conversations also count toward that limit.

### Extra usage after a plan limit

The bars in `/usage` show how much of your plan you’ve used. Even if your plan covers the entire review, you may still see a dollar estimate under Session.

- With usage credits off, check the reset time in Settings > Usage. You can resume work under your plan once the allowance is available again.
- With usage credits enabled and funded, Claude switches to the prepaid balance when you reach a plan limit. The “Now using credits” message tells you when the switch takes effect.

You can cap monthly spending on usage credits and enable automatic top-ups. If you reach the monthly cap, adding funds won’t raise it. Your plan still resets on its usual schedule.

Max and Ultra also come with monthly API credits. You can use those for eligible API calls, but they don’t cover extra usage when you sign in to Claude Code with your subscription.

## How Claude Code Bills on an API Key

When you [connect Claude Code to ZenMux](/blog/claude-code-api-providers) with an organization key, each billable call draws on the organization’s prepaid balance. Your personal Claude allowance stays available for your own work.

A short instruction like “Check the fix” can start several calls. Claude Code may search the repository, read a diff and run tests before it replies. When the client sends file contents and test output back to the model, those tokens count as input.

### Cache costs across calls

The table shows how ZenMux prices Claude Sonnet 4.6 and where each charge appears in the request log. These rates match Anthropic’s standard prices as of December 16, 2026.

| Token category | USD per million tokens | ZenMux log field |
| --- | --- | --- |
| Ordinary input, including new code | $3.00 | prompt |
| Five-minute cache write | $3.75 | `input_cache_write_5_min` |
| One-hour cache write | $6.00 | `input_cache_write_1_h` |
| Cache read | $0.30 | `input_cache_read` |
| Generated output | $15.00 | Output Tokens |

Prompt caching lets Claude reuse the beginning of a request, such as a block of code that stays the same across calls. At the ordinary input rate, sending that block twice costs $6.00 per million tokens of shared input.

- With a five-minute cache, a write costs $3.75 and the first read costs $0.30. That brings the total to $4.05, a saving of $1.95 across two calls.
- With a one-hour cache, one write and one hit cost $6.30. Savings start with the second hit, when three calls cost $6.60 instead of $9.00.

New instructions and generated replies cost extra in both cases. With Data Services enabled, open Analysis > Logs in ZenMux and click Input Tokens. The breakdown shows separate counts for five-minute writes, one-hour writes and cache reads.

### The next review and the next renewal

If you’ve already paid for the month, the extra cost of finishing a review is the value of the usage credits it consumes. In ZenMux, the Cost column shows what you spent on each call. ZenMux currently waives its standard 5% fee on top-ups.

At renewal, add the subscription fee to the cost of the extra usage you consumed that month. Compare the total with what the same work would cost over the API. If you’ll keep the subscription for web conversations, budget for both the subscription and the API calls.

## Claude Code Usage Limits Compared

A review can stop because you’ve used up a plan allowance, run low on funds or sent too many requests at once. Where you check first depends on how you pay for Claude Code.

| Billing option | What can stop a review | Where to check |
| --- | --- | --- |
| ZenMux Pay As You Go | Low balance, a member spending cap or a limit on the key | Organization balance, Manage > Members and the key’s limits |
| Claude Pro or Max | Five-hour session limit or weekly limit | Plan usage, next reset and available usage credits |
| Claude Ultra | Weekly limit. Verified accounts have no five-hour session cap. | Account verification, weekly usage and available usage credits |
| Direct Claude API | Request or token rate limits, or the organization’s monthly spending cap | Rate limits and spend limits in the Claude Console |

ZenMux Pay As You Go has no default platform cap on requests per minute or concurrent requests. A key owner can set limits on requests per minute (RPM) and tokens per minute (TPM).

Spacing out calls can help with a rate limit. A reviewer who exhausts the weekly budget can resume next week if the organization has funds and no other limit applies.

When a conversation fills the context window, Claude Code can summarize earlier messages to make room for new ones. The [guide to Claude Code limits](/blog/understanding-claude-code-limits) explains how context length affects a long session and when plan allowances reset.

## Team Use: Per-Member Keys and Spend Limits

Each reviewer can switch to the ZenMux organization and create a Claude Code key under Manage > Pay As You Go. An administrator can filter costs by member to see how much the author and reviewer each spent.

### A weekly budget for each reviewer

Admins can set a Week limit in credits under Manage > Members. It covers all of a reviewer’s organization keys. Using a second key to write tests draws on the same budget.

Day, Week and Month follow the calendar. Total caps cumulative spending. Once a member reaches Total, an administrator has to raise or remove the cap to restore access.

### A fixed budget for one pull request

Create a key for the pull request. Turn on Enable Limits to set an alert and a spending cap.

- Credit Threshold (%) sets the percentage of the key’s budget that triggers an email alert.
- Credit Limit sets the spending cap. Once the key reaches it, ZenMux rejects further requests on that key.

Use the same key for follow-ups. Weekly reports split charges by date. For the full review cost, include every call from the initial review to the final check of the fix.

In Analysis > Logs, filter by key and date range. If several reviews share a key, use the request IDs recorded for each review to separate the charges. For automated reports, retrieve billing details through ZenMux’s Get generation API 3 to 5 minutes after each call finishes.

## ZenMux Builder Plan for Personal Projects

ZenMux Builder Plan is for personal development and learning only. Personal and organization accounts have separate keys, balances and usage histories. For team projects and production work, switch to your organization and use a Pay As You Go key.

## Summary

A Claude subscription covers personal reviews within the plan’s allowance. Choose ZenMux Pay As You Go when your team needs a budget for each developer or a spending cap for a single review. A dedicated key keeps the initial review and every follow-up under one cap, even when the reviewer’s weekly budget resets.

## FAQ

### Does the weekly reset restore usage credits I’ve already spent?

No. The reset restores the usage included in your plan. Anthropic sells usage credits separately and deducts each extra call from the prepaid balance.

### Does the cost estimate in /usage include my Claude subscription fee?

No. Claude Code estimates the session cost from token counts and the applicable rates. Your Claude account shows your subscription payments and purchases of usage credits.

### Can I use my remaining Claude subscription allowance on ZenMux?

No. ZenMux bills the account that issued the API key. Your remaining Claude allowance is available when you sign back in with your subscription.

### Can I cap a single review without changing the limits on my other keys?

Yes. Set a Credit Limit on a dedicated ZenMux key for that review. Your member budget still applies across all your organization keys.

### Does reading the same file twice guarantee a cache hit in Claude Code?

No. The cache entry may have expired, or earlier text in the prompt may have changed. In ZenMux, `input_cache_read` shows how many tokens the second call read from cache.

### Does ZenMux charge for a Claude Code review that finds no bugs?

Yes. Reading the changes and generating a reply both use tokens. ZenMux shows the charge for each call under Cost.
