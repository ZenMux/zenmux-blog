---
title: "DeepSeek API Pricing for Enterprise: Rates, Rate Limits and Rebates"
slug: "deepseek-api-pricing-enterprise"
description: "DeepSeek API pricing per DeepSeek's docs: token rates, peak/off-peak, caching, concurrency limits, billing, plus how to model spend and rebates."
category: Models
---

DeepSeek API pricing is per token. The rate depends on the model, whether the input hits the context cache, and whether the request lands in peak or off-peak hours. DeepSeek's documentation lists one public price list with no volume tiers, limits concurrency per account rather than per key, and bills from a prepaid balance. This guide walks through those rules, shows how to turn them into a monthly estimate, and explains where a gateway such as ZenMux fits.

DeepSeek figures in this guide come from DeepSeek's own documentation: the pricing page, the rate limit page, the error codes page and the official FAQ. Rates can change, and those pages are the current source.

## What does DeepSeek API pricing look like?

DeepSeek's pricing page currently lists two chat models: `deepseek-flash` (DeepSeek-V4.1-Flash) and `deepseek-v4-pro`. Both support a 1M-token context window and up to 384K output tokens. Prices are per 1M tokens, shown as off-peak / peak.

| Price per 1M tokens | deepseek-flash | deepseek-v4-pro |
|---|---|---|
| Input, cache hit | $0.003 / $0.006 | $0.022 / $0.044 |
| Input, cache miss | $0.15 / $0.30 | $0.66 / $1.32 |
| Output | $0.60 / $1.20 | $1.98 / $3.96 |
| Concurrency limit (per account) | 2,500 | 500 |

