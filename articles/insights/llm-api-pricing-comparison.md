---
title: "LLM API Pricing Comparison 2026: Cost per Million Tokens by Provider"
slug: "llm-api-pricing-comparison"
description: "Compare LLM API pricing per million tokens across ten providers: input and output rates, blended cost, caching and batch discounts, and monthly cost estimates."
category: Technology
---

## Key Takeaways

- A useful LLM API pricing comparison names the model, separates input from output, and keeps Standard, cached, batch, and promotional rates distinct.
- Low input prices do not automatically mean a low total bill. The output rate, input-to-output ratio, retries, and tool charges can change the result.
- The table below compares representative model-level rates across ten providers. It is not a ranking of model quality or a claim that every model performs the same work.
- A 3:1 input-to-output ratio is used as an illustrative comparison scenario, not as a measured average of production workloads.
- Prompt caching, asynchronous processing, and model selection can reduce cost where the chosen model and endpoint support them.
- Provider-direct prices and ZenMux prices are separate rate cards. Enterprise rewards are also separate from a model's headline token rate.

## LLM API Pricing in 2026 at a Glance

LLM API pricing usually separates the tokens a model receives from the tokens it generates. Both matter. A document-extraction service can send thousands of input tokens for a short answer, while a coding agent can accumulate substantial output and repeated context over several calls.

This comparison covers OpenAI, Anthropic, Google, Amazon Bedrock, DeepSeek, Mistral, xAI, Cohere, Perplexity, and DeepInfra. Rates are in USD per million tokens, checked on December 1, 2026. They describe the named providers' public API rates, not a ZenMux quote. Taxes, negotiated terms, extra tools, and other separately billed services are outside the token-only figures.

| Provider | Main pricing distinction |
|---|---|
| OpenAI | Model version, processing speed, context length, and cached input |
| Anthropic | Model tier, cache writes and reads, and prompt-length pricing on Haiku 5.5 |
| Google | Model-specific rates, free-tier eligibility, caching, and tool charges |
| Amazon Bedrock | Selected model, AWS Region, inference route, and service tier |
| DeepSeek | Peak versus off-peak periods and cache-hit versus cache-miss input |
| Mistral | Named model, cached input, processing tier, and regional inference |
| xAI | Short versus long context, cached input, and processing options |
| Cohere | Named Command model and evaluation versus production access |
| Perplexity | Selected model plus Agent API tool charges |
| DeepInfra | Hosted model, cache eligibility, service tier, and displayed discounts |

A single provider-wide price would hide these distinctions. The same model family can contain both inexpensive high-volume models and substantially more expensive reasoning models.

## Comparing Rates on the Same Basis

The table uses uncached input and output rates for a named model. Standard processing is the baseline unless a row explicitly identifies another condition. Temporary discounts are excluded from the selected numerical rows; DeepSeek's published peak and off-peak schedule is shown separately because it is part of its current rate structure.

The blended cost per million total tokens combines input and output using a specified workload mix. For the illustrative 3:1 ratio used here, one million total tokens contains 750,000 input tokens and 250,000 output tokens:

Blended $/1M total tokens = (input $/1M × 0.75) + (output $/1M × 0.25)

The ratio is a comparison assumption. An application's actual input, output, cache reads, and reasoning-token usage determine its bill. Equal blended prices also do not imply equal quality, latency, or task completion rates.

## LLM API Pricing Comparison Table

