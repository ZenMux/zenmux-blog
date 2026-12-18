---
title: "LLM Rate Limits and Failover: How Teams Avoid 429s and Provider Outages"
slug: "llm-rate-limits-failover"
description: "Learn what HTTP 429 errors mean, how to retry with backoff and jitter, and when to fail over to another provider or fallback model without breaking outputs."
category: Tutorials
---

## Key Takeaways

- HTTP 429 can signal a request, token, capacity, or spending limit. Read the error details before deciding whether another attempt can help.
- Short bursts can exceed an enforced limit even when average throughput looks safe. Smooth traffic and measure the quota dimensions your provider actually applies.
- OpenAI and Anthropic document different rate-limit headers. Gemini uses its own quota and error details; a shared client must not assume every provider exposes the same signals.
- Bounded exponential backoff with jitter, retry budgets, and request pacing reduce retry storms. Tune these controls to your application deadline rather than using one universal setting.
- Persistent throttling or an outage may call for deferring work, reducing load, increasing authorized capacity, or using a tested fallback—not more retries against the same failure.
- Circuit breakers make routing decisions explicit. Cooldowns and limited recovery probes reduce repeated calls to unhealthy services without guaranteeing that a backup will succeed.
- Additional API keys do not create independent capacity when they share a project or organization quota. Separate credentials for access control and attribution, not to evade limits.

## Why LLM APIs Return 429 Errors

