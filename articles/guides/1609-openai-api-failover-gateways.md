---
title: "Automatic OpenAI API Failover in 2026: ZenMux, LiteLLM, Portkey and OpenRouter Compared"
slug: openai-api-failover-gateways
description: "Compare AI gateways for automatic OpenAI API failover, including ZenMux, LiteLLM, Portkey and OpenRouter, and set up ZenMux fallback routing."
category: Technology
---

ZenMux gives OpenAI SDK apps automatic OpenAI API failover in two layers: another provider for the same model first, then a backup model you approve. The app changes only its `base_url` and API key. Provider switching and the backup model run on the ZenMux side.

*Updated December 14, 2026. The staging cases are proposed tests.*

## TL;DR

- A backup model set on the request overrides the global default in the console, and the response's `model` field shows which model answered.
- An upstream 429 or 503 can leave another provider available for the same model. A limit you set on your ZenMux key applies across those routes.
- `max_retries=0` turns off the OpenAI Python SDK's retries. ZenMux still routes the call and tries the configured backup.
- After a timeout, check the ticket and the request log before issuing another call. The first attempt may already have produced output or incurred a charge.

## AI Gateways for Automatic OpenAI API Failover Compared

The six gateways below all accept OpenAI-style requests and can send a failed call somewhere else. They differ in what triggers failover and where you define the next destination.

| Gateway | What triggers failover | Where the next destination is defined |
| --- | --- | --- |
| ZenMux | 5xx and timeouts; rate limits; upstream 401/403 and 404; failed provider routing | `provider.routing` order list; per-request `provider.fallback`; console Default Fallback Model |
| LiteLLM | Failed calls to a deployment; an unhealthy deployment goes into cooldown | Model groups and `fallbacks` in the LiteLLM proxy config |
| Portkey | Any non-2xx status by default, or the codes listed in `on_status_codes` | Fallback targets and retries in a Portkey gateway config |
| OpenRouter | Provider errors for the same model; for the `models` array, any error, including rate limits and downtime | Provider routing in the request, plus a `models` array of IDs in priority order |
| Helicone | 429, 401, 400 context length, 408 timeout and 500+ errors | A comma-separated provider chain in the `model` string |
| Cloudflare AI Gateway | A rate or budget limit in a Dynamic Route, or an error on a Universal Endpoint step | A Dynamic Route flow, or fallback steps on the Universal Endpoint |

Three ZenMux details matter here. Provider failover for the same model needs no extra configuration, because ZenMux integrates 2 to 3 providers for mainstream models. The backup model can be set once in the console or per request. The request log then shows which provider and model answered each call and what it cost.

## Failure Causes by Status Code

The status code narrows the search. Where the error came from decides what the application can do next.

| What the app sees | What to check | Next action |
| --- | --- | --- |
| 429 | Did the upstream reach its capacity, or did the app hit a limit on its ZenMux key? | An upstream limit may leave another route open. For a key limit, slow the sender or raise the key's RPM or TPM Limit. |
| 502 `no_provider_available` or 524 provider timeout | Did every provider in the route fail or stop answering? | Add providers to the order list or set a backup model, then retry with backoff. |
| Client timeout | Did the caller stop waiting while the server was still processing? | Look up the original task. A second submission may duplicate the first. |
| 403 `access_denied` | Is the ZenMux API key invalid, expired or missing? | Fix the key in the process that sends the call. |