| Provider and representative model | Uncached input ($/1M) | Output ($/1M) | Blended 3:1 ($/1M total) | Rate conditions |
|---|---|---|---|---|
| OpenAI — GPT-6.2 Sol | $2.00 | $10.00 | $4.00 | Standard, short-context rate |
| Anthropic — Claude Sonnet 5.5 | $2.00 | $10.00 | $4.00 | Standard API rate; cache operations priced separately |
| Google — Gemini 3.5 Flash-Lite | $0.30 | $2.50 | $0.85 | Paid Standard tier; output includes thinking tokens |
| Amazon Bedrock — Nova Micro | $0.035 | $0.14 | $0.06125 | Standard in-region/geo rate shown for US East (N. Virginia) |
| DeepSeek — DeepSeek-V4.1-Flash-1017 | $0.15 off-peak / $0.30 peak | $0.60 off-peak / $1.20 peak | $0.2625 off-peak / $0.525 peak | Cache-miss input; deepseek-flash API model name |
| Mistral — Mistral Large 4 | $0.70 | $2.10 | $1.05 | Standard global rate, without regional-inference uplift |
| xAI — Grok 4.7 | $2.00 | $6.00 | $3.00 | Prompt below 200,000 tokens |
| Cohere — Command R7B | $0.0375 | $0.15 | $0.065625 | Named model command-r7b-12-2024 |
| Perplexity — Agent API | Selected-model rate | Selected-model rate | Workload-dependent | Model tokens plus separately priced tool invocations |
| DeepInfra — Meta-Llama-3.1-8B-Instruct-Turbo | $0.02 | $0.04 | $0.025 | Listed hosted-model rate, before optional service-tier changes |

The low-cost rows and frontier models serve different requirements. A small model's token rate is useful only when its output satisfies the application's accuracy, format, language, and latency requirements. Failed requests, retries, or additional review can outweigh a lower sticker price.

### Important Pricing Boundaries

- Model versions are distinct. GPT-6.2 Astra's Standard short-context rate is $8 input and $40 output per million tokens; the earlier GPT-6 Astra is $10 and $50. A family name alone is not a sufficient rate identifier.
- Prompt-length thresholds matter. Claude Haiku 5.5 is $0.10 input and $0.50 output for prompts up to 100,000 tokens, rising to $0.50 and $2.50 above that threshold. Grok 4.7's rates rise to $4 input and $12 output from 200,000 prompt tokens.
- Hosting routes have their own prices. A model sold directly by its maker can have a different rate on Bedrock, a third-party host, or ZenMux.
- A free evaluation tier is not a production budget. Google provides a free tier for eligible models, while Cohere distinguishes free, rate-limited evaluation keys from production keys.
- Tool costs are separate where listed. Search, URL fetching, code execution, and other hosted tools can add charges beyond model input and output.

## Provider-by-Provider Breakdown

### 1. OpenAI: Model and Processing-Tier Pricing

