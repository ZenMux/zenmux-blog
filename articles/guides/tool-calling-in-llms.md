---
title: "Tool Calling: How LLMs Call Functions, APIs, and Tools"
slug: "tool-calling-in-llms"
description: "Tool calling lets an LLM request a function call that your code runs. Learn the loop, schemas, parallel calls, error handling, and a code example."
category: Tutorials
---

Tool calling lets a language model ask your application to run a function. The model returns a function name and JSON arguments. Your code executes the call and sends the result back. The model then writes its final answer. The model never runs anything itself.

This guide covers the loop, tool schemas, parallel calls, provider differences, local models, error handling, and a ZenMux code example.

## Key takeaways

- “Tool calling,” “function calling,” and “tool use” name the same mechanism. Structured outputs are different: no external function runs.
- The loop has five steps: send tools with the request, receive a tool call, run it in your code, send the result back, receive the final answer.
- A tool definition needs a name, a description, and a JSON Schema for parameters. The description is what the model reads to choose the tool.
- Models can return several tool calls in one turn. Match every result to its call ID.
- OpenAI, Anthropic, and Google use different field names. We accept all three formats, plus OpenAI Responses, and convert between them.

## What is tool calling?

Tool calling is a capability that lets an LLM return a structured request to invoke an external function or API instead of plain text. Your application executes the request and returns the output to the model.

Take the prompt “What’s the weather in Tokyo right now?” Without tools, the model can only answer from training data. With a `get_weather` tool, it returns a call with **{"city": "Tokyo"}**. Your code queries a weather API, passes back the live result, and the model answers from it.

Execution stays in your application. That keeps validation, permissions, and side effects under your control. OpenAI’s and Anthropic’s docs describe the same split: the model only produces the call, and your code decides whether to run it.

## Tool calling vs function calling vs structured outputs

“Function calling” is the older term. OpenAI introduced it on June 13, 2023 (per OpenAI’s function calling announcement). OpenAI’s current docs describe function calling as “also known as tool calling,” and Anthropic’s docs call it tool use. The mechanism is the same. “Tool” is the broader label: a function is one kind of tool, defined by a JSON Schema.

Structured outputs are a different feature. They constrain the model’s own reply to a JSON Schema. No function runs and no external system is called.

- **Tool calling:** the model requests an action or data lookup. Your code runs it and returns the result.
- **Structured outputs:** the model’s answer follows a schema you supply.
- **JSON mode:** the model returns valid JSON, with no guarantee it matches a particular schema.

Choose tool calling when the model needs to act on external state. Choose structured outputs when you only need the reply in a fixed shape, and weigh [structured outputs against JSON mode](/blog/structured-outputs-vs-json-mode-which-to-choose) by how strictly the schema must hold.

## How tool calling works: the request/response loop

The [tool calling workflow](/docs/guide/advanced/tool-calls.html) is a multi-turn conversation between your application and the model, in five steps:

- **Send a request with tools.** Include the tool definitions alongside the user message.
- **Receive a tool call.** The response arrives with **`finish_reason`: "`tool_calls`"** on OpenAI Chat Completions, or **`stop_reason`: "`tool_use`"** on Anthropic Messages.
- **Execute the call.** Parse the arguments and run the matching function in your code.
- **Send the result back.** Append the assistant turn that contained the call, then your tool output, and make a second request.
- **Receive the final response.** The model answers, or returns more tool calls.

Every round trip extends the message history. The model sees the original user turn, its own tool call, and your tool result, in that order. Tool definitions count toward the context limit and are billed as prompt tokens, so keep the tool list short.

## Defining a tool with JSON Schema

A function tool has five fields in the OpenAI Chat Completions format:

| Field | Purpose |
|---|---|
| type | Always "function" |
| function.name | The exact string the model returns when it calls the tool |
| function.description | When and how to use the tool |
| function.parameters | JSON Schema for the arguments: types, required fields, enums |
| function.strict | Optional. Enforces schema adherence in the generated call |

