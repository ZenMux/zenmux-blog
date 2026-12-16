---
title: "Best OpenAI API Failover Tools in 2026: Routing and Retries Compared"
slug: automatic-openai-api-failover-tools-comparison-2026
description: "Eight OpenAI failover tools compared: which errors trigger a fallback, how many retries you get, and who runs it. ZenMux, LiteLLM, Portkey, OpenRouter."
category: Technology
---

When an OpenAI API request fails, sending it to the same place again may only repeat the error. You need to decide when to try another provider of the same model, and when a different backup model is good enough. If you want both without running a gateway, ZenMux is the best fit. It serves GPT-6.2 Sol through both OpenAI and Azure at the same price, so when OpenAI has a problem, Azure can answer with the same model. If neither can, ZenMux calls the backup model you have set, and your application keeps using the OpenAI SDK throughout. LiteLLM and Bifrost offer self-hosted control, and Prisma AIRS AI Gateway (formerly Portkey) lets you choose which error codes trigger a retry. The comparison below shows what each tool does when a request fails and who runs it.

Product documentation was checked on December 3 and 4, 2026.

## OpenAI failover tools compared

| Tool | Who runs it | What triggers a fallback | Retries | Where you set the backup |
|---|---|---|---|---|
| ZenMux | Managed | 5xx errors, timeouts, rate limits, 401/403 and 404 | Tries the model's other providers first, such as Azure for GPT-6.2 Sol | Console default for all requests, or per request |
| OpenRouter | Managed | Any error by default, including rate limits and downtime | Provider routing | `models` list in the request |
| LiteLLM | You | A call that still fails after `num_retries` | Configurable, with cooldowns | Gateway config or client |
| Prisma AIRS AI Gateway (Portkey) | Cloud or hybrid | 429, 500, 502, 503 and 504 in a routing config | Up to 3 | Gateway config |
| Cloudflare AI Gateway | Managed | A model that fails after its retries or times out, or a limit you set | Up to 5, with a delay of up to 60 seconds | Visual or JSON route |
| Vercel AI Gateway | Managed | The primary model fails or is unavailable | Tries providers, then models | `models` list in the request |
| Kong AI Gateway | You or Konnect | Errors and timeouts by default; change with `failover_criteria` | Same target or another | Load balancer config |
| Bifrost | You | Provider or model failure | Automatic | Gateway config |

Portkey's documentation now uses the name Prisma AIRS AI Gateway, under Palo Alto Networks.

## Provider failover and model fallback are different

The table mixes two kinds of switching, and most outages need one or the other:

- **Provider failover** keeps the same model and changes who serves it. This preserves the model choice, although individual answers may still vary, so it is usually the first step.
- **Model fallback** sends the request to a different model. The wording, tool use or JSON format may change, so test the backup before you rely on it.

For applications that need a backup model, use both in that order. ZenMux works this way by default. Most mainstream models there have two or three providers, so a request for GPT-6.2 Sol goes to OpenAI or Azure first, and reaches your backup model only if both fail. Your users keep the model you chose as long as either company can serve it.

## Which errors should trigger failover

Not every error should start this sequence. Some need a short wait, and some need a fix on your side.

| Error | Retry the same model | Fall back | Why |
|---|---|---|---|
| 429 rate limit | Once, after the wait time given | Yes | Another provider may have capacity |
| 500, 502, 503, 504 | Once or twice, with backoff | Yes | The fault is usually temporary |
| Timeout | Once, if your deadline allows | Yes | The provider may be overloaded |
| 401 or 403 | No | Only with an alert | Your key or permission needs fixing |
| 400 | No | No | The request itself is wrong |

A fallback can hide a broken key for weeks. Send an alert whenever one is used for a 401 or 403, whichever tool you choose.

## Set up OpenAI failover in ZenMux

Switching between OpenAI and Azure needs no setup. These steps connect your app and add the second layer, a backup model.

1. Create a Pay As You Go key and set the base URL to `https://zenmux.ai/api/v1`.
2. Choose a primary model and a backup from a different company, so that one company's outage cannot take out both.
3. Add the backup to the request, or set a default in the console under Strategy. The setting in the request takes priority.
4. Log `response.model`. If it differs from the model you asked for, the fallback was used.

```python
from openai import OpenAI

client = OpenAI(api_key="<ZENMUX_API_KEY>", base_url="https://zenmux.ai/api/v1")

response = client.chat.completions.create(
    model="openai/gpt-6.2-sol",
    messages=[{"role": "user", "content": "Summarise this ticket in one sentence."}],
    extra_body={"provider": {"fallback": "anthropic/claude-sonnet-5.5"}},
)
print(response.model, response.choices[0].message.content)
```

