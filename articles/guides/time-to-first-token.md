---
title: "Time to First Token (TTFT): What It Is, How to Measure It, and How to Reduce It"
slug: "time-to-first-token"
description: "Time to first token (TTFT) is the LLM latency users feel first. Learn how to measure it, what drives it, and how to reduce it."
category: Tutorials
---

Time to first token (TTFT) is the delay between sending a request to a language model and receiving the first token of its answer. It is the part of LLM latency users notice first: the silence before any text appears.

This guide defines TTFT, shows how to measure it, explains what drives it, and lists the levers that reduce it, with the data we expose on ZenMux.

## Key takeaways

- TTFT is the time from request dispatch to the first streamed token. It includes network transit, queueing, and prompt prefill.
- Prefill, where the model processes the whole prompt before it writes anything, is the main driver. Longer prompts mean a longer wait.
- TTFT can only be measured cleanly with streaming enabled. Report percentiles (p50, p95), not a single run.
- TTFT, ITL, TPOT, throughput, and end-to-end latency each measure a different phase. Track them separately.
- The main levers are shorter prompts, cached prefixes, a right-sized model, and a provider with lower first-token latency.

## What is time to first token (TTFT)?

LLM latency is the delay between a request and a usable response, and it has several parts. TTFT is the first: the elapsed time between sending a request and receiving the first output token. It is distinct from total generation time, which covers the complete response.

Four stages sit inside that interval:

- **Network transit.** The request travels from the client to the inference server.
- **Queue wait.** The server holds the request until capacity is free.
- **Prefill.** The model processes the entire input prompt and builds the key-value (KV) cache.
- **First token emission.** The model produces the first output token, which ends the TTFT interval.

Everything after that point is streaming, and a separate metric, inter-token latency, describes its pace. TTFT is user-facing: a long TTFT makes a chat interface feel stalled even when total throughput is strong.

## Prefill vs. decode: why TTFT reflects prefill

Before the model emits a single output token, it reads every token in the prompt. This is the prefill phase. It processes prompt tokens in parallel and stores each token's key and value vectors across the attention layers. Prefill work grows at least linearly with prompt length, and faster at very long context, where attention cost grows quadratically.

The decode phase starts after prefill. The model generates output tokens one at a time, and each new token depends on the ones before it. Decode pace sets tokens per second, not TTFT.

| Characteristic | Prefill phase | Decode phase |
|---|---|---|
| Input processed | All prompt tokens, in parallel | One token at a time |
| Output produced | KV cache, then the first token | One new token per step |
| Scales with | Prompt length | Output length |
| Governs | TTFT | Inter-token latency and throughput |

TTFT is the silent wait. Decode is the visible stream.

## How to measure time to first token

TTFT is the wall-clock interval from the moment a client sends a request to the moment the first streamed chunk arrives. That only works when [streaming](/docs/guide/advanced/streaming.html) is on. Without it, the endpoint returns the full completion in one payload and the first-token boundary disappears.

This example records client-side TTFT through our OpenAI-compatible endpoint:

```
import time
from openai import OpenAI

client = OpenAI(base_url="https://zenmux.ai/api/v1", api_key="<ZENMUX_API_KEY>")

start = time.perf_counter()
ttft_ms = None

stream = client.chat.completions.create(
    model="openai/gpt-6.2-sol",
    messages=[{"role": "user", "content": "Explain time to first token in two sentences."}],
    stream=True,
)

for chunk in stream:
    if ttft_ms is None and chunk.choices and chunk.choices[0].delta.content:
        ttft_ms = (time.perf_counter() - start) * 1000

print(f"TTFT: {ttft_ms:.0f} ms")
```

Control four variables when you benchmark:

- **Timing origin.** Start the clock immediately before the request is sent, and stop it at the first content chunk.
- **Warm-up.** Discard the first few requests of a session so cold-start effects do not skew the result.
- **Prompt length.** Hold it constant across runs. Prefill cost scales with it.
- **Concurrency.** Record how many requests run at once. Queueing under load raises TTFT independently of model speed.

One run is noisy, so report p50 (the median) and p95. The p95 value is the experience of the slowest 1 in 20 requests; p99 surfaces rarer outliers such as scheduler contention.

Reasoning models add a wrinkle: they may think before the first visible answer token arrives. Decide whether you measure the first token of any kind or the first answer token, and keep that choice fixed.

Client-side timing includes network transit and is what your users experience. Server-side figures isolate the platform. On ZenMux, the Request Details page in [request logs](/docs/guide/observability/logs.html) shows First Token Latency, Generation Time, and Throughput for each call. The [Get generation endpoint](/docs/api/platform/get-generation.html) returns these per-request fields programmatically: **latency** is time to first token in milliseconds, and **generationTime** is the duration from first token to completion. For fleet-level data, the [performance statistics endpoint](/docs/api/platform/statistics-performance.html) ranks the top 10 models by median TTFT, broken down by provider. It needs a Management API key, accepts date ranges up to 30 days, and reports data through the previous day.

