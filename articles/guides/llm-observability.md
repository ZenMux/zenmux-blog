---
title: "LLM Observability: A Practical Guide to Tracing, Evals, and Monitoring Multi-Model Apps"
slug: "llm-observability"
description: "LLM observability explained: traces, spans, evals, cost and latency tracking, and how to monitor multi-model and agent apps from one gateway."
category: Tutorials
---

A language model can return HTTP 200 and still give a wrong, off-topic, or unsafe answer. LLM observability is how you catch that: it records what each model call received, produced, and cost, so you can explain behavior instead of guessing at it. This guide covers the signals to capture, how tracing and evaluation work, how to track cost and latency across providers, and what we log for every call on ZenMux.

## Key takeaways

- LLM observability combines traces, metrics, logs, and evaluations. Evaluations are the part that traditional observability lacks, because they judge the meaning of an output, not just whether a request succeeded.
- LLM monitoring watches known metrics and fires alerts on thresholds. Observability lets you investigate failures you did not anticipate, after they happen.
- Spans are the building blocks of a trace. A RAG pipeline typically produces retrieval, rerank, and generation spans; an agent run produces a tree of model and tool spans.
- Cost observability needs per-call attribution of input tokens, output tokens, latency, and time to first token, because each provider reports usage differently.
- A gateway is a natural capture point for model-call data across providers. Trace trees for tools and retrieval still come from instrumentation in your application.

## What is LLM observability?

LLM observability is the practice of capturing traces, metrics, logs, and evaluations across an LLM application, so engineers can understand, debug, and improve its behavior in production.

Classic observability explains a system from the signals it emits. That works well for deterministic services: a slow database query leaves a clear latency spike. LLM applications break the assumption. The same prompt can produce different outputs across runs, models, and retrieval results, and CPU, memory, and request rate say nothing about why an answer was wrong or why quality slipped overnight.

In practice, LLM observability answers three questions that infrastructure monitoring cannot:

- **Why did the model respond this way?** Trace the prompt, retrieved context, and output together.
- **Where did cost and latency accumulate?** Attribute token spend and response time to specific calls, chains, or agents.
- **Is output quality changing over time?** Run evaluations against ground truth or rubrics across production traffic.

## How LLM observability differs from traditional observability

Traditional observability tracks system health: CPU load, memory, error rates, and latency percentiles. A server either responds or it does not, so failure is measurable without reading the output. A chatbot can cite a policy clause that does not exist, in fluent prose, and pass every uptime check. Four differences follow:

- **Probabilistic outputs.** Two identical prompts can return different responses, unlike deterministic infrastructure signals.
- **Semantic correctness.** A request can succeed technically while the answer is inaccurate, off-topic, or unsafe.
- **Natural-language inputs.** The prompt and any injected context are first-class inputs that need to be captured and versioned.
- **Token economics.** Cost scales with input length, output length, and model tier at the same time.

Application performance monitoring (APM) tools instrument code paths. They have no evaluation layer, so they cannot flag a hallucinated citation or an unnecessary refusal. That gap is why LLM observability adds its own signals.

## LLM monitoring vs LLM observability

Most production failures in LLM systems are unknown-unknowns: a model drifts toward verbose answers, a retrieval step quietly returns irrelevant chunks, or a prompt change degrades tone without tripping any numeric alert.

LLM monitoring covers the operational layer: dashboards for latency, error rates, token counts, and cost per model, plus alerts when a threshold breaks. Observability covers the follow-up question, the ability to ask an arbitrary question about behavior after the fact and trace the answer through logs, spans, and evaluation scores. Production systems need both:

- **Monitoring** flags that cost per request exceeded budget or that p95 latency crossed a limit. It is reactive and threshold-driven.
- **Observability** explains why a specific session produced a wrong answer. It is exploratory and trace-driven.

## The four pillars: traces, metrics, logs, and evaluations

LLM observability rests on four pillars. It inherits traces, metrics, and logs from classic observability and adds evaluations as a quality layer. Spans are not a separate pillar; they are the units that make up a trace.