Write the description as plain declarative sentences: what the tool does, and when to use it. A vague description leads to the wrong tool or malformed arguments. Use **enum** to restrict values and **required** to list the arguments the model must supply.

For stricter guarantees, set **strict: true**. On ZenMux, strict mode is available for OpenAI-format and Anthropic tools, and Google’s Vertex AI format offers a VALIDATED function-calling mode (preview). Support depends on the model, so check the model page.

Use `tool_choice` to control behavior. **auto** is the default: the model calls zero, one, or several tools. **required** forces at least one call. **none** blocks tool calls. You can also restrict a request to a subset of your tools.

## Parallel and sequential tool calls

Models can request several calls in one assistant message (parallel) or issue calls across turns, using each result to decide the next step (sequential).

- **Parallel:** each call has its own ID. Run them in any order, then return one result per call, tagged with the matching ID. On Anthropic, all `tool_result` blocks go in a single user message. On Gemini’s generateContent format, send all **functionResponse** parts together.
- **Sequential:** the model calls one tool, reads the result, then calls another.
- **Opting out:** on OpenAI, **`parallel_tool_calls`: false** limits a response to zero or one call (per OpenAI’s function calling guide, December 2026). Anthropic uses `disable_parallel_tool_use` inside `tool_choice`.

Two common mistakes in parallel calls: a result with no matching ID, and results attached to the wrong call. Always map results back to the originating ID before appending.

## Tool calling code example through ZenMux

This example uses the OpenAI SDK against our OpenAI-compatible endpoint and follows the Chat Completions pattern in our Tool Calling docs. Models are addressed as **provider/model-name**. Here the model is [openai/gpt-5.6-terra](/openai/gpt-5.6-terra). Create a key by following the [quickstart](/docs/guide/quickstart.html).

### Step 1: Define the tool

```
import json
from openai import OpenAI

client = OpenAI(base_url="https://zenmux.ai/api/v1", api_key="<ZENMUX_API_KEY>")
MODEL = "openai/gpt-5.6-terra"

def get_weather(city, unit="celsius"):
    return {"city": city, "temp": 22, "unit": unit, "condition": "Sunny"} # replace with a real API call

tools = [{
    "type": "function",
    "function": {
        "name": "get_weather",
        "description": "Return the current weather for a city. Use when the user asks about current conditions.",
        "parameters": {
            "type": "object",
            "properties": {
                "city": {"type": "string", "description": "City name, e.g. Tokyo"},
                "unit": {"type": "string", "enum": ["celsius", "fahrenheit"]}
            },
            "required": ["city"]
        }
    }
}]
```

### Step 2: Send the first request

```
messages = [{"role": "user", "content": "What's the weather in Tokyo?"}]
resp = client.chat.completions.create(model=MODEL, messages=messages, tools=tools)
msg = resp.choices[0].message
```

If the model needs the tool, **msg.tool_calls** holds one or more calls. If it can answer directly, `tool_calls` is empty or **None**, and **msg.content** holds the reply.

### Step 3: Run the function and return the result

```
messages.append(msg.model_dump(exclude_none=True)) # keep the assistant turn with its tool_calls
for call in msg.tool_calls or []:
    args = json.loads(call.function.arguments)
    messages.append({
        "role": "tool",
        "tool_call_id": call.id, # must match the call it answers
        "name": call.function.name,
        "content": json.dumps(get_weather(**args)),
    })
```

### Step 4: Get the final answer

```
final = client.chat.completions.create(model=MODEL, messages=messages, tools=tools)
print(final.choices[0].message.content)
```

The final message is plain text built from your tool output, for example a sentence stating the weather in Tokyo. The `tool_call_id` on the tool message must match the ID the model issued.

