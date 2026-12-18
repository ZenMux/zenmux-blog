---
title: "Fastest LLM: How to Measure Speed and Choose a Model"
slug: "fastest-llm"
description: "The fastest LLM depends on TTFT, tokens per second and provider channel. See live ZenMux latency and throughput data and how to measure speed yourself."
category: Models
---

There is no single fastest LLM. Speed has three parts: time to first token (TTFT), output tokens per second, and end-to-end latency. It also depends on which provider channel serves the model. A model that leads one metric can trail on another.

This guide defines the metrics, shows latency and throughput from our model pages, and explains how to measure speed on your own workload.

## Key takeaways

- LLM speed splits into TTFT, output tokens per second, and end-to-end latency. Choose the metric that matches your workload.
- The same model runs at different speeds on different provider channels. On our [DeepSeek V4.1 Flash page](/deepseek/deepseek-v4.1-flash), five channels range from 51.4 to 171 tokens per second.
- Smaller fast-tier models trade capability for speed. In the Claude 5.5 family, [Haiku](/anthropic/claude-haiku-5.5) shows 190 tokens per second against 123 for Sonnet and 81.6 for Opus on the Anthropic channel.
- Measure on your own prompts: stream the response, record TTFT and tokens per second, repeat, and compare p50 and p95.
- On ZenMux, first-token latency is a key factor in provider selection by default. Set `primary_factor` to latency, throughput or price, and add a fallback model.

## What makes an LLM fast?

Three metrics describe LLM speed. Each answers a different question.

- **Time to first token (TTFT):** the time from sending a request to receiving the first output token. It sets how responsive a chat or voice interface feels.
- **Output tokens per second:** how quickly tokens stream once generation starts. It sets how long a long answer, summary or code block takes to finish.
- **End-to-end latency:** the total time from request to final token. It combines TTFT and generation time, so a model with a fast first token can still finish late on long outputs.

Match the metric to the workload. Real-time chat leans on TTFT. Batch summarization and long-form generation lean on throughput. Agents chain many calls, so they need both: every hop adds its own first-token delay.

Reasoning models add a variable. They can spend time thinking before the first visible token, so TTFT on a reasoning model is not comparable with TTFT on a model that answers directly.

## Fastest LLMs on ZenMux: live latency and throughput

Each model page lists its provider channels with a Latency figure (P50 time to first token on live AI Gateway traffic) and a Throughput figure (P50 tokens per second). The table pulls those figures for recent fast-tier and flagship text models where a channel shows both. The table is sorted by throughput.

| Model | Provider channel | P50 TTFT | P50 throughput (tokens/s) |
|---|---|---|---|
| Claude Haiku 5.5 | Anthropic | 0.71 s | 190 |
| ERNIE-5.5-Flash-Preview | Baidu | 1.8 s | 151 |
| Claude Sonnet 5.5 | Anthropic | 1.05 s | 123 |
| Gemini 3.5 Flash Lite | Google Vertex | 1.24 s | 115 |
| Claude Opus 5.5 | Anthropic | 1.89 s | 81.6 |
| Grok 4.7 | xAI | 1.72 s | 65.6 |
| GLM 5.3 FlashX | BigModel | 2.02 s | 61.1 |
| GPT-6.1 Terra | OpenAI | 0.88 s | 39.5 |
| Tencent Hy4 Flash | TencentCloud | 1.84 s | 19.2 |
| MiniMax M3.1-Flash | MiniMax | 2.81 s | 9.92 |

Claude Haiku 5.5 on the Anthropic channel shows both the lowest TTFT and the highest throughput in this table, and the other models spread widely on both metrics. These are P50 values over live traffic, so prompt length, output length, reasoning settings and time of day all move them. Use the table as a shortlist, not a ranking. You can compare latency, throughput, context window and price side by side on our [benchmark page](/benchmark), or open any model from the [model list](/models).

## Same model, different channel

We integrate multiple providers for the same model where they exist, so one model page can show several speeds. The weights are the same. The serving stack is not.

| Model | Provider channel | P50 TTFT | P50 throughput (tokens/s) |
|---|---|---|---|
| DeepSeek V4.1 Flash | NovitaAI | 1.22 s | 171 |
| DeepSeek V4.1 Flash | DeepSeek | 1.05 s | 164 |
| DeepSeek V4.1 Flash | TencentCloud | 3.72 s | 67.8 |
| DeepSeek V4.1 Flash | Baidu | 5.62 s | 58.6 |
| DeepSeek V4.1 Flash | Alibaba Cloud | 3.86 s | 51.4 |
| GPT-6 Luna | OpenAI | 0.85 s | 126 |
| GPT-6 Luna | Azure | 2.62 s | 59.4 |

The DeepSeek V4.1 Flash page shows a wide spread across channels: five channels run from 51.4 to 171 tokens per second, with TTFT between 1.05 s and 5.62 s. GPT-6 Luna differs as well, at 126 tokens per second and 0.85 s TTFT on OpenAI against 59.4 and 2.62 s on Azure. A channel with little traffic can also produce a noisy P50, so re-check before you rely on one number.

Serving choices explain most of the gap. Fewer active parameters mean less compute per token, which is why mixture-of-experts models can stream fast despite large total size. Lower-precision quantization cuts memory traffic: in a study of Llama 3.1 models, FP8 was effectively lossless and well-tuned INT8 lost 1–3% accuracy (arXiv:2411.02355). Continuous batching raises throughput across concurrent requests. Speculative decoding lets a small draft model propose tokens that the main model verifies, and its authors report 2X–3X acceleration on T5-XXL with identical outputs (arXiv:2211.17192). Providers apply these techniques at different depths.

## How to measure LLM speed yourself

Published numbers describe other people's prompts. Measure your own.