- **Traces.** A trace records the full path of one request from prompt in to response out. Each LLM call, vector-store lookup, and tool execution is its own span with a start time, duration, and metadata. In agent workflows, one trace covers every tool call, retrieval step, and model invocation in sequence.
- **Metrics.** Numeric time series such as token counts, latency percentiles, error rates, and cost per request. They show trends and trigger alerts, but they do not explain root causes.
- **Logs.** The raw prompt text, model response, and structured context at runtime. Logs are the main artifact for reproducing a failure.
- **Evaluations.** Scores for correctness, groundedness, toxicity, or task-specific rubrics. No metric or log produces a quality verdict on its own, which makes evaluation the pillar unique to LLM systems.

## Tracing LLM and agent workflows: chains, tool calls, and RAG

Tracing reconstructs the path of a request. Each span records a unit of work with its start time, duration, input, output, token count, and cost. Parent spans contain child spans, so latency and cost land on the step that caused them.

A single LLM call is one span. A multi-step chain is a tree. An agent loop, where the model picks a tool, runs it, and re-enters the model, produces a nested tree that grows across iterations. A RAG pipeline typically adds three span types between the user query and the final answer:

- **Retrieval span:** the vector-store query, documents returned, and similarity scores.
- **Rerank span:** the reranker call, the reordered document list, and its latency.
- **Generation span:** the prompt assembled from retrieved context, the model response, and token usage.

Tool calls appear as child spans of the model span that requested them, capturing the function name, arguments, execution time, and return value. When a model requests four tools in parallel, four sibling spans branch from the same parent, and latency follows the slowest branch, not the sum. This structure makes two failure modes visible at once: a retrieval step returning low-relevance documents ahead of a poor generation, and a tool call adding most of the latency to an otherwise fast model response.

## Evaluating output quality: relevance, faithfulness, hallucination, and LLM-as-judge

Evaluation pipelines catch what latency metrics and status codes miss. Four dimensions cover most production use:

- **Relevance:** the output addresses the user's actual question.
- **Faithfulness:** every claim is grounded in the source documents given to the model.
- **Hallucination:** the output asserts facts that contradict verifiable knowledge or the provided context.
- **Toxicity:** the output contains harmful, biased, or policy-violating content.

Evaluations run in two modes, whether you use [LLM evaluation tools](/blog/best-llm-evaluation-tools-for-comparing-models-and-prompts) or your own scripts. Offline evals run against a fixed dataset before a model or prompt change ships. Online evals score sampled live traffic continuously. For online scoring without human labels, teams commonly use LLM-as-judge: a separate model receives the prompt, the retrieved context, and the generated response, then returns a structured score with a rationale. Scoring every request with a judge model multiplies inference cost quickly, so sampling is the practical lever for keeping evaluation affordable.

## Tracking cost, token usage, and latency across providers

Token usage is the atomic unit of LLM cost, and each provider prices input and output tokens separately. A frontier reasoning model costs materially more per token than a small, fast model on the same task. Without per-call attribution you cannot tell which feature, user segment, or routing decision is driving spend. Four signals need to be captured at the call level:

- Input token count, tied to the prompt template or retrieval context that produced it.
- Output token count, which reflects verbosity and drives cost on most providers.
- Total latency from dispatch to final response, covering network, queue, and inference time.
- Time to first token (TTFT), which governs perceived responsiveness in streaming products.

Multi-provider setups make this harder. Traffic routes across OpenAI, Anthropic, Google, DeepSeek, and others, and each returns usage metadata in its own schema. Combining them into one cost view takes a normalization layer, or engineers end up reconciling provider dashboards by hand.

A gateway is a reliable capture point because every request and response passes through one integration. On ZenMux, each call is recorded in [Request Logs](/docs/guide/observability/logs.html) with input tokens (including cache read and write breakdowns), output tokens, cost, latency, and throughput. With Data Services on, opening a log entry shows the full request and response, plus first-token latency and generation time. Logs can be filtered by API key, provider, model, finish reason, and request ID. Cost and usage roll up into two analytics views:

| What you need to know | Where to see it on ZenMux |
|---|---|
| One call: tokens, cache breakdown, cost, latency, throughput, finish reason | Request Logs and the request details page |
| Token and request volume by model, token type, and API key; provider success rate; average latency and throughput | [Usage Analytics](/docs/guide/observability/usage.html) |
| Spend by model, token type, API key, and provider | [Cost Analytics](/docs/guide/observability/cost.html) |
| Metering and billing detail for a single generation, as JSON | [Get generation API](/docs/api/platform/get-generation.html) |