To try another model, change the **MODEL** string. Pick one that supports tool calling; protocol conversion maps request fields but does not guarantee every model supports the capability. Check the supported parameters on each model page in the [model catalog](/models). The full parameter list is in our Create a Chat Completion reference.

**Reasoning models:** the final request must include the model’s tool call content together with your tool output. If a response carries `reasoning_details`, pass them back unchanged; our Create a Chat Completion reference requires this for multi-turn tool calling with reasoning enabled.

## Tool calling across providers

OpenAI, Anthropic, and Google all support tool calling, but request and response shapes differ. We serve four protocols from one account and API key. This table shows how each one expresses tools:

| Protocol | Schema field | Tool call signal | Result field | Forced call |
|---|---|---|---|---|
| OpenAI Chat Completions | parameters | `tool_calls` | tool role message | `tool_choice` |
| OpenAI Responses | parameters | `function_call` item | `function_call_output` | `tool_choice` |
| Anthropic Messages | `input_schema` | `tool_use` block | `tool_result` block | `tool_choice` |
| Google Vertex AI (Gemini) | parameters inside functionDeclarations | functionCall part | functionResponse part | functionCallingConfig |

Field names follow our Tool Calling docs and the OpenAI, Anthropic, and Google Vertex AI docs. Tool call IDs are `tool_call_id` on OpenAI, `tool_use_id` on Anthropic, and name-matched **functionResponse** parts on Gemini’s generateContent and Vertex AI format.

The base URLs are **https://zenmux.ai/api/v1** for OpenAI formats, **https://zenmux.ai/api/anthropic** for Anthropic Messages, and **https://zenmux.ai/api/vertex-ai** for Google. Use your existing SDK and change the base URL and key. Each protocol has its own reference page in our API docs: Create a Message, OpenAI Responses, and Generate Content.

**OpenAI:** the docs state that GPT-6 Astra and GPT-6.1 Sol require the Responses API for tool calling. For those models, send tool requests to our Responses endpoint, which uses the same base URL and key; existing Chat Completions code needs a [migration to the Responses API](/blog/openai-responses-api-vs-chat-completions-a-practical-migration-guide).

**Google:** the current Gemini API docs recommend the Interactions API for new projects and describe generateContent as legacy but fully supported; there, calls arrive as `function_call` steps and results go back as `function_result` inputs. Our Tool Calling docs show Google models in the Vertex AI format, which the table above follows. Our native Interactions endpoint passes **tools** through to the provider.

**DeepSeek:** its API follows the OpenAI Chat Completions format, per its Tool Calls docs, so OpenAI-style requests carry over.

We also handle [protocol conversion](/docs/api/protocol-conversion.html) across all four protocols. Function tools and `tool_choice` map between all four. Gemini does not support the `parallel_tool_calls` field, so it is not converted.

## Running tool-calling models locally with Ollama and Gemma

Ollama runs open models on your own hardware and exposes an OpenAI-compatible endpoint at **http://localhost:11434/v1**. Clients need an API key value, but Ollama ignores it (per Ollama’s OpenAI compatibility docs, December 2026).

As of December 2026, Ollama’s library tags Gemma 4 (E2B, E4B, 12B, 26B, 31B), FunctionGemma (270M), and the Qwen3 family as tool-capable. Gemma 3 is not tagged for tools. Pull a model with one command, for example **ollama pull gemma4:e4b**.

Ollama’s **/v1/chat/completions** endpoint accepts **tools** but not `tool_choice`. Test parallel calls on the model you choose; support depends on the model, not the runtime.

Local tool calling fits three cases: data that cannot leave your network, offline environments, and workloads where per-token fees add up. The trade-offs are your hardware and model size. Smaller models have smaller context windows and may select tools less reliably, so evaluate before production. If you want Gemma 4 without running it yourself, Gemma 4 31B IT is available on ZenMux; its model page describes native tool calling.

## Error handling and reliability

Treat model output as untrusted input. Return failures to the model as tool results instead of crashing the loop.

