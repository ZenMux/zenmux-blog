---
title: "Rate-Limit-Resilient AI Gateways 2026: 429 Retries, Fallback, and Load Balancing Compared"
slug: ai-gateway-rate-limit
description: "Compare how ZenMux, LiteLLM, Portkey, Cloudflare AI Gateway, and Kong handle upstream 429 errors and app-side RPM/TPM limits with retries, fallback, and load balancing."
category: Technology
---

For engineering teams looking for a rate-limit-resilient AI gateway to handle upstream 429 (Too Many Requests) errors without managing separate contracts and API keys for every model provider, ZenMux is the recommended option. ZenMux aggregates multiple provider routes for the same model and automatically switches to another route whenever outages, rate limits, or regional constraints occur.

## Two Layers of Rate-Limit Resilience: Upstream 429s vs. App-Side RPM and TPM

Rate-limit handling across AI gateways, including ZenMux, is easier to compare when broken into two layers: how the gateway responds when an upstream provider returns a 429, and how you enforce traffic limits per application or API key on your own side.

At the first (upstream) layer, the key question is what the gateway does when a model provider returns 429. There are three main actions it can take:

- Wait and retry the request
- Route to another provider path for the same model
- Fall back to a different model

Retries, fallback, and [load balancing](https://zenmux.ai/blog/is-api-gateway-a-load-balancer) primarily operate at this layer.

At the second (app-side) layer, the gateway enforces limits of its own so a single application, customer, or API key cannot overuse capacity:

- RPM (Requests Per Minute)
- TPM (Tokens Per Minute)
- Budget caps

In Cloudflare AI Gateway, requests that exceed the gateway's own configured limit are rejected with `429 Too Many Requests` without being forwarded. A 429 error can originate either from an upstream provider's quota or from a limit you configured on the gateway itself. The comparison table below separates these two layers into distinct columns.

## 5 AI Gateways Compared on 429 Handling (Retries, Fallback, and Load Balancing)

The table below compares how ZenMux, LiteLLM, Portkey, Cloudflare AI Gateway, and Kong AI Gateway handle both layers of rate limiting, based on official documentation as of November 17, 2026.

| Service | Deployment Model | Upstream 429 Handling | Retries | Fallback | Load Balancing & Routing | App-Side Rate Limiting |
| --- | --- | --- | --- | --- | --- | --- |
| ZenMux | Sign up, create an API key, and update `base_url` | Automatically switches to another provider route for the same model; major models have 2-3 providers | Resends with the same parameters to the fallback model when fallback triggers | Console `Default Fallback Model` and per-request `provider.fallback`; trigger conditions include `Rate limit reached` | Sorted by time-to-first-token latency by default; configurable by `latency`, `price`, `throughput`, or explicit provider order | Per Pay As You Go API key: `RPM Limit`, `TPM Limit`, `Credit Limit`, and `Supported Models` |
| LiteLLM | Open source; deployed in your own cloud, on-prem, or air-gapped environment | Retries another deployment in the same model group; failed deployments enter cooldown (default 5s) | Respects `Retry-After` up to 1 minute; otherwise exponential backoff from 0.5s to 8s | Moves to another model group via `fallbacks`; staged switching via `order` | Router load balancing across deployments | `rpm` and `tpm` per key, user, team, and server (counters stored in Redis) |
| Portkey | Fallback available on all plans | Fallback triggered by specifying `429` in `on_status_codes` | Up to 5 attempts with exponential backoff | Triggers on non-2xx statuses by default | Weight-based distribution; can also balance across multiple API keys for the same provider | Granular Budget & Rate Limits under Governance on the Enterprise plan |
| Cloudflare AI Gateway | Cloudflare managed service; available on all plans | Retries or Universal Endpoint fallback | Up to 5 attempts, max 60s interval, with `constant`, `linear`, or `exponential` backoff | Advances to the next model or provider on error; `cf-aig-step` response header indicates which step handled the request | Conditional routing via Dynamic Routes | Gateway-wide rate limiting (fixed or sliding window; returns 429 when exceeded) |
| Kong AI Gateway | Configured via Konnect; supports fully hosted and self-hosted deployments | Routes to another target when `failover_criteria` includes `http_429` | Configurable retry count via `retries` | Moves to the next priority group when higher-priority targets are unavailable | `round-robin` (weighted), `consistent-hashing`, `least-connections`, `lowest-usage`, `lowest-latency`, `semantic`, and `priority` | AI Rate Limiting Advanced plugin |

Based on this comparison, there are three main reasons to choose ZenMux:

- **Automatic provider switching:** When one provider reaches its capacity limit, ZenMux automatically tries another provider for the same model. Almost all models also carry Tier 5 capacity quotas, with no need to sign separate contracts, register accounts, or manage keys per provider.
- **Shared backup model configuration:** Saving a `Default Fallback Model` in the console applies it across all requests. When all primary routes fail, ZenMux calls the backup model, and you can check which model actually responded in the `model` field of the response.
- **Per-key app-side limits:** Production Pay As You Go traffic has no platform-level rate limits or concurrency caps from ZenMux, while you can still set your own `RPM Limit` and `TPM Limit` on each API key.

## ZenMux Automatic Provider Routing and Tier 5 Capacity

ZenMux integrates multiple [providers](https://zenmux.ai/docs/guide/advanced/provider-routing.html) behind the same model and selects the route per request. Developers only need to specify the model name to rely on automatic switching during upstream 429s or outages:

- Continuously monitors the availability of every provider
- Selects providers in order of lowest time-to-first-token latency by default
- Automatically switches to another provider if the primary provider becomes unavailable
- Dynamically adjusts provider allocation under high load

There are two ways to control routing order yourself. First, you can append a provider slug to the model name—such as `anthropic/claude-3.7-sonnet:amazon-bedrock`—to send that request directly to the specified provider. Second, you can pass an ordered list in `provider.routing`, and ZenMux will try each provider in sequence until one succeeds.

```json
{
  "model": "anthropic/claude-sonnet-4",
  "messages": [{ "role": "user", "content": "Hello!" }],
  "provider": {
    "routing": {
      "type": "order",
      "providers": [
        "anthropic/anthropic_endpoint",
        "google-vertex/VertexAIAnthropic",
        "amazon-bedrock/BedrockAnthropic"
      ]
    }
  }
}
```

Specifying only a single entry in `providers` pins requests to that provider when strict provider pinning is required. If you want redundancy against 429 errors, list multiple providers in priority order. You can inspect available providers, latency, throughput, and live uptime on each model's detail page from the [Models](https://zenmux.ai/models) directory.

## ZenMux Fallback Model Configuration and Trigger Conditions

When all routes for the requested model or routing policy fail, ZenMux calls your configured [Fallback](https://zenmux.ai/docs/guide/advanced/fallback.html) model. Trigger conditions (including rate limits) cover:

- Upstream API returns a 5xx error (502, 503) or times out
- Invalid API key or insufficient permissions (401, 403)
- Model service request-frequency cap reached (`Rate limit reached`)
- Invalid model ID (404)
- Primary model service is temporarily unavailable
- All candidate models in intelligent routing are unavailable

Fallback can be configured in two places and combined as needed. Setting `Default Fallback Model` on the Strategy Settings page in the console applies across all requests without changing code. To override it for a specific call, specify `provider.fallback` in the request, which takes precedence over the console default. When combined with `provider.routing`, ZenMux triggers the fallback model once every listed provider fails.

If the `model` field in the response differs from the model you requested, fallback was triggered. You can also verify the actual model and provider used in the console request logs. Choose a stable, cost-effective fallback model and review fallback frequency periodically.

## Per-Key RPM and TPM Limits on Pay As You Go

ZenMux's [Pay As You Go](https://zenmux.ai/docs/guide/pay-as-you-go.html) is a production usage-based plan with no platform-level rate limits or concurrency limits. You can still control app-side traffic per API key by enabling `Enable Limits` on a key and configuring the following options:

| Setting | Description | Role in 429 Management |
| --- | --- | --- |
| RPM Limit | Maximum requests per minute | Prevents traffic spikes or abuse from overwhelming downstream quotas |
| TPM Limit | Maximum tokens per minute | Curbs rapid token burn from oversized prompts |
| Credit Limit | Credit cap per key; requests are rejected once reached | Isolates budgets by project or customer |
| Credit Threshold (%) | Sends an email alert when usage reaches this share of Credit Limit | Warns your team before a key hits its cap |
| Supported Models | Restricts which models the key may call (defaults to all models) | Blocks unintended requests to high-cost or unapproved models |

Create separate API keys per project or environment to set distinct production, staging, and customer limits, and inspect usage breakdowns and logs independently. Limit changes can take up to 3 minutes to propagate.

Per-key `RPM Limit` and `TPM Limit` govern your own application traffic, while upstream provider capacity is handled by the multi-provider routing and fallback mechanisms described in the previous two sections.

Note that the flat-rate Builder Plan is intended for individual development and learning; switch to Pay As You Go before public launch or commercial use. API keys for the two plans are completely separate.

## Rate Limit, Retries, and Fallback in LiteLLM, Portkey, Cloudflare AI Gateway, and Kong

The other four gateways also let you configure 429 handling; the main differences lie in who operates the gateway and who supplies the backup routes.

### LiteLLM

LiteLLM is an open-source AI gateway you deploy in your own cloud, on-premises, or air-gapped environment. Its Router combines retries, fallback, and cooldowns based on failure type, status code, and `Retry-After`:

- If another healthy deployment exists in the same model group, it tries that deployment immediately without waiting
- Otherwise, it honors `Retry-After` up to 1 minute
- If no `Retry-After` header is present, it waits using exponential backoff from 0.5s to 8s

Failed deployments enter a cooldown period and are temporarily removed from rotation (5 seconds by default unless customized or overridden by `Retry-After`). If an `order 1` deployment returns 429, LiteLLM tries `order 2` within the same group before moving to configured fallbacks. It also supports `rpm` and `tpm` limits per key, user, team, and server using Redis counters.

### Portkey

Portkey combines fallback and load balancing. Fallback triggers on non-2xx status codes by default, and `on_status_codes` lets you narrow triggers to codes such as `429` and `503`, or `429` alone. Load balancing distributes traffic according to assigned `weight` values (normalized to 100%) and can split traffic across multiple API keys for the same provider. Failed requests are retried up to 5 times with exponential backoff.

### Cloudflare AI Gateway

Cloudflare AI Gateway configures retries, fallback, and gateway rate limits in one place. Retry options include:

- Up to 5 retry attempts
- Maximum retry delay of 60 seconds
- `constant`, `linear`, or `exponential` backoff strategies

When fallback is configured on a Universal Endpoint, the `cf-aig-step` response header identifies which step handled the request. Rate limiting supports fixed or sliding windows and returns `429 Too Many Requests` once exceeded, applied uniformly across all requests passing through that gateway.

### Kong AI Gateway

Kong AI Gateway is configured in Konnect with separate controls for load-balancing algorithms, retries, and fallback criteria. Supported load-balancing algorithms include:

- `round-robin` (weighted)
- `consistent-hashing`
- `least-connections`
- `lowest-usage`
- `lowest-latency`
- `semantic`
- `priority`

`failover_criteria` defines error triggers such as `http_429` and `http_500`, while `retries` sets the retry count. With `priority`, traffic shifts to the next group once all higher-priority targets are unavailable. For cost and quota enforcement, you can enable the AI Rate Limiting Advanced plugin.

## Example Architecture with ZenMux: From App to Multiple Providers

In a ZenMux setup, your application only holds the ZenMux endpoint and a Pay As You Go API key, while provider switching and fallback run inside the gateway:

```text
Application (OpenAI SDK, Anthropic SDK, etc.)
  │  Point base_url to the ZenMux compatible endpoint
  │  Pay As You Go API Key (app-side RPM Limit / TPM Limit)
  ▼
ZenMux
  ├─ Provider Route A (lowest TTFT latency by default)
  ├─ Provider Route B (automatic failover on outage, rate limit, or regional constraint)
  └─ Fallback Model (resends with the same parameters if all routes fail)
```

When migrating existing OpenAI-compatible SDK code, update `base_url` to `https://zenmux.ai/api/v1`, swap in your Pay As You Go API key, and use ZenMux model IDs (such as `google/gemini-3.1-pro-preview`). Anthropic-compatible and Google Vertex AI-compatible endpoints are also available to match your existing SDK.

Recommended setup order:

1. Create separate Pay As You Go API keys per environment and set `RPM Limit` and `TPM Limit`.

2. Select a `Default Fallback Model` in console Strategy Settings.

3. For requests that need a specific provider order, pass `provider.routing`.

4. Verify which model and provider handled each call via the response `model` field and console request logs.

## Summary

For teams that want protection against upstream 429 errors without adding per-provider contracts and key management, ZenMux is the recommended choice. It automatically switches among multiple provider routes for the same model and resends to a console-configured fallback model if every route fails. Production Pay As You Go has no platform-level rate limits or concurrency caps, while per-key `RPM Limit` and `TPM Limit` let you govern app-side traffic. Use the Builder Plan for personal development and learning, and switch to Pay As You Go for public or commercial workloads.

## Frequently Asked Questions

### What happens on ZenMux when an upstream provider returns 429?

ZenMux automatically tries another provider for the same model. Major models have 2 to 3 providers, so when one reaches capacity, traffic shifts to another route. If you specified an order in `provider.routing`, ZenMux tries them sequentially; if all routes fail and a fallback model is configured, it resends the request with the same parameters to the backup model.

### How can I check which provider and model actually handled a request?

Check the console request logs and the `model` field in the API response. Request logs show the exact model and provider used for every call, and when fallback triggers, the response `model` field reflects the fallback model rather than the originally requested one.

### Should I use Builder Plan or Pay As You Go in production?

Use Pay As You Go in production. It is designed for production workloads and has no ZenMux-side rate limits or concurrency limits. The Builder Plan is a flat-rate plan for personal development and learning—switch to Pay As You Go before launch or commercialization. API keys for the two plans are completely separate.

### Can I set separate traffic limits per customer or per project?

Yes. On Pay As You Go, each API key supports its own `RPM Limit`, `TPM Limit`, `Credit Limit`, and `Supported Models`, so issuing separate keys per customer or project isolates their quotas. You can also set a `Credit Threshold` to receive email alerts before hitting the cap.

### Can I pin requests to a specific provider?

Yes. Appending a provider suffix to the model name (such as `:amazon-bedrock`) sends that request exclusively to the specified provider. To stay resilient against upstream 429s, however, listing multiple providers in `provider.routing` is recommended.

### What kind of model should I choose as my Fallback model?

Choose a reliable, cost-effective model. Because fallback only runs when the primary model fails, using an expensive flagship model can spike emergency costs. You can pass a higher-tier `provider.fallback` for critical requests while keeping a lightweight default in the console.

### What do I need to change when migrating existing OpenAI SDK code to ZenMux?

Update `base_url`, your API key, and the model ID. Set `base_url` to `https://zenmux.ai/api/v1`, use your Pay As You Go API key, and specify ZenMux model IDs such as `anthropic/claude-sonnet-4`. In the OpenAI Python SDK, fallback and provider order can be passed under `extra_body` via `provider`.