## What drives TTFT

Five factors act on TTFT, each at a different layer of the stack.

### Prompt and context length

This is the most direct driver. Every prompt token goes through prefill before the first output token. A system prompt of several thousand tokens adds measurable delay on every request.

### Model size and hardware

Larger models perform more computation per prompt token, and prefill is compute-intensive. The same model also runs on different hardware at different providers, which is why one model can show different first-token times across providers.

### Cold starts

A cold start happens when a model is not resident in GPU memory at request time. Loading a large model adds seconds, not milliseconds. Serverless and autoscaled deployments expose this cost most often.

### Queueing and batching

A busy server holds requests before prefill starts. Continuous batching adds new requests to the running batch between decode steps, but each new request still has to finish its own prefill before it can emit a token. With no spare capacity, queueing delay turns directly into TTFT.

### Network and routing

Client-observed TTFT includes network time on the request path and the response path. Distance to the inference endpoint and each extra hop add round-trip overhead on every request, regardless of model speed.

## TTFT vs. ITL, TPOT, throughput, and end-to-end latency

These metrics describe different stages of LLM latency. TTFT covers the wait before the first token. The rest cover what happens during and after generation.

| Metric | What it measures | Phase it reflects | Matters most for |
|---|---|---|---|
| TTFT | Request sent to first token received | Queue and prefill | Chat, streaming UIs, voice |
| ITL (inter-token latency) | Gap between consecutive output tokens | Decode | Long answers read as they stream |
| TPOT (time per output token) | Average decode time per output token | Decode | Long-form and code generation |
| Throughput (tokens/sec) | Output tokens generated per second | Decode and system capacity | High-volume pipelines |
| End-to-end latency | Request sent to final token | Prefill and full decode | Non-streaming calls, timeouts |

Tools define ITL and TPOT slightly differently, and some use them interchangeably, so check the definition before comparing numbers. A response with low TTFT and high ITL starts fast and finishes slowly. One with high TTFT and low ITL feels blocked, then fluid. Interactive applications optimize TTFT first; bulk pipelines optimize throughput and TPOT.

## Why TTFT matters for user experience

Users judge an application by how soon it starts replying, not by when it finishes. General interface-latency guidance, such as Jakob Nielsen's response-time limits, treats about 0.1 seconds as instant and about 1 second as the limit of uninterrupted flow. These figures are not LLM-specific, and no standard sets a TTFT target. Set yours from the product requirement and your measured p50 and p95.

Streaming raises the stakes for the first token. Once it lands, the user reads while the model keeps generating, so total generation time fades into the background. TTFT decides whether that moment arrives quickly.

- **Chat:** the first token confirms the request was received.
- **Autocomplete:** a suggestion that arrives after the user keeps typing is useless.
- **Voice:** tokens become audio, so a slow first token is an audible pause.
- **Agents:** each sequential model call pays its own first-token wait, so a small per-call delay multiplies across a workflow.

## How to reduce TTFT

Six levers cut first-token latency. Each targets a stage of the interval above.

### 1. Trim the prompt

Prefill work scales with prompt tokens. Remove redundant instructions, truncate old conversation history, and summarize long documents before you send them.

### 2. Cache repeated context

System prompts, RAG preambles, and few-shot examples are repeated on every call, which makes them the best targets for [prompt caching](/docs/guide/advanced/prompt-cache.html). A cache hit lets the provider reuse a stored prefix instead of reprocessing it. On ZenMux, OpenAI, DeepSeek, Grok, Gemini, and Qwen series models cache implicitly. Claude models use the `cache_control` parameter, or you can send the **`X-ZenMux-Prompt-Cache`: on** header to have us add a breakpoint for Claude calls made through the OpenAI Chat Completions or Responses API. Put stable content first and variable content last, and keep the prefix identical between requests. Minimum cacheable lengths vary by model. Prompt caching reuses a computed prefix, while [semantic caching](/blog/semantic-caching-vs-prompt-caching-key-differences) returns stored answers for similar prompts, and the two solve different problems.

### 3. Right-size the model

A smaller model does less work per prompt token. Test a compact model against a frontier model on your own task before you assume you need the larger one.

### 4. Control concurrency and batching

If you serve a model yourself, tune batch size against request arrival rate: too large and new requests wait for a slot, too small and the GPU idles. If you call a hosted API, smooth traffic bursts so requests do not queue.

### 5. Avoid cold starts

In self-hosted and serverless setups, keep a minimum number of warm replicas so weights stay loaded in GPU memory.