- **Stream the response.** Without streaming you cannot see TTFT.
- **Timestamp three events.** Request sent, first content token received, last token received.
- **Fix the workload.** Use the same prompts, input lengths and output limits for every model you compare.
- **Repeat.** Run at least 20 requests per model, at different times of day.
- **Report p50 and p95.** The median shows typical speed. The 95th percentile shows what your slowest users feel.

This script measures TTFT, output speed and end-to-end time through ZenMux:

```
import time
from openai import OpenAI

client = OpenAI(base_url="https://zenmux.ai/api/v1", api_key="<your ZENMUX_API_KEY>")

start = time.perf_counter()
first = None
usage = None
stream = client.chat.completions.create(
    model="anthropic/claude-haiku-5.5",
    messages=[{"role": "user", "content": "Explain TCP slow start in 200 words."}],
    stream=True,
    stream_options={"include_usage": True},
)
for chunk in stream:
    if chunk.choices and chunk.choices[0].delta.content and first is None:
        first = time.perf_counter()
    if chunk.usage:
        usage = chunk.usage
end = time.perf_counter()

print(f"TTFT: {first - start:.2f} s")
print(f"Output speed: {usage.completion_tokens / (end - first):.1f} tokens/s")
print(f"End-to-end: {end - start:.2f} s")
```

To compare channels for one model, pin each in turn with the model-name suffix `model_slug:provider_slug`. Both slugs are on the model page. Without a suffix, we pick the channel.

## Speed, cost and quality

Speed is a trade-off, not a free upgrade. Smaller models are usually faster and cheaper but less capable. Within the Claude 5.5 family, our pages show Haiku at 190 tokens per second, Sonnet at 123 and Opus at 81.6 on the Anthropic channel.

A speed-tier name does not guarantee faster live numbers either. Kimi K3.1 Pro Highspeed on the Moonshot AI channel shows 2.02 s TTFT and 26.8 tokens per second, against 5.23 s and 27.0 for Kimi K3.1 Pro on the Volcengine channel: lower TTFT, similar throughput.

Rates differ by channel and appear on every model page, with billing rules on the [pay-as-you-go pricing](/pricing/pay-as-you-go) page. Set the quality bar first, using [free tools to compare AI model performance](/blog/free-tools-compare-ai-model-performance) such as leaderboards and benchmarks. Then pick the fastest model that clears it. Pay for speed where latency is user-facing: streaming chat, voice, real-time agents. Batch and offline jobs tolerate slower output, so the cheapest token wins there.

## Route for speed with ZenMux

Provider speed shifts by region and time window. Hard-coding one provider ties you to today's numbers. With ZenMux you call one model name and we choose the channel. By default, first-token latency is a key factor in that choice, and if a provider is unavailable we switch to another.

To set the order yourself, use `provider.routing` with a `primary_factor` of latency, throughput or price, as [provider routing](/docs/guide/advanced/provider-routing.html) allows. This request sorts providers by throughput:

```
{
    "model": "anthropic/claude-sonnet-5.5",
    "messages": [{"role": "user", "content": "Hello!"}],
    "provider": {
        "routing": {"type": "priority", "primary_factor": "throughput"}
    }
}
```

Add `provider.fallback` to name a backup model. When the primary request meets the fallback conditions, we retry with that model, as the [fallback mechanism](/docs/guide/advanced/fallback.html) describes. This also helps with upstream rate limits, since a request that hits 429s on one route can move to another, the pattern behind [rate-limit-resilient AI gateways](/blog/ai-gateway-rate-limit).

You can check the result per request. The Request Logs in the console show Latency, Throughput and provider for each call, and each model page charts Uptime, Throughput and Latency over 24 hours. To switch models, point an OpenAI-compatible client at https://zenmux.ai/api/v1, as the [Quick Start](/docs/guide/quickstart.html) shows, and change only the model name.

## Frequently asked questions

### Which LLM provider is the fastest?

No provider is fastest for every model. Speed varies by model and channel. On our DeepSeek V4.1 Flash page, the NovitaAI channel shows 171 tokens per second, DeepSeek 164 and Baidu 58.6. Check the channel list on the model you plan to use.

### What is currently the fastest AI?

It depends on the workload. In the table above, Claude Haiku 5.5 on the Anthropic channel shows the highest throughput at 190 tokens per second and the lowest time to first token at 0.71 seconds. Live figures change, so check the model pages.

### Which LLM has the lowest latency?

Latency has two readings: time to first token and end-to-end time. In the table above, Claude Haiku 5.5 on the Anthropic channel shows the lowest P50 TTFT, 0.71 seconds. Reasoning models may think before the first visible token, which raises TTFT.

### Is the fastest LLM also the strongest?

Speed and capability usually trade off. Smaller models run faster but give up some capability. In the Claude 5.5 family on our pages, Haiku shows 190 tokens per second against 123 for Sonnet and 81.6 for Opus. Set a minimum quality bar for your task, then choose the fastest model above it.

### Does time to first token or tokens per second matter more?

It depends on the workload. TTFT sets how responsive a chat feels, so real-time interfaces prioritize it. Output tokens per second sets how fast a long answer finishes, so batch summarization and long-form generation prioritize it. Agents that chain calls need both, because each hop adds its own TTFT.

### Why does the same model run at different speeds across providers?

Each provider channel runs its own serving stack: hardware, batching, quantization, request queuing and traffic load all differ. On our DeepSeek V4.1 Flash page, the same model shows between 51.4 and 171 tokens per second depending on the channel.

### How do I route requests to the fastest provider on ZenMux?

Call the model by name and we choose the channel; by default, first-token latency is a key factor in that choice. To sort explicitly, set `provider.routing` with a `primary_factor` of latency, throughput or price, and add `provider.fallback` to name a backup model.