- **Validate arguments** against the JSON Schema before executing: types, required fields, enum values.
- **Return errors as tool results.** Results are strings, and their content is up to you (JSON, error text, plain text). The model reads them and can retry.
- **Reject unknown tool names.** If the name does not match a registered tool, return a descriptive error.
- **Set timeouts and bounded retries** for transient failures, then return the failure to the model.
- **Be specific.** An error such as “missing required parameter: city” lets the model correct the call.

If a tool returns nothing, send a short status such as "success". On ZenMux, [request logs](/docs/guide/observability/logs.html) show the full request and response for each call, including tool inputs and outputs, with finish reason, tokens, and latency. Our insurance compensation docs describe how cases for unsatisfactory content and high latency appear in your console.

## Common use cases

- **Data retrieval:** query databases, search indexes, or internal APIs at request time.
- **API actions:** the model builds the payload; your tool performs the write.
- **Calculation and code execution:** offload exact arithmetic and conversions to deterministic code.
- **Retrieval-augmented generation:** expose a vector search as a tool so the model fetches passages mid-answer.

## Tool calling and AI agents

Agents are tool calling in a loop. The model reasons about the task, calls a tool, reads the result, and repeats until the goal is met. Without tools, a model returns text. With them, it can read live data and trigger actions in your systems.

Tool definitions can come from your own code or from MCP servers, which [differ from direct API integration](/blog/mcp-vs-api-key-differences-explained) in how tools are discovered and authorized. We handle model inference; your host and servers handle tool discovery, permissions, and execution.

## Where to go next

Schemas define the interface. The loop executes it. Agents chain executions into workflows. To call OpenAI, Anthropic, and Google models with the same tool-calling code, you need one account and one API key; check each model page for tool support. Start with our Tool Calling docs, then pick a model in the catalog.

## Frequently asked questions

### What is tool calling in an LLM?

Tool calling lets an LLM return a structured request to run an external function or API instead of plain text. The model names the function and supplies JSON arguments, your application executes it, and the result goes back for the final answer.

### Is function calling the same as tool calling?

Function calling and tool calling describe the same mechanism. OpenAI’s docs call it “function calling (also known as tool calling),” and Anthropic calls it tool use. In OpenAI’s API, the model returns a function name and JSON arguments, and your code runs it.

### Can you give an example of tool calling?

A weather lookup is a typical example. Asked about Tokyo, the model returns a call to a `get_weather` tool with **{"city": "Tokyo"}**. Your code queries a weather API and sends the result back, and the model writes the answer from it.

### What is the difference between tool calling and structured outputs?

Tool calling triggers an action or lookup outside the model, and your code executes it. Structured outputs only shape the model’s own reply to a JSON Schema, so no function runs.

### Which providers support tool calling, and how do they differ?

OpenAI, Anthropic, and Google all support tool calling, as do open models run through Ollama and APIs such as DeepSeek’s. Field names differ: OpenAI uses **tools**, **parameters**, and `tool_calls`; Anthropic uses `input_schema` with `tool_use` and `tool_result` blocks; Google’s generateContent format uses **functionDeclarations** with **functionCall** and **functionResponse** parts.

### Can I use tool calling through ZenMux?

ZenMux supports tool calling on its OpenAI Chat Completions, OpenAI Responses, Anthropic Messages, and Google Vertex AI protocols, with one account and one API key. Our Tool Calling docs include examples in each format. Support depends on the model, so check the model page.

### What should I do when the model calls a tool that does not exist or sends invalid arguments?

Validate before executing. Return a descriptive error as the tool result so the model can correct itself, or stop the turn and report the failure to the caller.

### Can I run tool calling locally for free?

Ollama runs open models locally with no per-token fees. Its library tags models such as Gemma 4, FunctionGemma, and Qwen3 for tools. Your costs are hardware and electricity, and each model’s license sets its usage terms.
