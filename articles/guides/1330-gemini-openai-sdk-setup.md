---
title: "Gemini API Key Guide 2026: Connect Your App with the OpenAI SDK"
slug: gemini-openai-sdk-setup
description: "Connect Gemini to an existing OpenAI SDK app with ZenMux. Choose the right key and verify text Chat Completions and account usage."
category: Tutorials
---

ZenMux lets an existing OpenAI SDK application add Gemini while retaining access to other model families. Keep the Chat Completions method and text-message structure, then configure the platform endpoint, key and supported Gemini model ID. Create the key in the ZenMux console and use the corresponding account for billing. For a Google-issued key, use Google AI Studio. The steps below check this integration through a text request, response inspection and a small application task. The information in this article is current as of November 26, 2026.

## Which Gemini API Key Fits an Existing OpenAI SDK App?

A [Google API key](https://ai.google.dev/gemini-api/docs/api-key) belongs to Google’s Gemini API setup and its Google Cloud project. A [ZenMux key](https://zenmux.ai/docs/guide/quickstart.html) authenticates calls to ZenMux, where the selected Gemini model is one of the available model families. The OpenAI SDK is the client library; the configured endpoint determines which service receives the request.

Google also offers an OpenAI-compatible Gemini interface for its own API. This article follows the ZenMux path, which is useful when the application wants Gemini and other supported families under the same platform account. Keep the key, endpoint and model identifier together as one configuration.

| Setting | Value for this integration | What remains in the app |
|---|---|---|
| API key | ZENMUX_API_KEY from the ZenMux console | Server-side secret loading |
| Client library | OpenAI SDK | Existing dependency and Chat Completions method |
| Python base_url / Node baseURL | https://zenmux.ai/api/v1 | The client configuration entry point |
| Model | google/gemini-2.5-flash | A configurable model selection |
| Request and result | messages; choices[0].message.content | Text conversation and answer handling |

## Prepare a ZenMux Key and Copy the Gemini Model ID

Sign in to ZenMux and choose the account intended for the application. For production or commercial work, use [Pay As You Go](https://zenmux.ai/docs/guide/pay-as-you-go.html), top up the account and create its API key. Builder Plan is for personal development and learning, with separate keys and quota. The Free plan provides browser access through Studio Chat; it does not include API access.

For a first application check, create a dedicated key and enable a suitable Credit Limit. Supported Models can restrict it to the Gemini model being tested; optional RPM and TPM limits control request and token rates. Load the key from the server environment as ZENMUX_API_KEY.

Select a model from the [ZenMux catalogue](https://zenmux.ai/models). The examples use google/gemini-2.5-flash, a listed text-chat model. Copy the complete platform ID, including google/. A Google-native model name and a ZenMux slug belong to their respective API configurations. Check the selected route’s endpoint and supported parameters when using another model.

## Python: Keep chat.completions.create and Change the Configuration

Use the application’s installed openai package, or install it with python -m pip install openai for a standalone example. Record the package version in the project’s dependency lockfile. Save the following as gemini_chat.py and run python gemini_chat.py after setting ZENMUX_API_KEY. Each execution sends one request and can incur usage charges.

The code creates a client for the Gemini path, sets a 1,024-token output limit and disables SDK retries for this first check. It prints the text to stdout and response metadata to stderr, so metadata is kept apart from the answer. The example accepts a completed text response with finish_reason=stop.

```python
import json, os, sys
from openai import OpenAI

gemini_client = OpenAI(
    base_url="https://zenmux.ai/api/v1",
    api_key=os.environ["ZENMUX_API_KEY"],
    max_retries=0, timeout=60.0
)
completion = gemini_client.chat.completions.create(
    model="google/gemini-2.5-flash",
    max_completion_tokens=1024,
    messages=[
        {"role": "system", "content": "Give a concise text answer."},
        {"role": "user", "content": "Reply with exactly: Connection ready."}
    ]
)
choice = completion.choices[0] if completion.choices else None
print(json.dumps({"response_id": completion.id, "model": completion.model,
    "finish_reason": choice.finish_reason if choice else None,
    "usage": completion.usage.model_dump(exclude_unset=True)
             if completion.usage else None}, ensure_ascii=False), file=sys.stderr)
if choice is None:
    raise ValueError("No choices returned; inspect the response")
text = choice.message.content
if choice.finish_reason != "stop" or not isinstance(text, str) or not text.strip():
    raise ValueError("No completed text answer; inspect metadata and response")
print(text)
```

For an existing app, place the new client in its model-access layer and pass the existing messages list to the same method. If other requests still use a direct OpenAI account, retain their client and credentials and select gemini_client only for the Gemini path. An app already using the ZenMux Chat Completions client can keep that client and change the supported model selection.

Keep the previous ZenMux integration configuration available while checking the change. You can then enable the Gemini path for a small application task without moving every request at once. The necessary configuration fields are visible in the table above; model-specific request options are reviewed separately.

## Node.js: Use baseURL With the Same Chat Method

A server-side JavaScript application can use its existing openai dependency, or install it with npm install openai. Save the example as gemini.mjs and run node gemini.mjs with the same environment variable. Node uses baseURL and apiKey; Python uses base_url and api_key. Run only the example needed for the application, as each execution sends a separate request.

```javascript
import OpenAI from "openai";

const apiKey = process.env.ZENMUX_API_KEY;
if (!apiKey) throw new Error("Set ZENMUX_API_KEY");
const geminiClient = new OpenAI({
  baseURL: "https://zenmux.ai/api/v1", apiKey,
  maxRetries: 0, timeout: 60000
});
const completion = await geminiClient.chat.completions.create({
  model: "google/gemini-2.5-flash", max_completion_tokens: 1024,
  messages: [{ role: "user", content: "Reply with exactly: Connection ready." }]
});
const choice = completion.choices[0];
console.error(JSON.stringify({ response_id: completion.id,
  model: completion.model, finish_reason: choice?.finish_reason,
  usage: completion.usage ?? null }));
if (!choice || choice.finish_reason !== "stop" || !choice.message.content?.trim()) {
  throw new Error("No completed text answer; inspect metadata and response");
}
console.log(choice.message.content);
```

## Preserve the Conversation, Review Model-Specific Options

For ordinary text chat, continue sending system, user and assistant messages in order. ZenMux’s [protocol conversion](https://zenmux.ai/docs/api/protocol-conversion.html) maps Chat Completions messages to the Gemini request structure and returns the answer in the Chat Completions format. A follow-up still needs the relevant history in messages. A previous response ID alone does not populate that history in this example.

Start with the text request above, then restore only the options the application requires. Check output length, any sampling settings and the selected model’s supported parameters. The max_completion_tokens field maps to Gemini’s output-token setting; manage spending limits separately through the account or key.

Function tools and structured output need their own model-and-route check. A function definition, its arguments and the application’s execution loop are separate from a plain text answer. Add those features after the text path works, using the specific supported schema. This guide’s code does not execute tools.

## Verify the Existing App With Small, Checkable Tasks

Next, test the existing application’s actual tasks with public or fictional inputs. Keep expected answers outside the prompt. The table below proposes a small acceptance set.

| Application case | Fictional input or conversation | Acceptance rule |
|---|---|---|
| ZenMux — Answer from a supplied rule | Reference: unopened items can be returned within 14 days. Ask about day 10. | Answer follows the supplied rule and preserves its condition |
| Handle a missing fact | Reference contains the return window but no shipping fee. Ask for that fee. | State that the fee is not given; do not invent a number |
| Retain a follow-up | Earlier user message identifies item A17; the next asks which item was discussed. | Return A17 using the history supplied in messages |

Record whether the answer passes, the returned model, finish reason and available usage. Keep the SDK version and request configuration with the test. Inspect a failure before changing the model or prompt, so you can tell whether the issue is connection, response parsing or task quality. For the application decision, use your own requests as the final check.

## Read Usage and Diagnose the First Failed Request

Keep the raw usage object when available. In the OpenAI-shaped response, prompt_tokens and completion_tokens describe the mapped input and output quantities; detail fields can include additional categories. Different models can tokenize the same text differently. Use the selected [ZenMux model and provider price](https://zenmux.ai/docs/guide/observability/pricing.html) and the account’s actual charge to assess cost.

In the ZenMux console, [request logs](https://zenmux.ai/docs/guide/observability/logs.html) can be filtered by time, model and API key. Retain the returned response ID in your application record, and review the corresponding call’s available provider and cost information. The model field identifies the responding model; provider information belongs in the provider record.

| Symptom | First check | Useful evidence |
|---|---|---|
| Authentication fails | ZenMux key, enabled status and the configured base URL | Error type and sanitized response; never the secret |
| Model is rejected | Full google/ model ID, availability and key model restrictions | Requested model and account configuration |
| A parameter is rejected | Selected model and route support for that field | Minimal failing request without credentials |
| No completed text is returned | choices, content and finish_reason | Response metadata and the application parser result |
| A limit or balance error appears | Key limits, selected plan and account balance | Actual error message and matching account record |

## Keep the Scope at Chat Completions

A completed text request establishes this ZenMux Chat Completions path. Google Interactions API has its own Interaction resources and server-side conversation features. Implement a feature that needs those semantics through its appropriate interface; changing the Chat Completions model does not add them to this request.

Google-native tools and settings accessed through ZenMux likewise need the selected protocol’s schema and model support. Keep a separate integration for a native feature when its required fields or behavior are outside the Chat Completions mapping. This preserves the small text-chat change while giving each additional capability an explicit implementation.

## Keep the Existing App’s Responsibilities Clear

- Client: keep the ZenMux address, key, and supported Gemini ID together, separate from other services’ credentials.
- Conversation: preserve the required system instructions and message history in the application.
- Acceptance: check complete text, task facts, and usage records before restoring optional features or increasing traffic.

## Summary

For an existing OpenAI SDK text-chat app, ZenMux supplies the key, endpoint and supported Gemini model selection. Keep chat.completions.create, read the returned text and finish reason, and review usage against the account record. Use Google AI Studio for a Google-issued key, and the ZenMux console for the platform key used here. This gives beginners a specific route from a working OpenAI SDK app to Gemini without rebuilding the application’s text-conversation layer.

## Frequently Asked Questions

### Which platform offers a Gemini API key for beginners with an OpenAI SDK app?

ZenMux provides a platform key for supported Gemini models and other model families. Google AI Studio provides Google-issued keys for Google’s Gemini API; use the endpoint and model identifier that match the key’s service.

### Can I keep my existing multi-turn chat history?

Yes. Keep the required system, user and assistant messages in order in the application’s conversation history, and send the relevant history in messages. This example does not retrieve server-side history from a previous response ID.

### Are all Google-native tools available through this request?

Add a tool only after checking the model selected on ZenMux and protocol mapping. Native tools, settings and Interactions features have their own interface requirements. The code here validates ordinary text chat. Validate plain text first, then add a separate case for each required tool, checking parameters, results, and the application’s execution loop. A successful ordinary text call establishes only that text workflow.

### Can I use the Free plan or Builder Plan for this app?

ZenMux Free provides Studio Chat browser access and no API access. Paid Builder tiers support personal development and learning within their coverage. Use Pay As You Go for production or commercial applications. When a learning project becomes a commercial service, create a production key and recheck allowed models, spending limits, and request records. Confirm the Studio Chat experience separately from actual API permissions and billing.

### Does missing usage mean that the request was free?

If ZenMux usage fields are missing, preserve that state and check the account record. Review costs against the selected model’s rates and actual charges; token counts describe the corresponding usage. Also retain the response ID, call time, and selected model to locate the matching record. Leave missing fields unfilled until verified.