### 6. Choose the provider

The same model is served by several providers, and their first-token latency differs. Model pages on ZenMux list each provider with a Latency column. By default, [provider routing](/docs/guide/advanced/provider-routing.html) orders providers by first-token latency and switches to another provider if one is unavailable. To control it, set `provider.routing` to type **priority** with `primary_factor` set to **latency**, or pin a provider with the **model:provider** suffix. Request logs then show which provider served each call.

## TTFT across models and providers on ZenMux

TTFT depends on the model, the provider, prompt length, and load, so published figures are a starting point, not a guarantee. The figures below are taken from the [model pages](/models) on ZenMux. They are median time to first token on live gateway traffic, and they move over time.

| Model | Provider | Latency shown |
|---|---|---|
| [Claude Opus 5.5](/anthropic/claude-opus-5.5) | Anthropic | 1.89 s |
| GPT-6.2 Sol | OpenAI | 1.25 s |
| GPT-6.2 Sol | Azure | 3.49 s |
| GPT-6.2 Astra | OpenAI | 0.83 s |
| GPT-6.2 Astra | Azure | 2.12 s |
| DeepSeek V4.1 Flash | DeepSeek | 1.05 s |
| DeepSeek V4.1 Flash | NovitaAI | 1.22 s |
| DeepSeek V4.1 Flash | TencentCloud | 3.72 s |
| DeepSeek V4.1 Flash | Alibaba Cloud | 3.86 s |
| DeepSeek V4.1 Flash | Baidu | 5.62 s |

Two patterns stand out. The same model can differ by a factor of two or more across providers: GPT-6.2 Sol shows 1.25 s on OpenAI and 3.49 s on Azure, and DeepSeek V4.1 Flash ranges from 1.05 s to 5.62 s across five providers. And latency does not follow model tier on its own: the higher-priced GPT-6.2 Astra shows a shorter first-token time on OpenAI (0.83 s) than GPT-6.2 Sol (1.25 s). Measure your own workload instead of assuming.

Benchmarks, including these, usually measure at a fixed prompt length under moderate load. Production TTFT rises with concurrency and long prompts, so treat a published figure as a lower bound. [Free tools that compare AI model performance](/blog/free-ai-model-comparison-measures) also define timing metrics differently, so check what each one measures before you compare numbers across them.

## How to monitor TTFT in production

Treat TTFT as a metric tracked across real traffic, not a one-off test.

- **Capture it at the client or gateway.** Record dispatch and first-chunk timestamps for every request so network overhead is included.
- **Track percentiles, not averages.** Averages hide tail latency. A p99 spike points to cold starts or queue saturation.
- **Segment.** Break TTFT down by model, provider, prompt-length bucket, and region, so one aggregate does not hide a degrading workload.
- **Alert on p95 and p99.** A sustained rise above baseline signals batching pressure or cold-start patterns, which need different fixes.
- **Load-test before launch.** Run representative concurrency, because single-request benchmarks understate production TTFT.

## Frequently asked questions

### What is time to first token (TTFT) in an LLM?

Time to first token (TTFT) is the time between sending a request to a language model and receiving the first token of its response. It covers network transit, queueing, and prompt prefill, and it is the main latency signal for streaming chat and agent applications.

### Why is time to first token important?

TTFT sets how quickly an application appears to respond. Once the first token arrives, users can start reading while generation continues, so a short TTFT makes streaming interfaces feel responsive. In agent workflows, each sequential model call adds its own first-token wait to the total.

### How do you measure time to first token?

Enable streaming, record a timestamp just before sending the request, and record another when the first content chunk arrives. The difference is client-side TTFT. Repeat it across many requests and report p50 and p95. On ZenMux, request logs and the Get generation endpoint also report first-token latency.

### How do you reduce time to first token?

Shorten the prompt, place stable content first so prompt caching can reuse it, choose a model sized for the task, and pick a provider with lower first-token latency. On ZenMux, you can set provider routing to prioritize latency or pin a provider with a suffix on the model name.

### What is the difference between TPOT and ITL?

TPOT (time per output token) is the average time to generate each output token across a response. ITL (inter-token latency) is the gap between consecutive tokens, so it can be examined per token or as a distribution. Some tools use the terms interchangeably, so check each tool's definition.

### Which LLM has the lowest latency?

No single model is always lowest, because first-token latency depends on the provider, prompt length, load, and region. On ZenMux, each model page lists latency per provider, so you can compare candidates for the same model and then test them with your own prompts.

### Can prompt caching lower time to first token?

Prompt caching can lower TTFT because the provider reuses a stored prefix instead of reprocessing it during prefill. A cache hit needs an identical prefix, so place stable content such as system instructions first. Minimum cacheable lengths and the size of the gain vary by model and provider.