[OpenAI's Standard pricing](https://developers.openai.com/api/docs/pricing) lists GPT-6.2 Sol at $2 input and $10 output per million tokens for short-context requests. GPT-6.2 Astra is $8 and $40 on the same basis. These are separate models with different rates, not the endpoints of one interchangeable pricing tier.

OpenAI also lists cached-input rates and alternative processing options. A budget based on Standard token rates will differ from one using Batch, background processing, Fast, or Ultrafast. Context-length and regional-processing rules can change the applicable rate as well. Compare costs at the model-and-request level, not simply under the label “GPT-6.”

### 2. Anthropic: Model Tiers and Cache Operations

[Claude API pricing](https://platform.claude.com/docs/en/about-claude/pricing) lists Sonnet 5.5 at $2 input and $10 output, Opus 5.5 at $4 and $20, and Fable 5.2 at $8 and $40 per million tokens. Haiku 5.5 has the prompt-length threshold described above.

Anthropic distinguishes ordinary input, cache writes, and cache reads. A repeated-context workload can benefit from cache hits, but cache creation is not free and the applicable write rate depends on the retention duration. Subscription seats and API usage are different billing products; a Claude subscription price is not an API token rate.

### 3. Google: Model-Specific Rates and Free-Tier Eligibility

[Google's Gemini API pricing](https://aistudio.google.com/docs/pricing) lists Gemini 3.5 Flash-Lite at $0.30 input and $2.50 output per million tokens on the paid Standard tier. Its listed output price includes thinking tokens. Other Gemini models have different rates, and some have dated introductory prices rather than a permanent discount.

The free tier applies to eligible models and has its own limits and terms. Paid context caching can involve both cached-token charges and storage charges. Grounding and other tools also have distinct billing rules. A free prototype and a paid production deployment should therefore be modeled as separate usage cases.

### 4. Amazon Bedrock: Region, Model, and Inference Tier

For Nova Micro, [AWS's published pricing data](https://aws.amazon.com/bedrock/pricing/) lists $0.035 input and $0.14 output per million tokens in US East (N. Virginia). Nova Pro is $0.80 and $3.20 on the corresponding in-region/geo basis. These are named-model prices, not a single Bedrock-wide rate.

AWS distinguishes Standard, Priority, Flex, and other supported processing arrangements. Model availability, inference route, and regional rates can differ. Bedrock's batch discount applies to supported models; it is not evidence that every request or every Nova feature receives the same discount. Infrastructure integration and operating requirements remain separate from the token comparison.

### 5. DeepSeek: Scheduled Rates and Cache Hits

[DeepSeek's published rates](https://api-docs.deepseek.com/quick_start/pricing/) distinguish peak and off-peak usage. The current deepseek-flash model maps to DeepSeek-V4.1-Flash-1017: cache-miss input is $0.15 off-peak or $0.30 peak, and output is $0.60 or $1.20 per million tokens. Cache-hit input is $0.003 off-peak or $0.006 peak.

Peak periods are 01:00–04:00 and 06:00–10:00 UTC on weekdays, excluding Chinese public holidays; other hours are off-peak. These rates can materially affect schedulable jobs. Real-time workloads cannot assume off-peak economics, and a cache discount applies only to input that actually qualifies as a cache hit. V4-Pro has its own rates and must not be merged into Flash's rate card.

### 6. Mistral: Model and Processing Rates

Mistral's current model card and [API rate table](https://docs.mistral.ai/inference/pricing) list Mistral Large 4 at $0.70 input, $0.07 cached input, and $2.10 output per million tokens for Standard global inference.

Mistral also lists batch and regional-inference options. The selected model and processing configuration determine which rate applies. Text generation, embeddings, OCR, and speech are different services with different billing units; a token rate for Large 4 does not price the entire Mistral platform.

### 7. xAI: A Defined Long-Context Threshold

xAI's pricing page lists Grok 4.7 at $2 input, $0.50 cached input, and $6 output per million tokens below 200,000 prompt tokens. From 200,000 prompt tokens, those rates become $4, $1, and $12. The same page lists a 500,000-token context window for this model.

The higher rate is a request-pricing threshold, not a separate model with identical economics. Long document prompts can therefore change both the input and output rates on a request. Optional faster processing and regional rules are separate from the short-context Standard rates in the comparison table.

### 8. Cohere: A Specific Command Model and Access Tier

Cohere lists Command R7B at $0.0375 input and $0.15 output per million tokens. Cohere's model page identifies a 128,000-token context window and the API model name command-r7b-12-2024.

Cohere's evaluation keys are free but rate-limited; production access uses a different key class and applicable terms. These distinctions matter more than a broad “free API” label. Other Command models have their own capabilities and rates, so Command R7B's price should not be presented as a family-wide figure.

### 9. Perplexity: Model Tokens Plus Agent Tools

Perplexity's current documentation describes the Agent API, following the migration from Sonar Chat Completions. The Agent API charges for the selected model's tokens plus tool usage. It does not have one universal input/output price.

Its published tool rates include $0.0025 for a standard `web_search` invocation and $0.0005 for `fetch_url`. Tool selection and the number of invocations are therefore part of the budget. Perplexity's standalone Search API has a separate request-based rate card and should not be mixed into Agent API token arithmetic.

### 10. DeepInfra: Hosted-Model and Service-Tier Pricing

DeepInfra lists Meta-Llama-3.1-8B-Instruct-Turbo at $0.02 input and $0.04 output per million tokens. Its catalog also contains many other models with different prices, context limits, and cache eligibility. There is no single DeepInfra token rate.

The public rate table distinguishes base rates, displayed model discounts, and service-tier adjustments. Those conditions belong in any comparison involving a discounted model. Managed hosting also differs from renting a dedicated GPU: the latter adds uptime-based infrastructure costs rather than simply reproducing a serverless per-token price.

## Input vs. Output Tokens: Why the Ratio Changes the Bill

Input and output are priced separately because they are different parts of inference. Input processing builds the model's context; autoregressive generation produces output sequentially. Providers set their commercial rates, so the difference is not one universal compute-cost multiplier.

The examples in this article show different ratios. Gemini 3.5 Flash-Lite's $0.30 input and $2.50 output rates are more than eight times apart. Grok 4.7's short-context output rate is three times its input rate. Some other models price input and output equally. A blanket “output always costs 3–5× more” rule is therefore inaccurate.

For an input-heavy task, a higher output rate may matter little. For a long-form generation or coding workflow, output and reasoning-token usage can dominate. The comparison changes again when cached input represents a large share of the prompt.

The billing unit also matters: a price per million input tokens is not a price per million total tokens. A blended figure uses both token types and states the weighting explicitly.

## Context Surcharges and Cached-Input Discounts

Long-context pricing is model-specific. Grok 4.7 changes rate from 200,000 prompt tokens; Haiku 5.5 changes rate above 100,000. Other models can have different thresholds or include their full supported context window at a flat token rate. Maximum context length alone does not reveal the cost of a request.

[Prompt caching](/docs/guide/advanced/prompt-cache.html) reduces the price of eligible repeated input. The important variables are the cached portion, the cache-read rate, any write or storage charge, and the retention conditions. A repeated system prompt can help only when it meets the provider's actual cache rules.

A cached-input price is not a discount on the whole request. Newly added context and generated output still have their applicable charges. An initial cache write can also cost more than ordinary input, so short-lived or rarely reused prefixes do not necessarily produce savings.

## Batch Processing and Other Discount Mechanisms

Batch processing can reduce the token rate for supported asynchronous jobs. This suits work that can wait for completion, such as offline classification or scheduled document processing. The discount and completion conditions depend on the provider and selected model.

Batch, Flex, low-priority processing, and a time-of-day discount are not interchangeable labels. DeepSeek's peak/off-peak schedule is different from submitting an asynchronous batch to another provider. Higher-priority processing can also cost more than Standard.

Negotiated volume terms and committed capacity introduce another cost structure. They may lower a unit rate while adding a minimum commitment or unused-capacity cost. Savings from different mechanisms should not be multiplied together unless their terms explicitly allow stacking.

## Estimating Monthly LLM API Cost

The token-only monthly calculation is:

Monthly cost = \[(average input tokens × input $/1M) + (average output tokens × output $/1M)\] × monthly requests ÷ 1,000,000

Cached reads, cache writes, tools, and other separately billed components extend that formula. For agent workflows, a user task can contain several model requests; billing only the final answer misses the intermediate calls.

### Worked Example

Consider a hypothetical service with 800 input tokens and 300 output tokens per request, making 50,000 requests a month. Assume rates of $0.30 input and $1.20 output per million tokens. These are illustrative rates, not a quote for a named model.

- Input: 800 × 50,000 ÷ 1,000,000 × $0.30 = $12.00
- Output: 300 × 50,000 ÷ 1,000,000 × $1.20 = $18.00
- Total: $30.00 per month before other charges

The workload uses 55 million total tokens, so its blended rate is $30 ÷ 55 = approximately $0.545 per million total tokens. Output represents about 27% of token volume but 60% of the token bill. That is why input price alone is insufficient.

### Adding Caching, Retries, and Tools

A forecast becomes more accurate when it separates uncached input, cached input, output, and tool usage. Retry volume and the number of model calls per completed task belong in the same calculation.

Our cost analytics breaks Pay As You Go spending down by models and API keys, with token and cost metrics over a selected period. That provides a concrete basis for comparing a forecast with billed usage rather than treating the first estimate as a permanent budget.

## Costs Beyond the Token Rate

A complete API budget can include more than chat-completion tokens:

- Fine-tuning and custom models: training, storage, hosting, and inference may have separate charges. Fine-tuned inference is not universally more expensive than every base model; the selected rate card governs it.
- Embeddings and reranking: retrieval workflows can incur separate model charges before generation begins.
- Images, audio, and video: providers use modality-specific tokenization or other billing units, so a text-only estimate may not cover the request.
- Tools and search: client-side tool definitions consume model context, while provider-hosted tools can add per-use charges. An ordinary function call does not automatically incur a separate vendor tool fee.
- Operations and extra calls: retries, evaluation runs, repeated agent steps, logging, and infrastructure can increase the total cost per completed task.

These categories do not all apply to every application. They become part of the budget when the workflow actually uses them.

## Hosted APIs vs. Self-Hosting

Hosted APIs convert usage into variable charges. Self-hosting replaces part of that bill with GPU capacity, utilization management, engineering work, monitoring, and maintenance. Dedicated capacity can be economical at sustained utilization, but unused capacity still costs money.

There is no universal break-even token volume. Hardware, model size, throughput, concurrency, reliability requirements, and staffing all change the calculation. A managed open-weight host is also a different option from operating the same model on an organization's own GPUs.

The useful comparison is total cost for a workload that meets its quality and latency requirements—not an API price set against a GPU rental price with operating costs omitted.

## Model Selection and Unified Cost Control

A smaller model can reduce spend on a task it handles correctly. A more capable model can still be cheaper per completed task when it avoids repeated attempts or manual repair. Model selection therefore combines token cost with the work's actual acceptance criteria.

For multi-model applications, we provide one account and one API for access to multiple model providers. Our [model catalog](/models) shows the available model options and their listed prices. Provider-direct prices in this article are comparison inputs; the selected ZenMux model and provider route determine the applicable ZenMux charge.

Caching, limiting unnecessary context, and reserving more capable models for the work that needs them are complementary parts of [enterprise AI cost optimization](/blog/how-to-cut-llm-api-costs-at-enterprise-scale). They are application and routing decisions, not a guarantee that every request automatically uses the cheapest capable model.

Eligible teams can also receive model rebates and monthly spend rewards through [ZenMux Enterprise](/enterprise). Benefits begin after approval and activation and are generally based on eligible, successfully billed PAYG usage. Rewards are paid as ZenMux Credits, not as a universal reduction to every request's list price. Participating models, rates, and qualifying usage determine the result.

## Frequently Asked Questions

### Which LLM API is the cheapest per million tokens in 2026?

There is no single cheapest API for every workload. Of the models in this table, Meta-Llama-3.1-8B-Instruct-Turbo on DeepInfra has the lowest illustrative 3:1 blended token cost. That does not make it a like-for-like replacement for every other model. The lowest total cost depends on model suitability, input/output volume, cache hits, tools, and successful task completion.

### Why do output tokens cost more than input tokens?

Output generation is sequential, while input processing and reuse of cached context have different inference characteristics. Providers price those activities separately. Many models charge more for output, but the multiplier varies and is not universally 3–5×. Some models have equal input and output rates.

### How do I estimate monthly API fees for a chatbot?

Multiply monthly requests by the average input and output tokens per request, price each at the chosen model's per-million-token rates, and add any cache, tool, and retry charges. There is no single typical bill: conversation length, model choice, cache-hit rate, and request volume drive the total.

The worked example above totals $30 for an explicitly hypothetical workload.

### Do prompt caching and batch processing lower costs?

They can lower supported portions of the bill. Caching discounts eligible repeated input, subject to write, read, storage, and retention rules. Batch processing changes pricing for supported asynchronous work. Availability and stacking rules depend on the specific provider, model, and endpoint.

### Is a free tier available for major LLM APIs?

Some providers offer limited evaluation access. Gemini has free-tier eligibility for selected models, and Cohere provides free, rate-limited evaluation keys. A free consumer chatbot plan is not the same as free API access, and an account-specific credit offer is not a permanent allowance for every new account.

### Can one API provide access to multiple model providers?

Yes. We provide unified access to multiple model providers through one account and API. Model selection and provider routing remain distinct choices, and rates are tied to the selected model and route. Centralized cost visibility makes it easier to compare spending across those choices without treating all models as one price tier.