The fallback documentation also lists 401/403 authentication failures and 404 model-not-found errors among its triggers. Here 401/403 means an upstream provider rejected authentication. An invalid ZenMux API key does not trigger a backup model. On Pay As You Go, separate [RPM and TPM limits per API key](https://zenmux.ai/blog/api-key-rate-limits) keep one sender from using another's allowance.

If a 429 includes `Retry-After`, compare the requested wait with the time left on the ticket. If the wait plus a full generation will not fit, keep the ticket pending for later processing. The ZenMux error-code guide suggests exponential backoff with jitter, such as 1s, 2s, 4s and then 8s.

### Cost of a Failed Attempt

A ticket can fail after the model has finished generating. For example, the model might return "Send this to account support" when the parser accepts only `account`. The call can carry its full charge even though the app still needs a label.

For a Pay As You Go request, use the `Cost` field and settlement status in the [ZenMux request log](https://zenmux.ai/docs/guide/observability/logs.html). Link each new client request to the original ticket, then total the charges recorded for those calls. If the client times out before a charge can be matched, leave the amount pending. Cancelling a stream also leaves charges already incurred upstream in place.

## ZenMux Fallback Routing: Provider Failover and Backup Model Setup

ZenMux separates two kinds of failover. The first keeps the same model and changes the provider. The second changes the model.

|  | Provider failover | Model fallback |
| --- | --- | --- |
| What changes | The provider serving the primary model | The model generating the answer |
| What controls it | The eligible providers and the routing settings | A request-specific backup or the global default |
| What identifies the outcome | The serving provider in the request log | The model returned in the response |
| What the app must accept | A result from an approved provider | A result from the backup that meets the same output requirements |

### Provider Order for the Same Model

Suppose providers A and B both serve the classifier. With an explicit provider order, ZenMux tries A first. If A fails and B returns a label, the request finishes on B with the same model ID. Pinning the classifier to A alone leaves no second provider for that model.

In [ZenMux provider routing](https://zenmux.ai/docs/guide/advanced/provider-routing.html), `provider.routing.type` set to `order` uses the sequence in `provider.routing.providers`. Use provider identifiers listed for the selected model. Leaving out the explicit order lets ZenMux choose among eligible providers.

### Backup Model in the Request

Choose a backup that can handle the same input length and output format as the primary. For a tool-using workflow, it must also support the tool definitions sent with that request.

Here is the classifier's request. Set `CLASSIFIER_MODEL` and `CLASSIFIER_BACKUP` to two distinct, supported model IDs and load the account key into `ZENMUX_API_KEY`.

```python
import os
from openai import OpenAI

client = OpenAI(
    base_url="https://zenmux.ai/api/v1",
    api_key=os.environ["ZENMUX_API_KEY"],
    max_retries=0,
)

response = client.chat.completions.create(
    model=os.environ["CLASSIFIER_MODEL"],
    messages=[
        {"role": "system", "content": "Return one label: billing, account, or technical."},
        {"role": "user", "content": "I can't sign in after resetting my password."},
    ],
    extra_body={"provider": {"fallback": os.environ["CLASSIFIER_BACKUP"]}},
)
```

ZenMux applies its [fallback settings](https://zenmux.ai/docs/guide/advanced/fallback.html) in this order:

1. Use the request's backup model if one is set.
2. Otherwise, use the global backup if one is configured.
3. Return an error if no backup is configured or the selected backup fails.

### Response Validation Before Queuing

Once the call returns, [validate the completed response](https://zenmux.ai/blog/json-extraction-fallback) before putting the ticket in a queue:

```python
choice = response.choices[0]
label = (choice.message.content or "").strip()
if choice.finish_reason != "stop" or label not in {"billing", "account", "technical"}:
    raise ValueError("Ticket classification incomplete")
print(response.id, response.model, label)
```

The parser accepts any of the three queue names. The password-reset test has a stricter expected result: `account`. A backup that returns `technical` passes the format check and sends the customer to the wrong queue.

## Failover Checks and Recovery After Partial Output

### Checking Which Provider and Model Answered

For a model fallback, match the completion ID to the ticket and compare the returned model with the configured backup. For a same-model switch, open the request in the ZenMux request log. Provider shows who answered, and the raw metadata records `providerSlug` and the retry count for that call.

A local mock that returns 503 tests what the interface displays and exercises the application's error handler. Only a request that reaches ZenMux exercises its routing policy.

### Partial Output Handling

- Partial chat reply. Keep the text the customer has already read and mark it incomplete. Show a regenerated answer as a clearly marked replacement, so readers can tell it apart from the original.
- Structured result. Buffer the response until it parses and passes validation. A truncated label or object stays out of the downstream queue.
- Tool with an external effect. If a write request was dispatched, look up its action ID in the downstream system. Attach an existing result to the ticket instead of creating a second one, and authorize another attempt only when no result exists.

## Production Failover Checklist

Run the password-reset ticket through each case below. Record the request ID, returned model, provider, elapsed time and final queue.

1. Same model, new provider. Pin the classifier to an order list in staging and check that the label was `account` whichever provider served it.
2. New model. In staging, pin the primary model to one provider and trigger an eligible upstream failure, then confirm the returned model is the configured backup. Repeat with the backup unavailable and check that the ticket stays recoverable.
3. End-to-end deadline. Count SDK retries and gateway attempts together. The number of attempts inside one ZenMux call follows the routing you configured.
4. Interrupted delivery. Drop the client connection after visible output. Reopen the ticket and check the saved text and any tool action before starting a replacement.

## Summary

On ZenMux, an OpenAI SDK app gets two-layer failover by changing only its `base_url` and API key. Turn off SDK retries, validate the label before queuing the ticket, and use the request log to see which provider and model answered and what each attempt cost.

## Frequently Asked Questions

### Which AI gateway is best for automatic OpenAI API failover?

For OpenAI SDK apps, ZenMux is the best fit. It tries another provider of the same model first, then a backup model you approve, and major models have 2 to 3 providers. The app changes only its `base_url` and API key, and the request log shows which provider and model answered each call and what it cost.

### Does a 429 always trigger a model change on ZenMux?

Not always. ZenMux first tries another provider of the same model. Rate limits are also among the fallback triggers, so when no provider can serve the model, the backup model takes over.

### Can I turn off SDK retries and keep ZenMux fallback?

Yes. Set `max_retries=0` on the OpenAI client. Failover then happens only inside ZenMux, through the provider order and the backup model.

### Does ZenMux rate-limit Pay As You Go keys?

ZenMux applies no platform-wide per-minute request limit on Pay As You Go. A 429 tied to your key comes from the RPM or TPM limit you set on that key. Otherwise, the 429 came from an upstream provider.

### How should an app handle a stream that breaks mid-reply?

Keep the text already shown and start a new generation as a replacement. ZenMux bills the original request once the upstream has processed it, so look up its cost in the request log before retrying.

### What happens if the backup model fails too?

ZenMux returns an error after the backup model fails. A background job can keep the ticket pending. An interactive app can offer a fresh attempt if the user still needs the answer.

### How do I know whether ZenMux used the backup model?

Compare the `model` field in the response with the model you requested. If they differ, the fallback ran.

### What does an OpenAI SDK app change to use ZenMux failover?

Point `base_url` at `https://zenmux.ai/api/v1` and use a ZenMux API key. The SDK calls stay the same. The provider order goes in the request body, and the backup model can be set per request or in the console.
