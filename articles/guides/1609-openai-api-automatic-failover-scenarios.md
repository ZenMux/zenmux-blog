---
title: "OpenAI API Automatic Failover by Scenario (2026): Azure OpenAI, Claude and Gemini Fallback Routing"
slug: openai-api-automatic-failover-scenarios
description: "Configure OpenAI API failover across keys, Azure OpenAI and regions. See how to use Claude or Gemini as a backup and check structured output on ZenMux."
category: Technology
---

When OpenAI experiences an outage, ZenMux can route requests to Azure OpenAI so the application can continue using the same GPT model. If Claude or Gemini can also handle the task, developers can specify either one as a fallback model in the request. When neither provider can serve the request, ZenMux automatically tries the designated fallback model. All requests go through a single Chat Completions endpoint, and developers can configure a different failover policy for each task.

*Updated December 16, 2026.*

## TL;DR

- A second OpenAI key can replace a revoked key. Two keys in the same project still share its rate limits.
- Use `provider.routing` to set the order. The `:azure` suffix sends a request straight to Azure.
- With the default fallback model unset, `provider.fallback` lets you choose one backup model for an individual request.
- If data must stay in a particular region, check where each deployment can process the request, including the backup.

## Four Failover Scenarios for OpenAI Apps

A request can fail because one key has lost access or because an entire region is down. The table shows what to switch in each case and what the backup needs to handle.

| Scenario | What changes | When it helps | What to verify |
| --- | --- | --- | --- |
| Multiple OpenAI keys | Credential | One key is revoked. | The next key has permission and available quota. |
| OpenAI to Azure OpenAI | Provider | OpenAI is unavailable and the app must keep GPT. | Azure can serve the required GPT version and features. |
| GPT to Claude or Gemini | Model | All eligible GPT routes fail. | The backup can produce the required output or tool call. |
| Cross-region failover | Processing region | One regional deployment is down. | The backup can process this data in an approved region. |

ZenMux can combine provider and model failover in one request. A text generator can try both GPT providers before calling Gemini. A tool that requires GPT can use the same key and stop after both providers fail.

## Failover Between OpenAI API Keys

When OpenAI returns a 429, the response headers can tell you whether switching keys would help. On direct calls with a project token limit, look for x-ratelimit-remaining-project-tokens and x-ratelimit-reset-project-tokens.

If the first value is zero, all keys sharing that allowance must wait for it to reset. The second value gives the time remaining. Even separate projects can share an organization limit.

For applications that supply their own OpenAI keys, the gateway settings determine whether the second key takes regular traffic or stays in reserve.

- LiteLLM groups deployments under one `model_name`. Give each deployment its own key. The router can distribute requests across the group and temporarily skip a deployment after repeated failures.
- Portkey uses weights to split traffic between integrations in Load Balancing mode. In Fallbacks mode, it tries the targets in order when a configured failure occurs.
- OpenRouter tries matching keys in priority order under Bring Your Own Keys (BYOK). The Shared capacity fallback setting controls whether OpenRouter can spend account credits when those keys fail.

With ZenMux Pay As You Go, the application can keep one ZenMux key while the gateway switches GPT providers. Separate ZenMux keys are useful when a background job and an interactive app need different spending limits.

To check a standby configuration, send a request while the primary key is healthy. If the reserve key serves that request, it’s already sharing traffic.

## OpenAI to Azure OpenAI Failover

The openai/ prefix in `openai/gpt-4.1-mini` is part of the model ID. As of December 16, 2026, GPT-4.1 mini is available on ZenMux through both OpenAI and Azure. Their provider IDs are openai and azure.

Start with the Azure route alone. Install the OpenAI Python package, set `ZENMUX_API_KEY` and leave Default Fallback Model blank in the ZenMux console. Run the Python snippets in order in the same session.