If you issue one API key per feature or environment, per-feature cost attribution needs no extra instrumentation on each provider client. Usage Analytics and Cost Analytics cover Pay As You Go usage; subscription-plan usage is excluded. Token usage is returned synchronously in each response, while billing fields from the Get generation endpoint typically become available 3 to 5 minutes after the call, and only for Pay As You Go API keys.

## Prompt and output monitoring: drift, regression, and versioning

Prompts and model versions change continuously in production, so observability has to detect drift and regression over time, not only one-off failures. A prompt that scored well on faithfulness last week can produce subtly different outputs after a provider updates a model checkpoint.

Prompt versioning makes this measurable. Tag each prompt template with an identifier so every logged request carries the exact version that generated it. Then you can segment evaluation scores by version and compare distributions across time windows; a drop in average relevance between version 2 and version 3 is only detectable if both are labeled. Regression detection runs the same criteria (hallucination rate, faithfulness, answer correctness) against outputs from the new and previous versions side by side.

The gateway log already carries model, provider, and timestamp for each call. Store the prompt version in your own trace or application log, keyed by the request ID from the response header, and the join gives you what you need to catch regressions before they reach users at scale.

## Safety, PII, and data retention

Every prompt and completion is a potential path for sensitive data or policy-violating content, so observability should cover guardrail signals as well as latency and cost:

- **PII detection:** scan prompts and outputs for names, email addresses, phone numbers, and financial identifiers before they reach logs or downstream systems.
- **Safety classification:** run outputs through a classifier that flags harmful, biased, or policy-violating content.
- **Guardrail pass and fail rates:** track each check as a signal per model, provider, and prompt version.
- **Audit trail:** record each guardrail decision with a timestamp, model identity, and outcome for compliance review.

Redaction or tokenization of sensitive text has to happen before storage, in a layer you control, such as your application or a gateway you operate. We do not document built-in PII redaction, so treat it as your application's job. What we offer is a retention switch: with [Data Services](/docs/guide/advanced/data-services.html) turned off, the account runs in Zero Data Retention (ZDR) mode and request content is not stored on our servers. In that mode, the Logs page shows no request details and insurance claims are unavailable. Routing and responses are unaffected, and billing does not change.

With Data Services on, quality problems also leave a record. [AI Model Insurance](/docs/guide/observability/insurance.html) evaluates platform call data daily, and credits for unsatisfactory content or high latency are paid out the next day. Each case appears in the console as a compensation record, with charts broken down by type and model, so those failures can be reviewed alongside your own evaluation results.

## How to instrument an LLM app: OpenTelemetry, SDKs, and the gateway

There are three common paths: OpenTelemetry with GenAI semantic conventions, vendor or framework SDKs, and gateway-level capture. They are not exclusive.

### OpenTelemetry GenAI conventions

OpenTelemetry's GenAI semantic conventions describe typed attributes for inference spans (operation, provider, model, token usage, finish reasons), plus spans for retrieval, tool execution, and agent invocation, and token and duration metrics. Traces built on them are portable across OpenTelemetry-compatible backends. Two cautions: the conventions are still marked Development status, so attribute names can change, and instrumentation libraries differ in which names they emit, so confirm that your backend ingests them. The conventions define how telemetry is described; they do not generate evaluation scores, which still come from your own evaluators.

### SDK-based instrumentation

SDK instrumentation ties signal capture to one provider's client library. Coverage is deep for that provider and shallow elsewhere, which creates blind spots when an application routes across several.

### Gateway-level capture

Capturing at the gateway moves instrumentation out of application code. Every request passes through one endpoint, which records model, provider, token usage, and latency before the response returns. ZenMux exposes one API key and an OpenAI-compatible endpoint for models from OpenAI, Anthropic, Google, DeepSeek, and more. To start capturing data:

