---
title: "Prompt Caching Explained: How It Works on OpenAI, Claude and Gemini"
slug: "prompt-caching-openai-claude-gemini"
description: "Prompt caching reuses a repeated prompt prefix to cut input cost and latency. See how it works on OpenAI, Claude and Gemini models and how to check hits."
category: Tutorials
---

Prompt caching lets an LLM provider reuse the work it already did on the start of your prompt, so repeated input tokens are billed at a lower cached rate and the response can start sooner. It only helps when consecutive requests share an identical prefix, such as a long system prompt, tool definitions or a reference document. OpenAI and Gemini models cache automatically, Claude models use explicit `cache_control` breakpoints, and minimum length, lifetime and price depend on the model.

## What is prompt caching and what does it save?

Every LLM request normally processes every input token again. If an agent, a RAG pipeline or a chat session sends the same instructions, tool schemas or documents on each call, you pay for that repeated work each time. Prompt caching stores the model's intermediate state for a repeated prefix, so later requests that start with the same tokens skip that step.

Per OpenAI's prompt caching documentation, the benefits are lower-cost input tokens and faster processing before the response starts. Per Anthropic's documentation, prompt caching has no effect on output token generation.

The workloads that gain most send a large, stable prefix many times:

- Agents that loop through many steps with the same tool definitions
- RAG applications that prepend the same retrieved or reference documents
- Products with a long shared system prompt
- Multi-turn chat where the history grows by a few messages per turn

Prompt caching is also different from [semantic caching](/blog/semantic-caching-vs-prompt-caching-key-differences), which is an application-side layer that returns a stored response when a new query means the same as an earlier one. A prompt cache still runs the model on every request. It only avoids reprocessing the prefix.

## How does prompt caching work (KV cache and prefix matching)?

When a model reads input, it computes key-value (KV) states for each token so it can refer back to earlier tokens. OpenAI's documentation explains that its prompt cache stores these KV tensors, not the tokens themselves. A later request can reuse them only if its prompt starts with exactly the same prefix.

Three conditions decide whether you get a cache hit:

- The beginning of the prompt must match a cached prefix exactly, including tools, instructions and settings that affect the rendered prompt.
- The prefix must reach the minimum cacheable length for the model.
- The cache entry must still be within its lifetime (TTL).

Changing anything before the cached boundary breaks the match for everything after it. That is why prompt structure matters more than any single setting.

Caches are isolated. OpenAI and Anthropic both state that caches are not shared across organizations, and Google states that implicit cache entries stay isolated to your project.

## How do OpenAI, Claude and Gemini prompt caching differ?

The three providers all reuse prefix computation, but they differ in how caching is triggered, how long entries last and where you see the result. Exact cache read and write prices differ by model and provider, so they are listed on each ZenMux model page rather than in this table.

| Dimension | OpenAI | Anthropic Claude | Google Gemini |
|---|---|---|---|
| **Activation** | Implicit, no configuration | Explicit: mark content with `cache_control`, or send the `X-ZenMux-Prompt-Cache` header on Chat Completions and Responses calls | Implicit by default; an explicit mode also exists |
| **Cache lifetime** | Managed by the provider, no guaranteed retention | 5 minutes by default, refreshed on each use; a 1-hour lifetime costs extra | Managed by the provider, no guaranteed retention |
| **Where to see hits** | `prompt_tokens_details.cached_tokens` in Chat Completions responses | `cache_read_input_tokens` and `cache_creation_input_tokens` on the Anthropic Messages endpoint | Prompt token details in Request Logs |

Discounts apply only to the eligible cached input tokens, not to the whole request, and no provider guarantees a hit.

### How does OpenAI prompt caching work?

OpenAI prompt caching is automatic for supported models, so there is nothing to switch on in your request. Keep the stable content at the start of the input and the variable content at the end, and the provider reuses the prefix when it can.

Cache pricing differs by model and can change with prompt size. The [GPT-6.2 Sol](/openai/gpt-6.2-sol) page, for example, lists separate cache read and cache write prices for each provider, and both step up for prompts above 272K tokens.

### How does Claude prompt caching work?