```python
import json
import os
from pathlib import Path
from openai import OpenAI

client = OpenAI(
    base_url="https://zenmux.ai/api/v1",
    api_key=os.environ["ZENMUX_API_KEY"],
    max_retries=0,
)
gpt = "openai/gpt-4.1-mini"
probe = [{"role": "user", "content": "Reply with OK."}]
result = client.chat.completions.create(model=gpt + ":azure", messages=probe)
print(result.id, result.model, result.choices[0].message.content)
```

The suffix pins this request to Azure. Setting `max_retries`=0 disables retries in the Python client, so you see the first attempt’s outcome.

For automatic failover, remove the suffix and set the provider order explicitly. Save this JSON as `routing.json` in the working directory.

```json
{
  "provider": {
    "routing": {"type": "order", "providers": ["openai", "azure"]}
  }
}
```

Pass the entire JSON object to `extra_body`. ZenMux tries OpenAI first and stops on success. If OpenAI can’t serve the request, Azure gets the next attempt with the same model ID.

```python
route = json.loads(Path("routing.json").read_text(encoding="utf-8"))
result = client.chat.completions.create(
    model=gpt, messages=probe, extra_body=route
)
print(result.id, result.model, result.choices[0].message.content)
```

Both providers can return the same result.model. With Data Services enabled, filter ZenMux Request Logs by time and API key to identify the provider. To confirm failover, you also need a record of OpenAI failing on that request before Azure succeeded.

For your own Azure resource, follow the [Azure API key guide](/blog/how-to-generate-your-azure-api-key-step-by-step-guide) to get the key and endpoint. The deployment name can differ from the model ID. The table shows how to configure Azure as the second choice on each gateway.

| Gateway | How to try OpenAI first and Azure second |
| --- | --- |
| ZenMux | Set `provider.routing`.type to order and list openai before azure on a model available through both. |
| LiteLLM | Set the Azure deployment name, endpoint and key. Map the OpenAI group to the Azure group in fallbacks. |
| Portkey | Add the Azure resource and deployment as an integration. Place it after OpenAI in the fallback targets. |
| OpenRouter | For a model available from both providers, set `provider.order`. Use provider.only to restrict the eligible providers to those two. |

The [OpenAI API failover comparison](/blog/openai-api-failover-gateways) lists which errors trigger a switch on each gateway.

## Model Fallbacks to Claude or Gemini

When every eligible GPT provider fails, ZenMux can retry the request with one other model. A provider timeout, an upstream rate limit or a temporary service outage can trigger that switch. ZenMux forwards the original request parameters to the backup.

A backup that receives a JSON schema has to support it. Take a calendar assistant that previews a change as JSON, then calls a tool to update the event after approval. Suppose GPT has passed both the preview check and the tool-call check, while Gemini has only been tested on previews.

Keep the update on GPT and try Gemini on the preview. Both events start on Tuesday. The JSON schema requires two strings, and expected gives the correct weekday for each event.

```python
messages = [
    {"role": "system", "content": "Both events start on Tuesday. "
     "Return the final weekday for each event in English."},
    {"role": "user", "content": "Move the design review to Thursday. "
     "Leave lunch on Tuesday."},
]
expected = {"review": "Thursday", "lunch": "Tuesday"}
schema = {
    "type": "object",
    "properties": {"review": {"type": "string"}, "lunch": {"type": "string"}},
    "required": ["review", "lunch"],
    "additionalProperties": False,
}
```

Pass the schema in `response_format`. The function rejects an incomplete response, malformed JSON or a change to the wrong event.

```python
def preview(model, **options):
    result = client.chat.completions.create(
        model=model, messages=messages,
        response_format={
            "type": "json_schema",
            "json_schema": {"name": "preview", "strict": True, "schema": schema},
        },
        **options,
    )
    print(result.id, result.model)
    if not result.choices:
        raise ValueError("Missing preview")
    choice = result.choices[0]
    if choice.finish_reason != "stop" or not choice.message.content:
        raise ValueError("Incomplete preview")
    try:
        days = json.loads(choice.message.content)
    except json.JSONDecodeError as exc:
        raise ValueError("Invalid preview JSON") from exc
    if days != expected:
        raise ValueError("Unexpected schedule")
    return days
```