*Source: [DeepSeek Models & Pricing](https://api-docs.deepseek.com/quick_start/pricing/). Format is off-peak / peak.*

Two details from the same page matter for budgeting:

- **Peak hours** are 01:00–04:00 and 06:00–10:00 UTC, Monday through Friday, excluding Chinese public holidays. Every other hour is off-peak, including weekends and Chinese public holidays. Off-peak rates are half the peak rates, and the table shows that applies to cache-hit input, cache-miss input and output alike.
- **Legacy model names.** The page says `deepseek-v4-flash` is still accepted but is served by DeepSeek-V4.1-Flash and billed at the Flash price. Use `deepseek-flash` in new code.

The same page notes that prices may change and recommends topping up according to actual usage. For a per-model walkthrough of Flash, see [DeepSeek V4 Flash API pricing](/blog/deepseek-v4-flash-api-pricing), and for choosing between the two models, [DeepSeek V4 Pro vs Flash](/blog/deepseek-v4-pro-vs-flash).

## How does context caching change the effective price?

DeepSeek enables context caching on disk by default for all users. No code change is needed. When a later request shares a prefix with an earlier one, the overlapping part is billed at the cache-hit rate. In the table above, that is roughly 2% to 3% of the cache-miss price for both models.

The caching page adds rules that affect how much you actually save:

- A hit needs the prefix to be persisted first, and a request must fully match a stored prefix unit. Building a cache takes seconds.
- Caching is best-effort, with no guaranteed hit rate. Unused entries are cleared, usually within hours to days.
- Each response reports `prompt_cache_hit_tokens` and `prompt_cache_miss_tokens` in `usage`, so you can measure your real hit rate.
- If you pass `user_id`, DeepSeek isolates the KV cache per `user_id`. Prompts shared across many end users will not share a cache if each carries its own ID.

In practice: put stable content (system prompt, tool definitions, shared documents) first and variable content last. Long fixed system prompts, RAG prompts that reuse the same context, and multi-turn agents benefit most. Short, highly variable prompts benefit little.

## What are DeepSeek's rate limits?

DeepSeek's [rate limit page](https://api-docs.deepseek.com/quick_start/rate_limit/) documents a **concurrency limit**: 2,500 for `deepseek-flash` and 500 for `deepseek-v4-pro`. Three points from that page differ from how many teams assume limits work:

- The limit is calculated **per account**, regardless of which API key sends the request. Splitting traffic across keys does not add capacity.
- A request counts as one concurrent connection from the moment it is sent until the response is complete, so long generations hold a slot for longer.
- Above the limit, you receive HTTP 429. The page does not publish separate requests-per-minute or tokens-per-minute figures.

You can ask for more. The page says you can submit a capacity expansion request, that DeepSeek matches concurrency to your actual business needs, and that there is no additional cost. Accounts with increased quotas also get a per-`user_id` limit in addition to the account total.

For error handling, DeepSeek's error codes page says to pace requests on 429, and to retry after a brief wait on 500 and 503. It also lists 402 (insufficient balance), which matters on a prepaid account. While a request waits for inference, the connection stays open with keep-alive lines, and the server closes it if inference has not started after 10 minutes.

## Does DeepSeek offer volume discounts, invoices or enterprise terms?

On the DeepSeek pages cited here, DeepSeek publishes a single price list. Its [official FAQ](https://static.deepseek.com/faq/index.html?lang=en) says there is a unified pricing standard and no tiered plans, and that higher rate limits come through the capacity request above. DeepSeek's public documentation does not list volume rebates, committed-use discounts or reserved capacity.

On billing, the same FAQ and pricing page describe this model:

- **Prepaid balance.** You top up, and usage is deducted from your topped-up balance or any granted balance, with granted balance used first. The FAQ says top-up balances do not expire and unused balances can be refunded.
- **Payment methods.** The FAQ lists PayPal, bank card, Alipay and WeChat Pay for online top-up, and mentions corporate bank transfer. Prices on the pricing page are shown in dollars.
- **Invoices and statements.** You can request invoices from the Billing page, and the FAQ describes exportable top-up and usage statements, including stamped versions.
- **Usage by key.** The Usage page can filter by API key and export a CSV with per-key detail.
- **Contracts.** The FAQ says the API is provided on a self-service, standardized basis. For needs such as vendor onboarding, you can submit a cooperation agreement ticket. It describes the agreement as a standard framework that cannot be modified.

The DeepSeek pages cited here do not mention a data processing agreement, postpaid terms or purchase-order billing. Terms of that kind would need to be agreed with DeepSeek directly.

## How do you estimate monthly DeepSeek spend?

Monthly spend is the sum of three terms:

`(P × H × r_hit) + (P × (1 − H) × r_miss) + (Q × r_out)`

where P is monthly input tokens, H is your cache hit rate, Q is monthly output tokens, and the r values are the rates above. Then adjust for off-peak routing (a share of volume billed at half price) and retries (extra billable tokens from resubmitted requests).

Here is a worked example with **hypothetical inputs**: `deepseek-flash`, 2,000M input tokens and 300M output tokens a month, all at peak rates ($0.006 hit, $0.30 miss, $1.20 output).

| Scenario | Input cost | Output cost | Total |
|---|---|---|---|
| 30% cache hit rate | $423.60 | $360.00 | $783.60 |
| 70% cache hit rate | $188.40 | $360.00 | $548.40 |
| 70% hit rate, 40% of volume run off-peak | n/a | n/a | $438.72 |
| Same, plus 3% retry overhead | n/a | n/a | $451.88 |

Three conclusions follow from the arithmetic, whatever your own numbers are:

- **Cache hit rate moves the input line the most.** In this example, going from 30% to 70% cuts input cost by more than half.
- **At high hit rates, output dominates.** Output was 66% of the 70%-hit bill, so output length and thinking-mode settings become the next lever.
- **Off-peak scheduling only helps work that can wait.** Batch summarization, evaluation runs and overnight pipelines can move to the off-peak window. Latency-sensitive calls stay where users are.

Measure H from the `usage` fields and retries from your own logs rather than assuming a fixed percentage.

## Where does a gateway like ZenMux fit?

Calling DeepSeek directly is a sensible choice when DeepSeek is your only model provider and one account's concurrency and billing terms fit your needs. A gateway starts to matter when DeepSeek is one of several models, when you want a fallback if one provider is saturated, or when finance wants one bill and per-team controls.

ZenMux is a managed gateway: one account, one API key and one wallet for models from DeepSeek, OpenAI, Anthropic, Google and others. It is not a self-hosted product, so teams that must keep all model traffic inside their own infrastructure need a different approach. For what ZenMux offers around DeepSeek:

- **Provider choice.** The [DeepSeek V4.1 Flash model page](/deepseek/deepseek-v4.1-flash) lists each provider that serves the model, with input, output and cache-read rates, context length and latency. Pricing varies by model and provider, so read the page for the model you plan to call. By default, [Provider Routing](/docs/about/provider-routing.html) prefers the model's original developer and fails over to other providers by first-token latency if it is unavailable. You can also set your own provider order.
- **Fallback Model.** A per-request `provider.fallback` setting, or a Default Fallback Model in Strategy Settings, redirects a request to another model on failures, quota limits or provider unavailability.
- **Limits you control.** [Pay As You Go](/docs/guide/pay-as-you-go.html) is a prepaid, per-token plan with no platform rate limit and no concurrency limit. You can set per-key credit, RPM, TPM and model allow-list limits yourself. Model providers still have their own capacity, which is why routing and fallback exist.
- **Team controls.** Organizations give a team its own balance, keys and logs, with Admin and Member roles, member credit limits and usage by member.
- **Visibility.** Request Logs show tokens, cost, latency and finish reason per request, and Cost analytics roll that up.
- **Prompt cache.** ZenMux's Prompt Cache documentation lists DeepSeek among the models with automatic implicit caching, so stable-prefix prompt design carries over.
- **Insurance Compensation.** ZenMux credits compensation for poor output quality or high latency when Data Services is on. It is a reliability mechanism, not a guarantee that outputs are correct.

### How do ZenMux Enterprise rebates work?

[ZenMux Enterprise](/enterprise) is a rewards program on top of Pay As You Go. It has two parts. **Model rebates** earn Credits on participating models based on qualifying spend, at rates that differ by model, provider and organization; your rates appear in the Enterprise Dashboard. **Monthly spend rewards** apply a percentage to qualifying monthly spend once it reaches the starting threshold of $5,000, with higher tiers above that and a custom plan for high volume.

Benefits start after your application is approved and the program is activated. Rewards are calculated per calendar month and credited as ZenMux Credits on the 10th of the following month. Free usage, BYOK, subscription usage, usage paid with free or reward credits, and refunded transactions do not qualify. Enterprise customers are generally expected to keep at least $2,000 in monthly Pay As You Go spend. Whether rebates apply to the DeepSeek models you use depends on what is currently participating.

For teams comparing options, the related guide [DeepSeek API and other models under one key](/blog/deepseek-api-other-models-one-key) covers how aggregators differ.

## Frequently asked questions

### How much does the DeepSeek API cost?

DeepSeek charges per token. Per DeepSeek's pricing page, `deepseek-flash` costs $0.15 per 1M cache-miss input tokens and $0.60 per 1M output tokens off-peak, and $0.30 and $1.20 at peak. `deepseek-v4-pro` costs $0.66 and $1.98 off-peak, and $1.32 and $3.96 at peak. Cache-hit input is far cheaper. Rates can change, and the pricing page is the current source.

### Is the DeepSeek API free?

DeepSeek's pricing page lists per-token rates and does not describe a standing free tier. Usage is deducted from a topped-up balance or a granted balance, with the granted balance used first.

### Does the DeepSeek API have a rate limit?

DeepSeek documents a concurrency limit rather than requests-per-minute or tokens-per-minute figures: 2,500 for `deepseek-flash` and 500 for `deepseek-v4-pro`, counted per account regardless of API key. Above the limit you receive HTTP 429. DeepSeek says you can submit a capacity expansion request at no extra cost.

### Does the DeepSeek API charge differently at different times of day?

Yes. DeepSeek's pricing page splits every token price into peak and off-peak. Peak is 01:00–04:00 and 06:00–10:00 UTC on weekdays, excluding Chinese public holidays. Everything else is off-peak at half the peak rate. Because the windows are in UTC, the share of your traffic that lands off-peak depends on your time zone.

### Can DeepSeek invoice us monthly?

DeepSeek's FAQ describes a prepaid top-up balance with invoice requests from the Billing page, not postpaid monthly billing. The DeepSeek pages cited here do not mention purchase-order terms or net payment terms.

### Do ZenMux Enterprise rebates apply to DeepSeek models?

Model rebates depend on which models and providers are participating and on your organization's rate, which the Enterprise Dashboard shows. Rebates are credited as ZenMux Credits after your application is approved and the program is active. Only eligible, billed Pay As You Go usage counts.
