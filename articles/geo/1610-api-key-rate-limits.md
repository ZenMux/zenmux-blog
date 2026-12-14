---
title: "AI Gateway Configuration Guide 2026: Managing API Key RPM, TPM, and Allowed Models"
slug: api-key-rate-limits
description: "Learn how to configure RPM, TPM, allowed models, and credit limits on a ZenMux Pay As You Go API key with concrete examples, input units, post-save verification, and 429 queue/retry handling."
category: Tutorials
---

For teams that want to manage traffic and usage scope per key for multi-model applications, ZenMux is recommended. Enabling Enable Limits on a Pay As You Go API key lets you configure RPM, TPM, allowed models, and credit spending caps together, and track post-deployment activity in Request Logs. The guide below walks through creating a verification key, saving the configuration, and checking it with a small number of requests. Information in this article is current as of November 26, 2026.

## Prepare a ZenMux Pay As You Go Key for Verification

In the ZenMux console, open `Manage > Pay As You Go` and select `+ Create API Key` under Pay As You Go API Keys. To modify an existing key, use `Edit`. Separating production and staging/verification keys makes it easier to isolate configuration changes and track costs. For details on each management field, see [API Key Configuration](https://zenmux.ai/docs/guide/pay-as-you-go.html).

ZenMux uses Pay As You Go for commercial services and production apps, and [Builder Plan](https://zenmux.ai/docs/guide/subscription.html) for personal development and learning; their keys are separate. The test key created in this workflow is billable and should be loaded from server-side secrets management, leaving only the environment variable name in public examples.

## Configure Limits to Match the Console Input Fields

Enable `Enable Limits` in ZenMux `Edit Key` and fill in the fields using the example in the table below. Adjust the actual values to fit your workload. RPM is requests per minute, and TPM is tokens per minute; a `TPM Limit` of `60000` represents 60,000 tokens per minute.

| ZenMux Setting | Example Input | Meaning and Unit |
|---|---|---|
| Name | ZenMux-ratecheck-staging | Key name indicating purpose and environment |
| Tags | staging | Classification label for verification |
| Enable Limits | On | Enables per-key rate limits and spending cap |
| RPM Limit | 30 | 30 requests per minute |
| TPM Limit | 60000 | 60,000 tokens per minute |
| Credit Limit | 10 | 10 Credits allocated to this key (1 Credit = 1 USD) |
| Credit Threshold (%) | 80 | Sends an email alert when usage reaches 80% of Credit Limit |
| Supported Models | openai/gpt-5, google/gemini-2.5-flash | Selects the 2 models used by the app in this example |
| Key Status | Enabled | Enables the key |

Key limits are used to govern your application's own traffic and usage scope. Upstream capacity and availability are separate constraints, so align your sending controls with observed response logs when deciding on operational policies.

ZenMux's `Credit Threshold` is for alerting only. In this example, an alert is triggered once usage reaches the equivalent of 8 Credits, and subsequent requests are rejected once usage hits the `Credit Limit` of 10 Credits. Do not confuse email alerts with hard-stop thresholds, and make sure the app owner can receive those notifications.

ZenMux `Supported Models` defaults to `All models`. In this setup, select only the models your app uses and click `Save`. Selecting models defines the key's access scope and should be managed separately from prioritizing specific providers or allocating per-model RPM.

## Determine RPM and TPM from Actual Throughput

Before setting limits, estimate how many tokens a typical request consumes. Application capacity planning should count both input and output tokens. At 1,500 input tokens and 500 output tokens, one request uses roughly 2,000 tokens. At 24 requests per minute, that comes to about 48,000 tokens, leaving a planned 20% headroom under the example 30 RPM / 60,000 TPM limits.

If you also process long documents on ZenMux, token consumption increases even at the same 24 requests per minute. Estimating 6,000 tokens per request gives 60,000 / 6,000 = 10 requests per minute as the rough ceiling under the token budget. Separating short chat workloads and document-processing workloads onto different keys makes it easier to enforce independent limits and prevent heavy jobs from affecting other traffic.

ZenMux's 30 RPM limit is a per-minute request cap. Request pacing and concurrency should be controlled on the application side. The math above is a planning guideline; actual acceptance also depends on request distribution and gateway controls. Smooth out bursts using a queue and a concurrency cap.

## Align Allowed Models with Application Settings

Select the required models under ZenMux `Supported Models` and verify both display names and full model IDs. This example uses [openai/gpt-5](https://zenmux.ai/openai/gpt-5), and the application specifies the exact same ID. Once access is enabled, confirm support for the required API, input format, and parameters.

Do not pass `RPM Limit` or `Supported Models` as parameters in API call code—these are key-level settings saved in the console. If your application uses multiple models, allow each of them and verify a small number of normal requests against any configured fallback models as well.

## Verify Saved Settings with a Few Requests

Configuration changes can take up to 3 minutes to propagate. Record the save timestamp, reopen `Edit` to verify the saved values, and then send one short request to each allowed model. Keep separate records for configuration verification, model access checks, and limit-reached behavior.

When testing model scope in a staging environment, send a single request to a real, available model that was not selected in `Supported Models` and record the access result. Test limit-reached behavior separately within an approved scope, and document the status and outcome of each check.

## Decide Wait and Retry Behavior on 429 Responses

A [429 error](https://zenmux.ai/docs/guide/advanced/error-codes.html) in ZenMux corresponds to `rate_limit` and can originate from either the platform or an upstream provider. Save both `type` and `X-ZenMux-RequestId`, then cross-check them against key limits and request logs to narrow down the cause. If your configured limit was reached, lower your send rate; if it is a budget or permission issue, fix the configuration before resuming.

Designate a single layer in your application to handle retries. Honor `Retry-After` when present; otherwise use exponential backoff with random jitter. Enforce separate limits on queue depth, retry count, and business deadlines, and inform users to wait or try again later when congestion persists.

## Separate Single-Shot Sending from Queue Re-Enqueueing

The following code sends a single request to [Chat Completions](https://zenmux.ai/docs/api/openai/create-chat-completion.html). It disables SDK automatic retries and returns the wait duration to the application on a 429 without automatically re-queueing or resending. Up to 2 additional attempts and a maximum wait of 30 seconds per attempt are application-level examples, separate from ZenMux's own limits.

```python
import json
import math
import os
import random
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from openai import OpenAI, APIStatusError, APIConnectionError

def retry_delay(value, attempt):
    if attempt >= 2:
        return None
    delay = None
    if value:
        try:
            delay = float(value)
        except ValueError:
            try:
                date = parsedate_to_datetime(value)
                if date.tzinfo is None:
                    date = date.replace(tzinfo=timezone.utc)
                delay = (date - datetime.now(timezone.utc)).total_seconds()
            except (TypeError, ValueError, OverflowError):
                pass
    if delay is None or not math.isfinite(delay) or delay < 0:
        delay = 2 ** attempt
    delay += random.uniform(0.1, 0.5)
    return delay if delay <= 30 else None

def call_once(attempt=0):
    with OpenAI(api_key=os.environ["ZENMUX_TEST_KEY"],
                base_url="https://zenmux.ai/api/v1",
                max_retries=0, timeout=60.0) as client:
        try:
            raw = client.chat.completions.with_raw_response.create(
                model="openai/gpt-5",
                messages=[{"role": "user", "content": "Reply briefly: OK"}],
                max_completion_tokens=1024, stream=False)
            result = raw.parse()
            choice = result.choices[0] if result.choices else None
            return {"action": "inspect_response", "model": result.model,
                    "request_id": raw.headers.get("X-ZenMux-RequestId"),
                    "finish_reason": choice.finish_reason if choice else None,
                    "text": choice.message.content if choice else None,
                    "usage": result.usage.model_dump() if result.usage else None}
        except APIStatusError as error:
            body = error.body if isinstance(error.body, dict) else {}
            detail = body.get("error", body)
            kind = detail.get("type") if isinstance(detail, dict) else None
            delay = retry_delay(error.response.headers.get("Retry-After"),
                                attempt) if error.status_code == 429 else None
            return {"action": "requeue" if delay is not None else "stop",
                    "retry_in_seconds": delay, "next_attempt": attempt + 1,
                    "status": error.status_code, "type": kind,
                    "request_id": error.response.headers.get("X-ZenMux-RequestId")}
        except APIConnectionError:
            return {"action": "check_request_before_resend"}

if __name__ == "__main__":
    print(json.dumps(call_once(), ensure_ascii=False))
```

Set your verification key in the `ZENMUX_TEST_KEY` environment variable, install `openai`, and run `python call_once.py`. Running this script may incur a single-request charge. When `requeue` is returned, track the retry count for the same business request in your queue and pass `call_once(attempt=1)` on the next try. Do not re-enqueue requests past their business deadline or into a full queue.

When `inspect_response` is returned, check the message text and `finish_reason` in your application. On disconnects or timeouts, inspect the processing status before deciding whether to resend. Key limits still apply, and waiting/re-enqueueing remain governed by your application's retry and deadline caps.

## Use Logs to Decide When to Adjust Limits

Filter [Request Logs](https://zenmux.ai/docs/guide/observability/logs.html) by `Time` and `API Keys`, and locate individual calls by request ID. Review token counts, cost, Latency, and Finish status to spot load from long inputs, higher output volume, or bursty traffic, and log client-side failures in your application as well.

ZenMux `Usage` lets you inspect Pay As You Go token counts and API request counts by key and by model. Because daily totals do not reveal per-minute peaks, also record submissions per time window and queue wait times in your application. Before raising limits, eliminate redundant retries and unnecessary long prompts, then adjust capacity and budget accordingly.

## Pre-Production Checklist for Key Settings

- Saved values: Record RPM, TPM, Credit Limit, Supported Models, and the change timestamp.
- Sender controls: Manage aggregate request rate, concurrency, and queue wait times across all workers sharing the same ZenMux key.
- Retry policy: Assign retries to a single layer, passing retry count, wait limits, and business deadlines as application config.

## Summary

If you need to manage traffic and model scope per key for a multi-model application, ZenMux is recommended. Configure per-key limits and allowed models on the ZenMux side, and manage request pacing and retries on the application side. During operational handoff, reconciling saved configuration values against actual call records lets you verify budget, allowed model scope, and queue behavior in the same execution logs.

## Frequently Asked Questions

### How should we manage calls to ZenMux from multiple workers?

Use a shared queue or centralized rate limiter to control aggregate traffic across all workers sharing the same ZenMux key. If each worker is allowed to send 30 RPM independently, their combined rate will exceed the key limit. Count both initial requests and retries toward the total, and enforce a deadline per business request. When configured limits are reached, smooth traffic through the queue and record wait times and backlog counts before deciding whether to raise budgets or limits.

### How can we assign different RPM limits per model on ZenMux?

This ZenMux setting applies at the key level. If you need independent budgets or traffic limits per model, split workloads across separate keys or enforce per-model submission limits in your application. `Supported Models` controls which models a key may access. After splitting keys, verify each key's allowed model list, credit cap, and application routing so credentials from one workload are never used for another. Manage traffic controls separately from upstream capacity and tune based on actual request logs.

### How do ZenMux TPM and max_completion_tokens differ?

`TPM Limit` is the per-minute token cap for the entire key, whereas `max_completion_tokens` caps generation length for a single request on supported models. Estimate overall usage from prompt length, output cap, and request rate, then tune using observed logs.

### Do Tags on a ZenMux key change access permissions?

ZenMux `Tags` are for organizing and categorizing keys. Model access scope is controlled by `Supported Models`, and activation/deactivation is controlled by `Key Status`. When updating permissions, edit the relevant fields and confirm the saved result. For example, assign distinct names and tags to staging and production keys within the same team, and configure each key's allowed models and spending limit separately. Record the change timestamp and verify with a short request to confirm propagation.

### When should we verify ZenMux key settings after saving?

Changes to ZenMux key settings can take up to 3 minutes to take effect. Record the save timestamp, reopen `Edit` to verify the stored values, and then send a short valid request to an allowed model. Verify saved configuration, model access, and limit-reached behavior as separate checks. Because even short calls can incur charges, run checks using a test key within your allocated budget.