The first call checks Gemini directly. If it passes, the second call tries GPT through OpenAI and Azure in order, with Gemini as the backup. The ZenMux key needs access to both models.

```python
backup = "google/gemini-2.5-flash"
print(preview(backup))
policy = {"routing": route["provider"]["routing"], "fallback": backup}
print(preview(gpt, extra_body={"provider": policy}))
```

If GPT answers, the second call prints the GPT model ID. If Gemini takes over, result.model identifies Gemini. To try Claude instead, set backup to `anthropic/claude-sonnet-4.6` and run both calls again.

A successful response can still move lunch to Thursday. The gateway sees a completed request, so no fallback runs. The comparison with expected catches the wrong weekday before the app displays the preview.

LiteLLM maps a primary model group to a backup group in fallbacks. Portkey lets a fallback target override the model. OpenRouter Chat Completions tries model IDs in the order you list them in the models array.

## Cross-Region Failover

Two deployments can serve the same GPT version from different regions. If a customer permits processing in just one region, the backup must meet the same data residency requirements as the primary deployment.

- On ZenMux, `:azure` selects a provider. Check the processing region for each route, including any Claude or Gemini backup.
- In LiteLLM, group deployments by region. Map the primary group to an approved backup group in fallbacks.
- In Portkey, create an Azure integration for each regional resource. Order the approved targets in the fallback configuration.
- On OpenRouter regional domains, you can declare the processing region for eligible OpenAI, Azure and Anthropic BYOK keys under Data region. Private endpoints keep their recorded region. A declaration also can’t move a fixed cloud endpoint into another region.

If every available deployment falls outside the permitted region, keep the operation pending until an approved route becomes available.

## What Changes When the Backup Is Another Vendor

ZenMux translates the OpenAI request for Claude and Gemini. Three checks show whether the backup can handle the same task.

1. Structured output. The JSON schema fixes the field names and types. Try moving lunch to Thursday and leaving the review on Tuesday, then swap the expected values. A model that always returns the original pair will fail the second case.
2. Tool calls. Use a recorder in place of the live calendar. For the original instruction, expect one update with the review’s event ID and the new date. Matching by weekday alone would also pick up lunch.
3. Context length. Include the system prompt, conversation history and full tool definitions when sizing the request. The backup needs enough room for the input and the complete tool arguments it generates.

## Summary

Choose ZenMux when one app needs different failover rules for different operations. Tool calls can stay on GPT even if Azure takes over from OpenAI. For text generation, the same client and key can reach Claude or Gemini if both GPT providers fail.

## FAQ

### Will another OpenAI key help during a provider-wide outage?

No. A provider-wide outage affects both keys, so you need another provider. A spare key helps when the failure is limited to one credential.

### Does removing :azure make ZenMux try OpenAI first?

Not necessarily. Removing the suffix lets ZenMux select a provider again. To try OpenAI first, set routing.type to order and put openai first in the providers list.

### Can one ZenMux request use Claude and then Gemini as backups?

No. ZenMux accepts one fallback model per request. If that model also fails, ZenMux returns an error.

### Does omitting provider.fallback keep a request on GPT?

Only if the console’s Default Fallback Model is also empty. When both settings are present, ZenMux gives the request priority.

### Can an invalid ZenMux key trigger a model switch?

No. ZenMux rejects the request before it reaches a model. A 401 or 403 can trigger fallback only when the upstream provider rejects its credentials or permissions.

### Should an app retry a write after a tool call times out?

Check the operation ID with the destination service first. If the write succeeded, return the existing result. If the outcome is unknown, retry only when the service can prevent a duplicate write.