LLM APIs commonly use HTTP 429 when a request exceeds an applicable limit. [OpenAI](https://developers.openai.com/api/docs/guides/rate-limits) also distinguishes rate-limit responses from spending-limit failures; the status code alone is not enough to diagnose the cause. Our [error-code reference](/docs/guide/advanced/error-codes.html) distinguishes the categories returned by ZenMux.

Common quota dimensions and scopes include:

- RPM — requests per minute, sometimes enforced over shorter intervals rather than one fixed 60-second window
- Token throughput — total, input, or output tokens per minute, depending on the provider; accounting can treat cached input and reserved output differently
- Concurrency — simultaneous in-flight requests, where the service defines such a limit
- Quota scope — organization, project, model, deployment, region, or daily limits, as defined by the selected service

A request can exceed one applicable limit while remaining below others. [Anthropic](https://platform.claude.com/docs/en/api/rate-limits), for example, documents separate RPM, input-token, and output-token limits. [Gemini](https://aistudio.google.com/docs/rate-limits) documents RPM, input TPM, and requests per day, with model-specific exceptions.

Anthropic documents a token-bucket algorithm: capacity replenishes continuously up to a maximum, rather than resetting in one step at a fixed minute boundary. Other APIs can use different enforcement mechanisms.

In a token-bucket model, requests consume available capacity and replenishment restores it over time. A burst can use the available balance quickly; later requests may need to wait even if the longer-run average is modest.

Bursts, large prompts, reserved output, shared project traffic, and abrupt usage increases can all contribute to throttling.

Measure both sustained demand and short-interval peaks. A concurrency cap limits simultaneous work, while request and token pacing control how quickly new work starts.

Model quotas can be separate or shared across a model family. Use the service account’s current limits and the response details rather than assuming each model name has an independent bucket.

## Reading Rate-Limit Headers Across Providers

Response headers can reveal remaining capacity and reset timing where the provider exposes them. They support better scheduling, but cannot guarantee that a concurrent client will avoid every 429.

The table summarizes documented signals for direct provider APIs. Endpoint versions and gateways can expose a different set of headers, so parse fields only when present.

| Signal | OpenAI | Anthropic | Google Gemini |
|---|---|---|---|
| Requests remaining | x-ratelimit-remaining-requests | anthropic-ratelimit-requests-remaining | *Use quota/error details* |
| Tokens remaining | x-ratelimit-remaining-tokens | anthropic-ratelimit-tokens-remaining | *Use quota/error details* |
| Request reset signal | x-ratelimit-reset-requests | anthropic-ratelimit-requests-reset | *Use quota/error details* |
| Retry delay (on 429) | Retry-After, when present | retry-after | Use retry guidance when provided |

OpenAI’s x-ratelimit-reset-\* fields describe time until reset, such as 1s or 6m0s. Anthropic’s anthropic-ratelimit-\*-reset values are RFC 3339 timestamps. For Gemini, inspect the structured error details and current quota view; do not rely on an equivalent set of remaining-quota headers or assume Retry-After is always supplied.

Normalize provider-specific signals into a duration, while keeping request and token limits separate. [Retry-After](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Retry-After) is an HTTP header, not a response-body field; its standard syntax allows either delay seconds or an HTTP date. Apply the relevant wait instruction together with your retry budget and overall deadline. A reset signal is not a guarantee of capacity when that time arrives.

Match each signal to its documented scope. An organization-wide or shared-family limit can affect several models, and a project-level limit can affect multiple keys. Do not infer isolation from the model name alone.

## Client-Side Mitigation: Backoff, Retry Budgets, and Concurrency Caps

Retry only errors classified as transient and safe to repeat. Temporary throttling, selected server errors, and transport failures may qualify; invalid requests, authentication failures, and exhausted spending limits usually need a different action. Account for retries already performed by the SDK or gateway.

Exponential backoff with jitter spaces retry attempts without synchronizing every client. One illustrative full-jitter schedule is:

- wait = random(0, min(cap, base × 2^`retry_index`))
- Example configuration, not a universal default: base = 1 second, cap = 30 seconds, `retry_index` starts at 0, and at most 3 retries after the initial attempt
- If Retry-After or a documented retry delay is supplied, do not retry before that delay; stop or defer if it exceeds the remaining end-to-end deadline

Without jitter, clients that fail together can retry together and create another burst. Randomized waits reduce synchronization, but they do not create more upstream quota.

A retry budget limits additional attempts across a workload over a defined interval. It complements the per-request attempt cap: otherwise many requests can each stay within their individual cap while collectively overwhelming a degraded service.

For illustration, a budget of at most 10 retry attempts per 100 original requests permits 10% additional attempt volume over that measurement window. Choose the ratio and measurement window to suit the workload’s capacity and latency requirements. When the budget is exhausted, defer or fail promptly according to the workload’s contract.

Use bounded queues, queue-expiry rules, request/token pacing, and concurrency caps together. A queue absorbs a short burst only if later capacity can drain it; an unbounded queue converts throttling into growing latency and memory use.

Honor a valid Retry-After value without exceeding your deadline. It indicates when another attempt may be appropriate, not a guaranteed model-specific quota reset. If the wait is too long, return a clear retryable outcome or schedule the work for later rather than retrying early.

## When Retries Are Enough vs When You Need Multi-Provider Failover

A second provider is useful when the application needs a result sooner than the primary can recover and a compatible backup is available. It is not mandatory for every workload: batch work may wait, and some requests cannot leave an approved provider or region.

Use the error reason, observed duration, remaining deadline, and backup readiness together. A retryable burst limit may clear quickly. A spending cap, daily quota, or invalid credential needs the corresponding administrative or scheduling action.

Repeated 5xx responses can justify opening a circuit or selecting an approved alternative. They do not prove that the provider will never recover, and the backup can fail too.

Stop retrying when the attempt count, retry budget, or end-to-end deadline is exhausted—not merely because the backoff reaches its cap. A capped delay can still be appropriate for deferrable work, but user-facing requests need a bounded completion path.

An escalation policy can include four options:

1. Retry with backoff — repeat a transient, safe-to-repeat request within the attempt and latency budgets.
1. Queue and defer — accept a later result when the workload permits it, with an expiry rather than a promise of eventual delivery.
1. Use authorized capacity — reduce load, request a quota increase, or select a separately provisioned deployment whose limits and routing policy allow it.
1. Use a fallback — dispatch a new attempt to a tested alternative model or provider when policy permits; an existing upstream request does not migrate mid-execution.

Match the policy to the application’s availability objective and data requirements. Real-time features may need a fast alternate path. Scheduled work may prefer waiting, and regulated workloads may require an explicit failure rather than an unapproved route.

## Multi-Provider Failover Architecture: Primary/Secondary Routing, Health Checks, and Circuit Breakers

A primary/secondary design normally sends eligible traffic to a preferred endpoint and tracks request outcomes. A routing layer can select an approved secondary when the primary is unhealthy or unavailable.

This can reduce the effect of a provider incident, but it adds another dependency and does not make every outage invisible. Test backup capacity, feature compatibility, and independent failure domains before relying on the route.

A generic circuit-breaker request flow is:

- The router receives an inference request from the application layer.
- The router checks the primary provider's current circuit-breaker state before forwarding.
- The router forwards the request to the primary provider if the circuit is closed.
- The router opens the circuit after its configured failure criterion is met, then sends eligible new attempts to the secondary or returns a controlled failure.
- After a cooldown, the router admits a limited number of recovery probes and restores traffic only when the configured success criterion is met.

### Health Checks: Active vs Passive Detection

Passive checks use real request outcomes; active checks send synthetic probes. Combine them where useful, but distinguish account-specific quota or prompt errors from a provider-wide outage. A successful lightweight probe does not prove that a large production request will succeed, and probes can consume quota and incur charges.

### Circuit Breaker States

The circuit breaker pattern uses closed, open, and half-open states to make recovery policy explicit. In the closed state, requests flow normally while failures are measured.

In the open state, calls to the protected endpoint are rejected or sent through an allowed alternate path. In the half-open state, limited probes test recovery. Success and failure thresholds determine whether to close or reopen the circuit; the pattern does not require exactly one probe.

### Avoiding Flapping Between Providers

Flapping is rapid alternation between healthy and unhealthy routing states. It can make latency and load less predictable, so recovery needs more than a single arbitrary timer.

Choose cooldowns and probe thresholds from observed failure behavior. A consecutive-success rule or gradual traffic ramp can reduce premature recovery. The right values depend on the service; there is no universal number of seconds that makes failover safe.

### Automatic Failover vs Manual Switch

Automatic failover and manual switching are the two ways to redirect LLM traffic during a provider outage. Automatic failover acts within the request path. The router detects the configured failure condition and selects an allowed alternate route without an operator handoff.

Manual switching introduces an operator response step. Automatic switching can shorten that step when the backup is approved and tested, while manual overrides remain useful for maintenance, incident containment, and sensitive routing decisions.

At ZenMux, we distinguish provider routing for the same model from fallback to a different model. Our [provider-routing documentation](/docs/guide/advanced/provider-routing.html) describes automatic switching among available providers and configurable routing choices. A compatible API surface reduces integration work; it does not remove the need to validate the model and features your application uses.

## Load Balancing Across API Keys, Regions, and Providers

Separate API keys are useful for access control, attribution, and workload management. They are not automatically separate quota pools. OpenAI documents organization/project-scoped limits, and Gemini applies its limits per project rather than per API key.

If the service supports per-key controls, those controls can constrain an individual key while an aggregate account limit still applies. Creating another credential does not raise that aggregate limit. Use approved quota increases or genuinely separate allocated capacity instead of key rotation as a workaround.

Regional quota is service-specific. Azure OpenAI, for example, documents quotas by subscription, region, model, and deployment type. Do not assume the public OpenAI API and every Gemini endpoint expose interchangeable regional capacity. Any alternate route must meet data-residency, model-availability, and contractual requirements.

Four useful capacity-management patterns are:

- Credential separation — assign keys by application or environment, with clear ownership and revocation; do not count each key as new capacity.
- Approved regional deployment — distribute traffic only across supported regions with available allocations and compatible data-handling requirements.
- Provider-level routing — select allowed providers using measured availability, latency, supported features, and cost rather than quota alone.
- Workload isolation — allocate separate queues, concurrency limits, or supported quota controls to batch and interactive work so one workload does not dominate the shared budget.

Routing weights can use observed error rates, latency, queue depth, and capacity signals where available. Static weights may be sufficient for a stable workload; dynamic routing adds value only when its measurements and safeguards are reliable.

## Model-Equivalence Mapping: Failing Over Without Breaking Output Quality

A fallback must satisfy the application’s acceptance criteria, not merely have a similar model name. Check capability, context capacity, tools, structured output, and data-handling requirements. Comparable specifications do not establish equivalent answer quality. Use our model catalog to check the available targets before evaluating them.

Evaluate representative prompts against both primary and backup. Define which changes in answer quality, language, latency, or feature support are acceptable during an incident rather than assuming model substitutions are transparent.

Different tokenizers can count the same text differently. Reserve space for input, output, and any model-specific overhead using the target model’s supported counting or estimation method. An over-limit request may be rejected or handled according to endpoint settings; silent truncation is not a universal behavior.

Tool definitions and results also differ across APIs. OpenAI, Anthropic, and Gemini use different native structures, and not every feature survives translation through a compatibility layer. Validate the specific schema and tool lifecycle before enabling a backup.

For each target, check five integration properties:

1. Token counting — estimate or count with the target model’s supported method before dispatch.
1. System instructions — preserve instruction roles and provider-specific placement instead of blindly concatenating messages.
1. Tools and structured output — verify definitions, tool-result messages, schema constraints, and unsupported fields.
1. Output allowance — use the target endpoint’s parameter names and documented limits, including any reasoning-token requirements.
1. Context budget — retain essential instructions and tool state; summarize or reject excess history deliberately rather than silently dropping it.

Validate the returned structure and the task-specific result before treating the request as successful. A malformed output can justify a limited repair attempt, a different tested target, or a controlled failure. It is not automatically evidence of a provider-wide incident or a reason to open a global circuit.

## Handling Streaming Failures and Partial Responses Mid-Request

Streaming needs a separate recovery policy because a failure can occur after partial output reaches the client. Decide whether to restart the request, use an endpoint-supported recovery mechanism, or clearly surface an incomplete result.

Server-sent events support reconnection metadata such as Last-Event-ID, but resumable model generation requires endpoint-specific support. Do not assume that reconnecting resumes an inference request. Provider streams also define completion and error events: detect a missing completion marker, timeout, or transport error rather than treating every closed connection as success.

LLM failover offers 3 strategies for handling a mid-stream failure, each with a distinct trade-off.

Full restart: create a new attempt on a tested backup and replace the partial result explicitly. This adds work and can produce a different answer; it guarantees neither identical output nor a fixed latency increase.

Application-managed continuation: supply permitted partial output as context for another request only when the model and task support it. Joining completions from different models can duplicate text or break reasoning, JSON, and tool-call structure, so do not silently splice them into an apparently uninterrupted result.

Return a partial result: clearly mark it as incomplete and offer a safe retry when appropriate. A partial natural-language answer may be useful; an incomplete JSON document or tool call generally must not be consumed as a valid result.

Track one logical operation separately from its attempts. A client request ID helps trace them, but does not guarantee billing deduplication or idempotency across providers. Use an endpoint’s documented idempotency mechanism only where supported, and deduplicate side-effecting tools or writes in your application. A retry can still incur another inference charge.

Make stream interruption explicit in your own application protocol and UI. Map provider-specific completion and error events to a clear interrupted state in the application. Preserve provider error details internally, show a recoverable state, and never execute an incomplete or replayed tool call without validation.

## Cost and Latency Tradeoffs of Failover

A fallback can have a higher or lower token rate and can generate a different amount of output. Failed attempts may also have consumed billable work. Measure total cost per completed task across all attempts rather than pricing only the final response.

If the backup has a higher input or output rate, the same token volumes cost more on that dimension. Use the selected route’s current rate card; a more expensive backup is a design choice, not an inherent property of failover.

Token drift amplifies this effect. A fallback model that generates longer completions for the same prompt increases the token count per call. That raises the effective cost beyond the per-token price difference alone.

Elapsed time can include primary attempts and timeouts, backoff waits, connection setup where needed, and fallback time-to-first-token. Connection reuse and provider behavior change the mix. Set one end-to-end deadline so nested retry layers cannot extend it without bound.

Graceful degradation can mean returning a permitted cached result, deferring the job, or reporting a clear temporary failure. Only surface partial output when the application can safely use it. Fallback is valuable when the alternate result meets the task’s quality and policy requirements within the remaining budget.

Set cost, latency, and acceptance boundaries together. Our [Pay As You Go cost analytics](/docs/guide/observability/cost.html) breaks spending down by model, API key, and provider, helping teams compare the resulting routes. This view covers Pay As You Go usage, not ZenMux subscription usage, and is not by itself an application-level hard spending cap. Teams with high Pay As You Go volume can also apply for [ZenMux Enterprise](/enterprise), which adds model rebates and monthly spend rewards on eligible usage.

## Monitoring, Alerting, and SLOs for LLM Availability

Measure user-visible completion alongside per-provider errors and latency. An application can return HTTP success while delivering an invalid or incomplete result, so request transport success alone is not an adequate availability objective.

Useful diagnostic signals include:

- Throttling — 429 frequency by provider, model, quota scope, and error reason where available; distinguish rate limits from spending limits.
- Per-provider error rate — the share of non-429 failures (5xx, timeouts, connection resets) per provider over a rolling window
- Tail latency — p95/p99 end-to-end and time-to-first-token measurements, including retries and queues.
- Circuit-breaker state transitions — open, half-open, and closed events, logged with timestamps and the triggering threshold

Define an SLO for the fraction of eligible operations that complete correctly within a stated deadline and measurement window. Its error budget is the permitted failure share, not the remaining retry budget.

Burn-rate alerts can detect sustained consumption of that error budget across short and long windows. Separate them from alerts for hard spending caps, authentication failures, and safety-critical incidents that need immediate attention.

A routing dashboard can show target health, error causes, recovery state, and attempt-level latency together. Record the primary and actual serving model, along with a logical operation ID, so fallback decisions can be traced.

Our [request logs](/docs/guide/observability/logs.html) provide a request-level view for investigating ZenMux calls. Combine gateway records with application traces and user-visible success checks; a console view does not replace the application’s own SLO instrumentation.

## DIY Failover vs a Unified Gateway/Router

With a DIY design, your team owns the clients, retry policy, health signals, compatibility tests, and incident response. Supported SDKs reduce some implementation work, but changes still need testing against your application.

### What DIY ownership requires

The main responsibilities include:

- Per-provider HTTP clients — authentication, base URLs, and request schemas differ across OpenAI, Anthropic, Google, and DeepSeek
- Retry and backoff logic — exponential backoff, jitter, and retry-budget enforcement written and tested per client
- Health checks and circuit breakers — polling endpoints, tracking error rates, and opening/closing circuits in application code
- Model-equivalence maps — translating prompt formats and parameter names when a primary model is unavailable

Versioned APIs and SDKs can remain stable across updates, but deprecations, schema changes, and new model behavior still require an integration-maintenance plan.

### What a unified gateway centralizes

A gateway can centralize integration and routing controls. The available capabilities depend on the service and configuration:

- Routing configuration — supported provider choices and fallback settings can live in one layer, while application deadlines and acceptance rules remain explicit.
- Observability — supported request, latency, usage, and cost records can be correlated with application traces.
- Compatibility — a shared API format can reduce provider-specific client work, but model features, tools, and structured-output behavior still need testing.

A gateway also becomes a dependency. Review its availability design, routing controls, data handling, and exit path alongside its integration benefits. A standard interface can reduce migration work without making every provider or feature interchangeable.

Our [fallback mechanism](/docs/guide/advanced/fallback.html) supports a global default backup model and a per-request `provider.fallback` override. The per-request choice takes priority. We currently support one fallback model. If that backup fails, the request returns an error. Check the response’s model field to identify the actual serving model.

Choose DIY ownership, a managed gateway, or a combination based on the controls your workload needs. Application-level deadlines, output validation, and safe tool execution remain your responsibility whichever route you choose.

## Build a Tested Recovery Path

Start by identifying the limit or failure mode in your own traffic. Add bounded retries and pacing, then test the approved fallback with representative prompts, tool calls, and interrupted streams.

We provide one account and one API for access to multiple model providers. Our quickstart covers connecting an application. Provider routing and a configured model fallback offer distinct ways to handle unavailable upstream capacity.

Keep the recovery path observable and limited by the same quality, cost, latency, and data-handling rules as the primary path. Reliable access comes from tested behavior—not from assuming another key or model will always work.

## Frequently Asked Questions

### What does an HTTP 429 error from an LLM API actually mean?

It commonly means an applicable rate or resource limit was exceeded, but the exact reason depends on the service. Limits can cover request rate, input/output tokens, daily usage, shared capacity, or spending. Inspect the response details and quota scope before deciding whether to retry, defer, change capacity, or fix account configuration.

### How should I retry an LLM API request after a 429 error?

Wait for the delay given in a valid Retry-After header when the response includes one; it can be a number of seconds or an HTTP date. Without usable guidance, retry with bounded exponential backoff and jitter, and stop or defer the request when the wait would exceed its deadline.

### Is exponential backoff enough, or do I need a second provider?

Backoff is useful for transient failures, but does not increase quota. Persistent throttling may call for less load, later scheduling, an authorized capacity increase, or a compatible alternative. A second provider is one option, not a guarantee or a requirement when policy forbids rerouting.

### How do I switch providers during an outage without breaking my prompts and output format?

Maintain and test a compatibility map for context limits, instructions, tools, structured output, and acceptable answer quality. A shared API format helps integration but does not prove behavioral equivalence. Reissue only when safe, and validate the alternate result before using it.

### Does failover to a backup model change my cost or token usage?

It can. Rates, token counts, cache behavior, and billable failed attempts can differ across routes. Track all attempts under the same logical operation and compare cost per completed task rather than assuming the backup always costs more or less.

### Can I just use more API keys instead of adding a second provider?

Not when the keys share the same quota. Gemini applies limits per project, while OpenAI documents organization/project-level scopes. Separate keys help attribution and revocation, but do not create aggregate capacity or protect against a provider-wide outage.
