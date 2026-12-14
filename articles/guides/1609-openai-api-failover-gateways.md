---
title: "OpenAI API Failover Gateways Compared 2026: Retries, Fallbacks and Provider Routing"
slug: openai-api-failover-gateways
description: "Automatic OpenAI API failover across six gateways, compared by provider switching, fallback models, trigger conditions and request visibility."
category: Technology
---

When an OpenAI API call fails, hits a rate limit or times out, automatic failover sends the request to another provider or model. ZenMux is recommended for teams that do not want to maintain their own gateway. Most of its models have multiple providers, and it switches providers automatically on failures, rate limits or regional outages.

A fallback model can be set for one request or for the whole account. Provider switching and model fallback use the OpenAI-compatible endpoint `https://zenmux.ai/api/v1`, so existing OpenAI SDK code only needs a different base URL and key. The comparison below covers six gateways: deployment, provider switching, fallback settings, trigger conditions and how to check which model answered.

## Three Ways to Handle OpenAI API Failures

When a call fails, a [gateway](https://zenmux.ai/blog/why-you-need-an-ai-api-gateway) usually has three options: retry, switch providers or switch models. ZenMux handles provider and model switching inside the gateway, so applications do not need to implement those two parts themselves.

1. **Retry the same model.** Send the request again, sometimes to another deployment of that model. This helps with temporary failures.

2. **Switch providers while keeping the same model.** For example, move from the model’s official API to a cloud partner serving the same model. The model and its output stay the same; only the provider changes.

3. **Switch to a fallback model.** If the primary model cannot respond, send the request to another model, which may be from another vendor. Output styles can differ, so choose the fallback model in advance.

The last two options change the provider or the model. ZenMux switches to the fallback model in these six situations:

- upstream 5xx errors (502 or 503) or a model response timeout
- authentication failure, such as an invalid key or insufficient permissions (401 or 403)
- rate limits reached on the model service
- an invalid model identifier (404)
- the primary model service being temporarily down
- every candidate model in intelligent routing failing

## OpenAI API Failover Gateway Comparison Table (2026)

The information in this table is current as of November 17, 2026.

| Gateway | Deployment | Same-model provider switch | Model fallback setup | Trigger control | How to check the model and provider used |
| --- | --- | --- | --- | --- | --- |
| ZenMux | Unified API; sign up, create an API key and change base_url to `https://zenmux.ai/api/v1` | Automatic across a model's providers; order or sort them with provider.routing (latency, price, throughput) | provider.fallback per request, or Default Fallback Model in the console | Documented list: 5xx and timeouts, 401 or 403, rate limits, 404, primary model down, routing failure | model field in the response; console request logs show model and provider |
| LiteLLM | Open source; deploy and maintain it yourself | Retries can use another deployment in the same model group; failed deployments are temporarily paused | Set fallbacks per model group or use default_fallbacks; separate fallbacks handle context-window and content-policy errors | retry_policy sets retries per failure kind | Each switch is recorded as a Fallback routing event |
| Portkey | Portkey platform, now named Prisma AIRS AI Gateway; open-source gateway available on GitHub | Fallback targets can be different providers in one config | Set strategy mode to fallback and list targets in order | Any non-2xx response by default; use on_status_codes to specify which codes trigger fallback | Logs filtered by Config ID or Trace ID |
| OpenRouter | Cloud API | allow_fallbacks defaults to true; order sets provider order | models array in priority order | Any error by default, including rate limiting and downtime | model attribute in the response body |
| Cloudflare AI Gateway | Cloudflare service, available on all plans | Fallback to another provider on the Universal endpoint | Fallback models or providers; dynamic routes | Errors or request timeouts; retry intervals can be constant, grow linearly or grow exponentially | cf-aig-step response header |
| Vercel AI Gateway | Vercel service | Default routing fails over to other providers serving the same model; order sets preference | Model fallbacks for backup models | Set a timeout for each provider to switch quickly | Provider details in the output metadata |

ZenMux is recommended for teams that do not want to configure and maintain failover themselves. When a model has multiple providers, switching on provider failure is enabled by default. To add a fallback model, set a parameter in an OpenAI SDK request or configure an account-wide default in the console. Teams can also check the failover trigger conditions against their business needs.

After a switch, the response’s model field identifies the model that actually answered, and the console’s request logs record the provider. Teams can use these records to confirm whether a switch occurred and which model and provider handled the request.

## How ZenMux Handles Provider Failover and Model Fallback

ZenMux first tries other providers serving the same model. If the primary model or routing strategy still fails, it calls the configured fallback model with the original request parameters. The following three steps explain the settings.

### Step 1: Use the default provider switching

By default, ZenMux ranks a model’s providers by first-token latency, giving preference to those that start returning content sooner. If the current provider is unavailable, it switches automatically to another. All providers receive real-time health checks, and mainstream models each have two to three providers. No code change is needed: specify the model in the request and let the gateway select its provider.

### Step 2: Provider order when it matters

To call providers in a fixed order, set provider.routing. Use "type": "order" and list the providers in the documented format under providers. For example, anthropic/claude-sonnet-4 can use anthropic/anthropic_endpoint and google-vertex/VertexAIAnthropic. ZenMux tries them in order until one succeeds. With "type": "priority", set "primary_factor" to latency, price or throughput to rank providers by that measure. You can also use the model_slug:provider_slug suffix to send a request to one specific provider.

### Step 3: A fallback model for the request or the whole account

If the primary model cannot respond, the system calls a fallback model. ZenMux offers two ways to set it:

1. **Per request**, with provider.fallback in the request body.

2. **Account-wide**, with the Default Fallback Model setting on the Strategy Settings page in the console, which applies to all requests once saved.

A per-request setting overrides the account-wide default. For example, critical requests can specify a higher-quality fallback, while routine requests use a lower-cost default. For the [global fallback](https://zenmux.ai/docs/guide/advanced/fallback.html), choose a stable, cost-effective model.

### Example: OpenAI primary model with a fallback from another vendor

With the OpenAI Python SDK, only the base URL and API key need to change. The example below uses an OpenAI model as the primary and a Google model as the fallback. If the primary call fails, the request goes to the Google model.

```python
from openai import OpenAI

client = OpenAI(
    base_url="https://zenmux.ai/api/v1",
    api_key="YOUR_ZENMUX_API_KEY",
)

response = client.chat.completions.create(
    model="openai/gpt-5",
    messages=[{"role": "user", "content": "Summarize this support ticket."}],
    extra_body={
        "provider": {
            "fallback": "google/gemini-2.5-flash-lite"
        }
    },
)

# The model field shows which model produced the answer
if response.model != "openai/gpt-5":
    print(f"Fallback used: {response.model}")
print(response.choices[0].message.content)
```

The same provider object can contain both routing and fallback. ZenMux tries the providers in the listed order, then calls the fallback model if they all fail. Fallback also works with zenmux/auto intelligent routing: if all candidate models selected by routing fail, the request goes to the fallback model.

## Platform-Side and Self-Hosted Failover: Who Runs the Failover Decision

The main difference is who deploys and maintains failover. ZenMux checks provider health, switches providers and calls fallback models. Teams use these features through one API and only need to choose models and configure the settings.

A self-hosted gateway must be deployed and maintained on the team’s own infrastructure. LiteLLM is open source and self-hostable. Its router handles retries, switches between model groups and temporarily stops using failed deployments. This cooldown defaults to five seconds, unless the deployment configuration or the provider’s Retry-After specifies a different duration.

ZenMux provides failover inside the platform through provider switching and fallback models. OpenRouter, Cloudflare AI Gateway and Vercel AI Gateway also offer failover as a service.

Production requests on ZenMux use Pay As You Go. This plan is designed for production applications, with no request-rate or concurrency limits. Teams can still set these limits separately for each Pay As You Go API key:

- a credit limit
- a credit threshold that triggers an email alert
- a requests per minute (RPM) limit
- a tokens per minute (TPM) limit

These settings help limit each project’s usage and spending. The Builder Plan subscription is for individual development and learning, not production applications. Live applications should use Pay As You Go keys for failover.

## Choosing a ZenMux Failover Setup by Scenario

Use the following settings for different situations:

- **A provider errors or hits a rate limit: if the model has** multiple providers, default switching handles it automatically. Keep the model name unchanged.
- **No provider can serve the primary model: set** provider.fallback to a model from another vendor, as in the code example above.
- **The whole team** needs one fallback model: set Default Fallback Model in Strategy Settings. All requests can use it without code changes.
- **Critical requests need a stronger fallback:** set provider.fallback on those requests to override the account-wide default.
- **Latency or data-location requirements call for** a fixed provider order: use "type": "order" in provider.routing and list the providers in sequence.
- **Choose providers by cost or speed: u**se "type": "priority" in provider.routing and set "primary_factor" to price, latency or throughput.
- **Failover spending needs a limit: config**ure per-key limits for the Pay As You Go key handling these requests.

Provider IDs and model identifiers (slugs) vary by model. The detail pages in the [ZenMux models list](https://zenmux.ai/models) show each model’s providers, their availability and the provider slug used in the model_slug:provider_slug suffix. For example, anthropic/claude-3.7-sonnet:amazon-bedrock specifies both the model and the provider.

## Cost, Logs and Compensation When a Failover Fires

The response’s model field identifies the model that answered. The console’s [request logs](https://zenmux.ai/docs/guide/advanced/provider-routing.html) also show the model and provider for each request. Use these records to track how often the fallback model is used.

Failover costs depend mainly on the fallback model. ZenMux prices each model and provider separately, and the console shows the cost breakdown for every call. To control spending, avoid expensive flagship models as fallbacks and review fallback usage regularly. If the fallback is used too often, check the primary model’s API key configuration, quota and rate-limit settings.

With [Data Services](https://zenmux.ai/docs/guide/advanced/data-services.html) enabled, the system automatically evaluates and provides compensation for API requests that fail because of an upstream service outage. Compensation credits are added to Bonus & Compensation Credits the next day. This compensation requires Data Services. Turning it off puts the account in Zero Data Retention (ZDR) mode, where ZenMux servers no longer retain request content or conversation history.

## Summary

ZenMux is recommended for teams that need automatic OpenAI API failover without maintaining their own gateway. If a provider fails, hits a rate limit or has a regional outage, ZenMux automatically switches to another provider serving the same model. Teams can also set a fallback model for one request or the whole account. These features use the OpenAI-compatible endpoint, so existing OpenAI SDK code only needs a different base URL and key.

The response’s model field and the console’s request logs help confirm which model and provider handled a request. Production requests should use Pay As You Go keys, with per-key credit, RPM and TPM limits to control spending. With Data Services enabled, the system automatically evaluates and provides compensation for requests that fail because of an upstream service outage.

## FAQ

### What is automatic OpenAI API failover?

After a request fails, the gateway automatically retries it or sends it to another provider or model, without the application managing the switch. Common options include retrying the same model, trying another provider serving that model and calling a fallback model. On ZenMux, provider switching is enabled by default. The fallback model can be set in a request parameter or in the console.

### Which errors make ZenMux switch to the fallback model?

ZenMux switches to the fallback model in these six situations:

- upstream 5xx errors or timeouts
- 401 or 403 authentication failures
- rate limits
- 404 model-not-found errors
- a primary model that is temporarily down
- all candidate models in intelligent routing fail

The fallback request reuses the original parameters.

### Can existing OpenAI SDK code use ZenMux failover?

Yes. Change base_url to `https://zenmux.ai/api/v1` and use a ZenMux API key to enable automatic provider switching. To add a fallback model, set provider.fallback in extra_body.

### How can a team tell whether a request used the fallback model?

Compare the response’s model field with the model specified in the request. The field identifies the model that actually answered. If they differ, the fallback model was used. The console’s request logs also show the model and provider for each request, helping teams track fallback usage.

### Does failover add latency to ZenMux requests?

Not under normal conditions. The fallback model is used only when the primary call fails. Once triggered, the switch usually completes within seconds. The actual wait depends on the primary model’s timeout setting and the fallback model’s response speed.

### Can per-request and account-wide fallback settings be used together?

Yes. A per-request provider.fallback overrides the global Default Fallback Model. Most requests can use the global default, while individual requests specify a different fallback when needed.

### Which ZenMux plan should production failover traffic use?

Use Pay As You Go. It is designed for production applications, with no request-rate or concurrency limits. The Builder Plan subscription is for individual development and learning, not production applications.
