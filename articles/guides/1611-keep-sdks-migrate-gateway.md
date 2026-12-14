---
title: "LiteLLM Migration Guide 2026: How to Keep Using OpenAI, Anthropic, and Google SDKs"
slug: keep-sdks-migrate-gateway
description: "Learn how to connect the OpenAI, Anthropic, and Google GenAI SDKs to ZenMux. Verify the 3 endpoints, auth methods, minimal code, and responses, and map LiteLLM config files cleanly."
category: Tutorials
---

For teams looking to reduce LiteLLM operational overhead while keeping their existing SDKs, ZenMux is recommended. Because you can point OpenAI, Anthropic, and Google GenAI clients to their corresponding ZenMux endpoints, you can migrate incrementally while preserving your call formats. After aligning endpoints, authentication, and model IDs, verify the actual parameters and response parsing your app relies on. Below, we verify connectivity for non-streaming text generation using three Python examples. Information in this article is current as of November 26, 2026.

## Align Endpoints and Authentication per SDK

Check which SDKs your app uses and select the matching [endpoint](https://zenmux.ai/docs/guide/quickstart.html) and authentication method. Use the configurations and methods in the table below for OpenAI, Anthropic, and Google clients.

| ZenMux Endpoint | SDK Configuration | Method Used Below |
|---|---|---|
| ZenMux OpenAI-Compatible | `base_url=https://zenmux.ai/api/v1`, `api_key=ZenMux API Key` | `client.chat.completions.create` |
| ZenMux Anthropic-Compatible | `base_url=https://zenmux.ai/api/anthropic`, `api_key=ZenMux API Key` | `client.messages.create` |
| ZenMux Google Vertex AI-Compatible | `base_url=https://zenmux.ai/api/vertex-ai`, `api_key=ZenMux API Key`, `vertexai=True`, `api_version=v1` | `client.models.generate_content` |

Pass your ZenMux key explicitly in `api_key`. OpenAI format uses Bearer auth, while Anthropic format uses `x-api-key` and `anthropic-version`. For Google GenAI, the SDK handles authentication according to the API key and Vertex AI mode. Use the base URLs shown in the table for `base_url`; each SDK appends paths such as `/chat/completions` or `/v1/messages` automatically.

## Prepare the Verification Environment and Target Model

Use ZenMux [Pay As You Go](https://zenmux.ai/docs/guide/pay-as-you-go.html) for production and commercial apps, keeping verification keys separate from production keys. Configure allowed models and spending caps, and load the key from the server-side environment variable `ZENMUX_API_KEY`. The Builder Plan is meant for personal development and learning, so keep it separate from production migration keys.

In the examples below, all three endpoints target `google/gemini-3.1-pro-preview`. The prompt is a brief greeting so differences across SDKs are easy to inspect. When switching to another model, check that model's supported APIs and required parameters first. Do not treat identical wording across runs as a pass criterion even when calling the same model.

Install the required packages in your verification environment with `python -m pip install openai anthropic google-genai` and pin the versions used. Save each example in its own file and run only the one for the SDK you use. Because every snippet calls a real generation method, running them may incur usage charges.

## Call Chat Completions from the OpenAI SDK

Configure the OpenAI client with ZenMux's `/api/v1` base URL. `messages` is an array of objects containing `role` and `content`. Read the output from `choices` and verify that `finish_reason` is `stop` and the text content is non-empty. `max_completion_tokens` caps generation for this model call and should be managed separately from your application's overall token budget.

```python
import json
import os
from openai import OpenAI

client = OpenAI(
    base_url="https://zenmux.ai/api/v1",
    api_key=os.environ["ZENMUX_API_KEY"],
    max_retries=0,
)
r = client.chat.completions.create(
    model="google/gemini-3.1-pro-preview",
    messages=[{"role": "user", "content": "Give a short greeting."}],
    max_completion_tokens=1024,
    stream=False,
)
c = r.choices[0] if r.choices else None
text = c.message.content if c else None
if not c or c.finish_reason != "stop" or not isinstance(text, str) or not text.strip():
    raise RuntimeError("Incomplete text response")
print(json.dumps({"model": r.model, "finish_reason": c.finish_reason,
"text": text}, ensure_ascii=False))
```

ZenMux's OpenAI endpoint also supports the Responses API via `client.responses.create`, which reads output text differently from Chat Completions. Verify each API surface and tool feature your application uses and record the results separately.

## Preserve the Messages Format in the Anthropic SDK

Connect the Anthropic SDK to ZenMux's [Messages endpoint](https://zenmux.ai/docs/api/anthropic/create-messages.html). Because the SDK appends `/v1/messages` and required headers automatically, set the client base URL to `/api/anthropic`. Specify `max_tokens` and extract `text` blocks from the `content` array.

```python
import json
import os
from anthropic import Anthropic

client = Anthropic(
    base_url="https://zenmux.ai/api/anthropic",
    api_key=os.environ["ZENMUX_API_KEY"],
    max_retries=0,
)
r = client.messages.create(
    model="google/gemini-3.1-pro-preview",
    max_tokens=1024,
    messages=[{"role": "user", "content": "Give a short greeting."}],
)
text = "".join(b.text for b in r.content if b.type == "text")
if r.stop_reason != "end_turn" or not text.strip():
    raise RuntimeError("Incomplete text response")
print(json.dumps({"model": r.model, "stop_reason": r.stop_reason,
"text": text}, ensure_ascii=False))
```

Keep the Anthropic format when using `system` instructions or tools on ZenMux as well. Place `system` at the top level of the Messages API payload, and when tool calls are returned, verify the pairing between `tool_use` and `tool_result`. Because the `end_turn` check above is written for short text generation, update stop-reason handling accordingly when adopting tool use.

## Connect the Google GenAI SDK to the Vertex AI-Compatible API

When connecting the Google GenAI SDK to ZenMux's [Generate Content](https://zenmux.ai/docs/api/vertexai/generate-content.html) API, specify `vertexai=True`, `api_version="v1"`, and the custom `base_url`, and pass your ZenMux key. Authentication and billing are handled through your ZenMux account; manage any direct Google keys and existing contracts separately.

```python
import json
import os
from google import genai
from google.genai import types

client = genai.Client(
    api_key=os.environ["ZENMUX_API_KEY"],
    vertexai=True,
    http_options=types.HttpOptions(
        api_version="v1",
        base_url="https://zenmux.ai/api/vertex-ai",
    ),
)
r = client.models.generate_content(
    model="google/gemini-3.1-pro-preview",
    contents="Give a short greeting.",
    config=types.GenerateContentConfig(max_output_tokens=1024),
)
candidate = r.candidates[0] if r.candidates else None
reason = candidate.finish_reason if candidate else None
finish = getattr(reason, "name", str(reason))
text = r.text
if finish != "STOP" or not text or not text.strip():
    raise RuntimeError("Incomplete text response")
print(json.dumps({"model_version": r.model_version,
"finish_reason": finish, "text": text}, ensure_ascii=False))
```

HTTP requests on this ZenMux path follow the structure `/api/vertex-ai/v1/publishers/{provider}/models/{model}:generateContent`. For `google/gemini-3.1-pro-preview`, `provider` is `google` and `model` is `gemini-3.1-pro-preview`. Because the SDK constructs this path automatically, do not append `publishers/...` to `base_url` manually.

## Verify Protocol Conversion Feature by Feature

ZenMux [Protocol Conversion](https://zenmux.ai/docs/api/protocol-conversion.html) maps request fields across formats. `max_tokens` in Messages maps to `max_completion_tokens` in Chat Completions and `maxOutputTokens` in Gemini. When converting from Chat Completions to Messages, `seed` and `logprobs` are not converted, so decide separately how to implement any business behavior that depends on them.

Once basic connectivity to ZenMux is verified, add the features your app relies on—`system` instructions, multi-turn history, structured outputs, tool calling, and image inputs—one by one. Test each feature against your target model and protocol combination. For streaming, also test mid-stream interruptions so partial chunks are never saved as a complete response.

## Separate What to Migrate from LiteLLM Config Files

When migrating to ZenMux, break down `model_list`, `router_settings`, `litellm_settings`, and `general_settings` in your LiteLLM YAML config and decide where each responsibility belongs. Map custom `model_name` aliases to target model IDs and replace virtual keys with ZenMux keys. Clarify which layer owns retries, cooldowns, callbacks, caching, and team budgets. For apps calling `litellm.completion()`, update those call sites to use the target SDK as well.

Separate ZenMux connection settings from business logic, and review endpoint URLs, keys, model mappings, and response parsing as a single cohesive change. Even when keeping your existing SDKs, verify each middleware feature independently and keep a workload on its legacy path until every requirement is met.

## Check Responses and Logs Before Expanding Scope

After running each example, record the requested model ID, returned identifier, stop/finish reason, SDK version, and execution timestamp. Because `model` in OpenAI/Anthropic and `model_version` in Google responses may not follow identical string formatting, store the raw returned values rather than enforcing uniform string equality. Filter [Request Logs](https://zenmux.ai/docs/guide/observability/logs.html) by time, key, and model to verify which provider served the request.

Log `error.type` and the request ID for any failures returned by ZenMux to distinguish auth issues, unsupported APIs, invalid parameters, and rate limits. Application- and SDK-level exception handling remains necessary after migration. Separate initial connectivity verification from operational evaluation of whether reliability improved over your previous setup.

## Tie Per-SDK Connection Checks to Migration Readiness

- Connection: Pair the ZenMux base URL, auth mechanism, and full model ID for each SDK.
- Response: Parse stop status, text, and model identifiers in each SDK's native shape and verify exception handling.
- Business features: Treat tools, structured outputs, streaming, and legacy middleware features as individual acceptance criteria.

## Summary

Migrate to ZenMux by verifying the endpoint, authentication, model ID, and response handling for each SDK. While keeping your existing SDKs, map legacy LiteLLM capabilities individually and roll over workloads incrementally once each meets your business requirements.

## Frequently Asked Questions

### Do we need to delete LiteLLM model aliases after moving to ZenMux?

You can keep your existing internal names in application code. Maintain the mapping between those internal names and ZenMux's full model IDs in your application and include that mapping table in code review. For example, a support app can keep `support-chat` internally and map it to the target ZenMux model ID. When updating mappings, check fallback models and allowed-model lists as well so you don't switch only the primary model while leaving legacy routes behind.

### Are ZenMux's 3 endpoints also identical for image and video generation?

The examples here cover non-streaming text generation only. For image and video generation, select the supported models, generation APIs, and input/output schemas separately and verify connectivity for those workflows. Account management stays unified after text verification, while media request payloads, job polling, and asset retrieval must be implemented per workflow. Verify final file retrieval on a minimal example before adding extra parameters.

### Should we upgrade SDKs at the same time as migrating to ZenMux?

Record your current SDK versions first and manage ZenMux connection changes separately from SDK upgrades. If an upgrade is needed, pin dependencies and re-verify response parsing with the same inputs. Keeping endpoint/auth/model changes separate from dependency bumps makes root-cause isolation much easier. Confirm both normal requests and error handling before expanding migration scope, and keep a rollback path to your previous route.

### Do all models support the same features through ZenMux's compatible endpoints?

Compatible endpoints accept each SDK's request format, but feature availability depends on the specific model and protocol combination. Run the non-streaming text example first, then validate tools, structured outputs, and streaming individually.

### Are LiteLLM callbacks and caches carried over to ZenMux automatically?

Treat LiteLLM callbacks, caches, and external tracing as separate migration items from ZenMux connectivity. Identify what each capability handles—usage tracking, auditing, or response reuse—and decide where it will live in the new architecture. Verify application response caching and model prompt caching separately, and keep affected workloads on the existing path until required behavior is confirmed.