- Point your client at the ZenMux base URL, https://zenmux.ai/api/v1, as shown in the [quickstart](/docs/guide/quickstart.html).
- Use your ZenMux API key and name the model in provider/model-name format.
- Make a call and confirm that tokens, latency, and cost appear in Request Logs. Request details require Data Services to be on.
- Save the `X-ZenMux-RequestId` response header next to your own session and user IDs, so any application-level session maps back to its model calls. Request Logs can be searched by request ID.

## Observability for multi-model and agent workloads

When an application routes across OpenAI, Anthropic, Google, DeepSeek, and others, a single gateway vantage point gives you the same fields for every provider in one place: tokens, latency, and cost per call. Model-to-model comparison becomes a filter on the logs instead of a spreadsheet exercise. Without a shared capture layer, each provider's metadata schema, latency baseline, and cost unit has to be reconciled separately.

Routing outcomes are part of the picture too. By default our [provider routing](/docs/guide/advanced/provider-routing.html) orders providers by first-token latency, lowest first, and switches to another provider if one is unavailable. Request Logs show which provider served each call, and the raw metadata for a call includes the finish reason and retry fields (requestRetryTimes and finalRetry), so routing and failover outcomes can be checked after the fact.

For agents, the gateway sees each model request, including tool definitions and the tool calls the model returns, but not what your code does when it executes a tool. A multi-step agent that makes several model calls and tool invocations therefore leaves one log record per model call at the gateway. Application-level tracing ties those records and your tool spans into one trace tree, with each model-call node carrying provider, token usage, and latency.

## Open-source vs commercial LLM observability tools

The choice between open-source and commercial tools mostly comes down to data sensitivity, team size, and how many providers you call. Open-source tools can be self-hosted, which keeps data inside your perimeter at the price of operating upgrades, storage, and evaluation pipelines yourself. Commercial platforms handle that infrastructure and typically bring managed evaluation, support, and faster onboarding, but telemetry leaves your environment and vendor dependency grows. Four criteria decide most cases: OpenTelemetry support, evaluation depth, coverage of multi-provider routing, and total cost of ownership. Teams with strict data residency requirements lean toward self-hosting; teams shipping at scale with limited DevOps capacity lean toward managed platforms.

A gateway sits alongside either choice, capturing every provider call at the API layer before any of the [LLM observability tools for multi-model applications](/blog/best-llm-observability-tools-for-multi-model-applications) sees it.

## Frequently asked questions

### What does LLM observability mean?

LLM observability means capturing traces, metrics, logs, and evaluations from an LLM application so you can explain why a model answered the way it did. It covers prompts, retrieved context, outputs, token cost, latency, and quality scores, not only whether a request succeeded.

### What is LLM monitoring?

LLM monitoring tracks predefined operational metrics such as latency, error rate, token counts, and cost per request, and alerts when a threshold is crossed. Observability goes further: it lets you investigate unexpected failures through traces, logs, and evaluation scores after they occur.

### What are some effective monitoring tools for LLMs?

Teams combine three kinds of tools: gateway logs and analytics for model-call data, tracing platforms (open-source or commercial) for spans and evaluations, and OpenTelemetry-compatible backends for portability. On ZenMux, Request Logs, Usage Analytics, and Cost Analytics cover the model-call layer across providers.

### How do you measure LLM output quality in production?

Run automated evaluations on sampled production traffic. Score each response for relevance, faithfulness, hallucination, and toxicity, often with an LLM-as-judge that sees the prompt, retrieved context, and answer. Offline evals against a fixed dataset complement this before prompt or model changes ship.

### Can you use OpenTelemetry for LLM observability?

OpenTelemetry is a workable instrumentation layer for LLM observability. Its GenAI semantic conventions define spans and metrics for model calls, tool execution, retrieval, and agents, and they are still in Development status. Evaluators and cost attribution sit on top, because OpenTelemetry carries scores rather than producing them.

### How do you track LLM cost and token usage across multiple providers?

Route calls through one point that records usage for every provider in the same fields. On ZenMux, Request Logs show tokens, cost, and latency per call, and Cost Analytics breaks spend down by model, provider, and API key for Pay As You Go usage. Subscription-plan usage is excluded.

### Does an LLM gateway replace a tracing tool?

A gateway records every model call across providers, but it cannot see what your code does between calls. To trace retrieval steps, tool executions, and agent loops end to end, add application-level tracing and link it to gateway logs through the request ID.