Claude models use explicit caching. You place `cache_control` on a content block, a tool definition or a message, and everything up to that point becomes the cached prefix, in the order tools, system, messages. A request can define up to four breakpoints, and each breakpoint checks about 20 content blocks back for a reusable boundary.

A 5-minute cache write costs 1.25x the base input price and a 1-hour write costs 2x. Each hit refreshes the 5-minute lifetime at no extra charge. A prompt below the model's minimum length is processed normally and no cache is created, without an error. Check the usage fields: if `cache_creation_input_tokens` and `cache_read_input_tokens` are both 0, the prompt was not cached. Also note that, per Anthropic's documentation, an entry becomes available only after the first response starts, so wait for it before sending parallel requests that should share the cache.

### How does Gemini context caching work?

Google calls its feature context caching. Gemini models support both implicit and explicit modes, and implicit caching needs no configuration and does not guarantee a hit. As with the other providers, the minimum length depends on the model, so confirm cache activity in the usage details instead of assuming it.

## How should you structure a prompt for cache hits?

Put everything stable first and everything that changes last. The stable prefix usually holds system instructions, tool definitions, few-shot examples and long reference documents. The variable tail holds the user's question, timestamps, request IDs and per-request context.

A common mistake is putting a timestamp or request ID at the top of the system prompt. Every request then has a different prefix, so nothing is ever read from the cache. On a model that charges for cache writes, each request also pays to write an entry that is never reused.

This request, sent to the OpenAI-compatible chat completions endpoint, keeps the instructions stable, marks them with an explicit breakpoint, and moves the timestamp into the user turn:

```
{
  "model": "anthropic/claude-sonnet-5.5",
  "messages": [
    {
      "role": "system",
      "content": [
        {
          "type": "text",
          "text": "<Long, stable instructions and reference material>",
          "cache_control": {"type": "ephemeral"}
        }
      ]
    },
    {
      "role": "user",
      "content": "Request time: 10:32 UTC. Summarize the attached ticket."
    }
  ]
}
```

Two more habits protect the prefix. Keep tool definitions in a fixed order, because reordering them changes the prompt. And avoid editing earlier turns of a conversation, since a change before a breakpoint invalidates the cache from that point on.

## How do you check whether a request hit the cache?

Read the usage object in each response. These are the cached tokens fields to track:

- **Chat Completions responses:** `prompt_tokens_details.cached_tokens` shows how many input tokens came from the cache.
- **Anthropic Messages endpoint:** `cache_read_input_tokens` for tokens served from cache and `cache_creation_input_tokens` for tokens written on that request.

Divide cached tokens by total input tokens to get a hit rate. If it stays near zero, check three things in order: whether the prefix changes between requests, whether it is shorter than the minimum, and whether requests arrive after the cache lifetime has expired. Through ZenMux, you can also inspect prompt token details for each call in [Request Logs](/docs/guide/observability/logs.html).

## When does prompt caching pay off?

The answer depends on the write price, the read price and how many times the prefix is reused within its lifetime. The table below is an illustration, not a quote. It uses a 5-minute write at 1.25x the base input price and a cache read at 10% of it, and compares a repeated prefix with processing it uncached each time.

| Requests sharing the prefix | With caching | Without caching |
|---|---|---|
| 1 | 1.25x | 1x |
| 2 | 1.35x | 2x |
| 10 | 2.15x | 10x |

The first request costs more because of the write, and the second request already comes out ahead. For a 1-hour write at 2x, the break-even moves later: two requests cost 2.1x against 2x uncached, and three cost 2.2x against 3x. A 1-hour lifetime therefore suits prefixes that are reused regularly but less often than every five minutes.

Actual read and write prices vary by model, and some models list a cache read price below 10% of input, which brings break-even sooner. The real cost depends on your hit rate, so measure it before planning around the maximum discount. Caching is also one lever among several in [cutting LLM API costs at enterprise scale](/blog/how-to-cut-llm-api-costs-at-enterprise-scale).

## What are the common prompt caching pitfalls?

