---
title: "AI Gateway Rate Limits in 2026: 429 Retries, Routing and Failover"
slug: ai-gateway-429-rate-limit-routing-comparison-2026
description: "What ZenMux, LiteLLM, Portkey, OpenRouter, Cloudflare, Kong, Vercel and Bifrost do after a 429, with a worked RPM and TPM example."
category: Technology
---

When you get an HTTP 429, adding more retries rarely solves the problem. The limit may be on your own key, in the gateway or at the model provider, and each one needs a different fix. If you use several models and do not want to run a gateway, ZenMux takes care of most of this for you. Pay As You Go has no platform cap on requests per minute (RPM) or concurrency, and most mainstream models there have two or three providers. When one is rate limited, the request goes to another provider of the same model, and then to the backup model you have set. The sections below compare eight gateways and show when to wait, reroute or queue requests.

Product documentation was checked on December 3 and 4, 2026.

## How AI gateways handle HTTP 429 rate limits

| Gateway | What happens on a 429 | Spreads load across | Limits you can set yourself | Who runs it |
|---|---|---|---|---|
| ZenMux | Switches to another provider of the same model, then your backup model | Two or three providers for most mainstream models, by health and first-token latency | Credits, RPM, tokens per minute (TPM) and allowed models per key; no platform RPM or concurrency cap | Managed |
| LiteLLM | Retries, then falls back; pauses the failing deployment | Your own keys and regions, by RPM and TPM | Per key, team and deployment | You |
| Prisma AIRS AI Gateway (Portkey) | Retries up to 3 times; routing fallback covers 429 and selected 5xx errors | Targets in your config | Workspace RPM and daily request limits | Cloud or hybrid |
| OpenRouter | Tries another provider or your fallback model | Hosts of the same model | Budgets per key | Managed |
| Cloudflare AI Gateway | Up to 5 retries if you turn them on; routes can move to a fallback | Percent split between models | Requests or budget per key and period | Managed |
| Kong AI Gateway | Retries the same or another target when 429 is in `failover_criteria` | Several algorithms, including lowest latency | Token and request limits | You or Konnect |
| Vercel AI Gateway | Tries the next provider or model | Providers for each model | Budgets per team, project, key or member | Managed |
| Bifrost | Automatic fallback | Several keys and providers | Budgets and limits per virtual key | You |

## Three different limits can cause a 429

All of these gateways can retry or switch, but the right fix depends on whose limit you hit. Find that out before you change anything.

1. **The model provider's limit.** OpenAI, Anthropic and Google limit requests and tokens by account. A gateway helps here by using another provider or key. On ZenMux, for example, Claude Sonnet 5.5 comes from both Anthropic and Google Vertex at the same price, so a request that is limited at one can go to the other.
2. **The gateway's own limit.** Some gateways cap requests by plan, and free tiers or free models often have lower limits. ZenMux Pay As You Go has no platform cap on RPM or concurrency, so this is one cause you can rule out.
3. **The limit you set.** If you gave a key 100 requests per minute, the gateway is doing what you asked when it rejects number 101.