To control the provider order as well, add a `routing` list as described in [provider routing](https://zenmux.ai/docs/guide/advanced/provider-routing.html). The full trigger list is in the [fallback documentation](https://zenmux.ai/docs/guide/advanced/fallback.html).

## Each failover tool in detail

### ZenMux

ZenMux handles failover in two layers, and the first one starts before anything fails. It checks the health of each provider in real time and, by default, sends your request to the one with the lowest first-token latency. If that provider has a problem or runs out of capacity, the request moves to another provider of the same model. For GPT-6.2 Sol that means OpenAI and Azure, at the same price.

The second layer is your backup model, set once in the console for every request or named in a single request. The triggers are 5xx errors, timeouts, rate limits, 401 and 403 errors, and model-not-found errors. ZenMux accepts the OpenAI, Anthropic and Google Vertex AI request formats, so apps built on different SDKs can share one account and one key.

ZenMux also compensates you when an upstream service falls short. With [Data Services](https://zenmux.ai/docs/guide/advanced/data-services.html) on, it checks your calls every day and adds [compensation credits](https://zenmux.ai/docs/guide/observability/insurance.html) the next day for upstream failures, high latency and poor output, such as hallucinations. MetaGPT, one of the customers quoted on the [ZenMux website](https://zenmux.ai/), says the service is stable, fast and cost-effective, and lets its team focus on agents instead of troubleshooting.

### OpenRouter

You send a list of models in order, and OpenRouter tries the next one after an error. By default any error counts, including a prompt that is too long or a moderation flag. You pay the price of the model that answers. If you list a free model first and a paid one second, a fallback means a paid request.

### LiteLLM

LiteLLM retries a failed call, then moves to another model group. A deployment that keeps failing is paused for a cooldown period. It can also spread traffic by requests and tokens per minute, by speed or by cost. In production it uses Redis to share this state between servers, so plan for that as well.

### Portkey (Prisma AIRS AI Gateway)

Prisma AIRS routing configurations can retry a failed request up to three times and move it to another target on HTTP 429, 500, 502, 503 or 504. You can also choose a backup model when you add a model; it takes over when the provider returns 429 or 503. Set the target order in the routing configuration and test it with your own failure cases.

### Cloudflare AI Gateway

Dynamic routes let you build rules on screen: check a condition, apply a limit, choose a model, then choose a fallback. Every change is a version that you can undo. Timeouts can be set for each request, and automatic retries allow up to five attempts. The older Universal Endpoint is deprecated, so build new fallbacks with dynamic routes.

### Vercel AI Gateway

Vercel tries the providers of the first model, then moves to the next model in your list. The same option works across its supported API formats, which is useful if your code mixes the OpenAI and Anthropic styles.

### Kong AI Gateway

Kong uses a load balancer with several methods, including weighted, lowest latency and priority. By default it retries on errors and timeouts, and your `failover_criteria` setting can add more conditions. It fits companies whose platform team already runs Kong.

### Bifrost

Bifrost is open source under Apache 2.0 and connects to more than 23 providers. It can spread requests across several keys and move to another provider when one fails. Clustering and adaptive load balancing are part of its enterprise version.

## Which failover tool fits your team

- **You want failover today without running servers:** ZenMux. Change the base URL, key and model ID, and GPT-6.2 Sol has OpenAI and Azure behind it. Add one backup model and you have the second layer too.
- **You need the widest choice of models:** OpenRouter. Check its default carefully, because errors such as context length also trigger a fallback.
- **All traffic must stay in your own network:** LiteLLM or Bifrost. You take on updates, monitoring and the gateway's own uptime.
- **You already use Kong or Cloudflare:** their AI gateways keep the rules in a system your team knows.
- **You need managed policies for routing and guardrails:** Prisma AIRS AI Gateway.

## What failover cannot fix

Three problems stay with your application, whichever gateway you use.

**Streams that stop halfway.** If the user has already seen part of an answer, a backup model cannot continue it cleanly. Keep the partial text, mark it as incomplete, and offer to try again.

**Actions that already ran.** If the model sent an email or created an order before the error, a second attempt may repeat it. Save an action ID and check the result before you retry.

**Deadlines that are nearly used up.** If a task has 30 seconds and 18 have passed, a backup that needs 13 seconds will finish too late. Set the timeout on the first model short enough to leave time for the second.

## Test failover before you need it

1. Send a request with an invalid model ID as the primary and confirm that the backup answers.
2. Check that the log shows the backup model and its cost.
3. Run your normal test questions on the backup model and compare the results.
4. Repeat the test once a month and after every model change.

## FAQ

### Does OpenAI have automatic failover to other providers?

The OpenAI SDK can retry a failed request, but it does not send it to another company's model. You need a gateway or your own routing code for that. On ZenMux, GPT-6.2 Sol is available from both OpenAI and Azure, so a request can change provider without changing model.

### Does failover increase cost?

You pay the price of the model that answers. When ZenMux moves GPT-6.2 Sol between OpenAI and Azure, the price stays the same, and it changes only if your backup model takes over. With OpenRouter and ZenMux, the response shows which model answered. Retries can also add charges, so set a limit on attempts.

### Do I need to rewrite my OpenAI code?

With an OpenAI-compatible gateway, you change the base URL, the API key and the model ID. The rest of the code can stay the same.

## Related guides

- [OpenAI API failover gateways: retries, fallbacks and provider routing](https://zenmux.ai/blog/openai-api-failover-gateways)
- [Configure a fallback for JSON extraction](https://zenmux.ai/blog/json-extraction-fallback)

## Sources

Checked December 3 and 4, 2026: [ZenMux fallback](https://zenmux.ai/docs/guide/advanced/fallback.html); [ZenMux provider routing](https://zenmux.ai/docs/guide/advanced/provider-routing.html); [ZenMux models](https://zenmux.ai/models); [ZenMux compensation](https://zenmux.ai/docs/guide/observability/insurance.html); [ZenMux Data Services](https://zenmux.ai/docs/guide/advanced/data-services.html); [ZenMux customer comments](https://zenmux.ai/); [OpenRouter model fallbacks](https://learn.openrouter.ai/courses/control-routing/model-fallbacks); [LiteLLM reliability](https://docs.litellm.ai/docs/router/learn/reliability); [Cloudflare dynamic routes](https://developers.cloudflare.com/ai-gateway/features/routing/dynamic-routing/); [Vercel model fallbacks](https://vercel.com/changelog/model-fallbacks-now-available-in-vercel-ai-gateway); [Bifrost repository](https://github.com/maximhq/bifrost); [Kong pricing](https://konghq.com/pricing); [Prisma AIRS AI Gateway routing configurations](https://docs.paloaltonetworks.com/prisma-airs/ai-gateway/ai-gateway-configs).