- **Prefix drift.** A timestamp, a reordered tool schema or a changed instruction before the boundary causes a full miss. On Claude, changing tool definitions invalidates the whole cache, and changing the system prompt invalidates the system and message caches.
- **Prompts below the minimum.** The request succeeds but nothing is cached. Check the usage fields instead of assuming the cache works.
- **Lifetime expiry.** Low-traffic endpoints can miss the window between calls. On Claude, each hit refreshes the 5-minute lifetime at no additional charge, while a longer lifetime costs more to write.
- **JSON key order.** In some languages, such as Go and Swift, changes in JSON object key order can invalidate the cache.
- **Too many blocks on Claude.** Each breakpoint checks about 20 blocks back for a match, so long conversations may need an additional breakpoint.

## How does prompt caching work on ZenMux?

Models on ZenMux use one of two types of [prompt caching](/docs/guide/advanced/prompt-cache.html). Implicit caching needs no configuration and covers the OpenAI GPT series, DeepSeek, Grok, Gemini, Qwen, Kimi and GLM models, among others. Explicit caching uses the `cache_control` parameter and applies to Anthropic Claude and Qwen. On explicit models, a request can define up to four breakpoints, the default lifetime is five minutes, and a one-hour lifetime costs extra.

If you call Claude through the OpenAI Chat Completions or Responses API and cannot easily add `cache_control` blocks, send the header `X-ZenMux-Prompt-Cache: on`. ZenMux then adds a top-level 5-minute `cache_control` marker for you. It is off by default, does not apply to the Anthropic Messages API endpoint, and leaves any request that already contains `cache_control` unchanged. The minimum cache length and cache write pricing still apply.

Prices are listed per model and per provider on each model page. The [Claude Sonnet 5.5](/anthropic/claude-sonnet-5.5) page lists input at $2 per million tokens and cache read at $0.10 per million, with cache writes at $2.50 (5-minute) and $4 (1-hour) per million. The [Gemini 4 Neon](/google/gemini-4-neon) page lists $3 for input, $0.15 for cache read and $3.75 for cache write. You can compare cache read pricing and the Cache Hit Rate figure across the [model catalog](/models) and on each model page's provider table. Cache data in Request Logs appears only if the API Call Logging switch is enabled in Strategy settings.

## Frequently asked questions

### Does prompt caching change the model's output?

Prompt caching changes how input tokens are processed and billed, not how the model generates its answer, and it has no effect on output token generation. Cost and latency still vary between requests, because no provider guarantees a cache hit.

### What is the minimum prompt length for prompt caching?

The minimum depends on the model. OpenAI documents 1,024 tokens for GPT-5.6 and later, and other model families have their own minimums; Qwen models, for example, need 256 tokens. Shorter prompts are processed normally without being cached.

### How long does a prompt cache last?

Claude cache entries last 5 minutes by default, and each use refreshes the timer at no extra cost. A 1-hour lifetime is available by setting `ttl` to `1h` in `cache_control`, at a higher write price. For implicit caching on OpenAI and Gemini models, the provider manages retention and guarantees none.

### Is prompt caching automatic or do I have to enable it?

It depends on the model. OpenAI, DeepSeek, Gemini and several other families use implicit caching with no configuration, while Claude and Qwen models use explicit `cache_control` breakpoints. For Claude calls made through Chat Completions or Responses, the `X-ZenMux-Prompt-Cache: on` header adds a breakpoint for you.

### Why is my prompt not being cached?

The usual causes are a prefix that changes between requests, a prompt shorter than the model's minimum, or requests spaced further apart than the cache lifetime. Timestamps, request IDs and reordered tool definitions near the top of the prompt are the most common culprits. Move variable content to the end.

### How can I tell whether a request used the cache?

The response's usage object reports it. Chat Completions responses include `prompt_tokens_details.cached_tokens`, and the Anthropic Messages endpoint returns `cache_read_input_tokens` and `cache_creation_input_tokens`. A non-zero read or cached value confirms that part of the prompt came from the cache. Request Logs show the same details.

### What is the difference between prompt caching and semantic caching?

Prompt caching reuses the processed form of an identical prompt prefix, and the model still generates a fresh response each time. Semantic caching is a separate application-side layer that returns a stored response when a new query is similar in meaning to an earlier one.

### Does prompt caching work through ZenMux?

On ZenMux, models such as the OpenAI GPT series, DeepSeek and Gemini use implicit caching, while Claude and Qwen use explicit caching with `cache_control`. Cache read and write prices appear on each model page, so you can compare them before choosing a model.