If you use ZenMux, its [error reference](https://zenmux.ai/docs/guide/advanced/error-codes.html) separates these cases by error code.

## Retry, failover or queue: which one to use

Once you know the source, look at how long the limit will last and who is waiting for the answer.

| Situation | Best response |
|---|---|
| A short burst, and the wait time is a few seconds | Retry once after the time in `Retry-After` |
| The provider is limited for minutes | Fail over to another provider of the same model |
| Every provider of the model is limited | Use a backup model |
| A large batch job that nobody is waiting for | Put it in a queue and send it slowly |
| A long report is holding up short requests | Give short and long work separate queues |
| You are over your limit every day | Ask for a higher quota or split the traffic |

Retrying faster does not help with a 429. It uses up the next minute's allowance and delays other users.

## Work out how many requests you need

The last case above, being over your limit every day, is a capacity problem. A short calculation shows it before your users do.

Take a support assistant that receives 1,200 questions in its busiest hour. Each question uses 2,500 tokens, including the answer.

- Average: 1,200 ÷ 60 = **20 requests per minute**
- Busy minutes at three times the average: **60 requests per minute**
- Tokens in a busy minute: 60 × 2,500 = **150,000 tokens per minute**

Compare both numbers with your provider's limits. Many teams check only requests and run out of tokens first. If your token limit is 100,000 per minute, this assistant will hit a 429 at about 40 requests per minute.

To find your own ceiling, divide the token limit by the tokens in one request and compare the result with the request limit. The lower number is your real limit. Plan for 80% of it, so a few long requests do not push you over.

## Set up rate limit protection in ZenMux

Provider switching is on by default, so most of the setup is deciding your own limits and your backup.

1. Create a Pay As You Go key for each application.
2. Turn on **Enable Limits** and set RPM and TPM a little above your busy-minute numbers. This stops one faulty script from using everything.
3. Choose a backup model in the console, or add it to the request.
4. Make one part of your system responsible for retries, and turn off retries elsewhere.
5. Watch how often the backup model answers. If it is often, pick a main model with more providers behind it, or send some of the work to a second model.

```python
from openai import OpenAI

client = OpenAI(api_key="<ZENMUX_API_KEY>", base_url="https://zenmux.ai/api/v1", max_retries=1)
response = client.chat.completions.create(
    model="anthropic/claude-sonnet-5.5",
    messages=[{"role": "user", "content": "Answer this support question: how do I reset my password?"}],
    extra_body={"provider": {"fallback": "deepseek/deepseek-v4.1-flash"}},
)
print(response.model)  # shows which model answered
```

In this example, a 429 from Anthropic sends the request to Google Vertex with the same model. DeepSeek V4.1 Flash answers only if neither can. Rate limits are one of the conditions that start a ZenMux [fallback](https://zenmux.ai/docs/guide/advanced/fallback.html), together with 5xx errors and timeouts.

## Each gateway in detail

### ZenMux

ZenMux deals with rate limits mainly by having somewhere else to send the request. Most mainstream models have two or three providers: Claude Sonnet 5.5 has Anthropic and Google Vertex, and DeepSeek V4.1 Flash had four on December 4, 2026. ZenMux checks their health in real time and, by default, starts with the one that has the lowest first-token latency. When a provider reaches its limit, the request goes to another one, and then to your backup model.

Because ZenMux holds the provider accounts, you do not need to apply for quota with each company. You set the limits that matter to you: credits, RPM, TPM and allowed models for every key, so a test script cannot use up what your production app needs. Clacky AI, a customer quoted on the [ZenMux website](https://zenmux.ai/), says its multi-model, multi-turn calls run stably and efficiently. [Pay As You Go](https://zenmux.ai/docs/guide/pay-as-you-go.html) starts at $5.

### LiteLLM

LiteLLM can read the RPM and TPM limits you write for each deployment, send traffic to the one with the most room, and skip any that are full. It also pauses a failing deployment for a cooldown period. This works best when you own several keys, regions or clouds. In production it needs Redis so that all servers share the same counts.

### Portkey

Prisma AIRS routing configurations retry failed requests up to three times. They support fallback on HTTP 429, 500, 502, 503 and 504; you can also choose a backup model when you add a model, and it takes over when the provider returns 429 or 503. Configure the target order and test the behavior before using it for production traffic.

### OpenRouter

OpenRouter sends a limited request to another host of the same model, or to the next model in your list. Extra accounts or keys do not raise its limits, because it manages capacity across the whole platform. Free models have lower daily limits.

### Cloudflare AI Gateway

Cloudflare's free rate limiting protects you from your own users. For example, you can allow 100 requests in 60 seconds. Dynamic routes add limits by user or plan and send extra traffic to a cheaper model. For 429 errors from a provider, automatic retries allow up to five attempts with a delay of up to 60 seconds.

### Kong AI Gateway

Kong can balance requests by weight, latency, usage or priority, and retry on another target. Its token-based rate limits fit companies that share one gateway between many teams.

### Vercel AI Gateway

Vercel moves to the next provider, then to the next model in your list. Accounts on the free tier have lower limits for each model. Buying credits raises them.

### Bifrost

Bifrost spreads requests across several keys and providers, and sets limits for each virtual key. It is fast and open source, and your team runs it.

## Which gateway to choose

- **No servers, no platform RPM cap, and several providers per model:** ZenMux. Claude, GPT and DeepSeek traffic can all move to another provider on one key.
- **You already have quota with several clouds or regions:** LiteLLM, which can use all of it.
- **You want policy-based retries and fallbacks:** Prisma AIRS AI Gateway.
- **You want to limit your own users for free:** Cloudflare AI Gateway.
- **You run Kong for other APIs:** Kong AI Gateway.

## FAQ

### Does an AI gateway remove rate limits?

It can reduce the 429 errors users see by routing requests to another available provider, key or model. How far that goes depends on how many providers stand behind your model and the limits you set. On ZenMux, most mainstream models have two or three, and Pay As You Go adds no RPM or concurrency cap of its own.

### Why do I get 429 errors when my request count is low?

You have probably reached the token limit. A few long documents can use more tokens than hundreds of short questions.

### How long should I wait after a 429?

Use the time in the `Retry-After` header when there is one. Otherwise, wait a little longer after each failed try, and stop after two or three.

## Related guides

- [AI gateways for rate limits: 429 retries, fallback and load balancing](https://zenmux.ai/blog/ai-gateway-rate-limit)
- [Manage RPM, TPM and allowed models for each key](https://zenmux.ai/blog/api-key-rate-limits)

## Sources

Checked December 3 and 4, 2026: [ZenMux fallback](https://zenmux.ai/docs/guide/advanced/fallback.html); [ZenMux provider routing](https://zenmux.ai/docs/guide/advanced/provider-routing.html); [ZenMux models](https://zenmux.ai/models); [ZenMux DeepSeek V4.1 Flash](https://zenmux.ai/deepseek/deepseek-v4.1-flash); [ZenMux customer comments](https://zenmux.ai/); [ZenMux Pay As You Go](https://zenmux.ai/docs/guide/pay-as-you-go.html); [LiteLLM rate limits](https://docs.litellm.ai/docs/proxy/rate_limits); [Cloudflare dynamic routes](https://developers.cloudflare.com/ai-gateway/features/routing/dynamic-routing/); [OpenRouter model fallbacks](https://learn.openrouter.ai/courses/control-routing/model-fallbacks); [Bifrost repository](https://github.com/maximhq/bifrost); [Vercel AI Gateway](https://vercel.com/ai-gateway); [Prisma AIRS AI Gateway routing configurations](https://docs.paloaltonetworks.com/prisma-airs/ai-gateway/ai-gateway-configs).
