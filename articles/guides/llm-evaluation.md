---
title: "LLM Evaluation: Methods, Metrics, and a Model Comparison Workflow"
slug: "llm-evaluation"
description: "LLM evaluation explained: reference-based, LLM-as-a-judge, human and benchmark methods, core metrics, RAG and agent checks, and a comparison workflow."
category: Tutorials
---

LLM evaluation measures how well a language model does a specific job: output quality, safety, latency, and cost. This guide covers the four main methods, the metrics that matter, offline and production evaluation, LLM-as-a-judge, RAG and agent checks, and a five-stage workflow for comparing models on your own data.

## Key takeaways

- LLM evaluation scores quality, safety, latency, and cost against criteria you define before you run any model.
- Four methods cover most needs: reference-based metrics, LLM-as-a-judge, human review, and benchmarks. Production teams combine at least two.
- Offline evaluation runs a fixed golden set before release. Online evaluation watches live traffic after release. Each feeds the other.
- LLM judges show position, verbosity, and self-preference bias. Swap response order, anchor the rubric, use a judge from another provider, and spot-check with humans.
- RAG systems add retrieval metrics. Agents need trajectory-level scoring, not just a final-answer check.
- Public benchmarks shortlist models. Your own task-specific evaluation makes the decision.

## What is LLM evaluation, and why does it matter?

LLM evaluation is the systematic measurement of a model’s outputs against defined criteria, so you can trust, compare, and ship it. It rests on four dimensions: output quality (accuracy, coherence, task completion), safety (harmful content, bias, policy compliance), latency, and cost. The last two decide whether a model is viable in production at all.

Three pressures make it non-negotiable:

- **Silent failures.** A hallucinated answer reads as confident and plausible. No runtime error surfaces it. Only evaluation catches it before users do.
- **Model churn.** New models and new versions of existing ones ship constantly. Without a repeatable test, you have no basis for deciding when to switch, stay, or route traffic differently.
- **Distribution gaps.** A model that scores well on a public benchmark can still degrade on your prompts, long contexts, or edge-case inputs. Evaluating on the real distribution of your inputs closes that gap.

Treat evaluation as the decision layer for model selection and routing: choices rest on evidence, not intuition.

## The four main approaches to evaluating LLMs

Each approach answers a different question and fits a different stage of development.

**Reference-based evaluation.** Compare the output with a known-good reference: a correct answer, a canonical summary, an expected translation. Metrics such as exact match, BLEU, and ROUGE score the overlap. It is fast, reproducible, and cheap at scale. The limits: it needs labeled data, and it penalizes valid outputs that word things differently.

**Reference-free evaluation (LLM-as-a-judge).** A second model receives the prompt, the response, and a scoring rubric, then returns a score or a preference. It handles open-ended work such as writing, reasoning chains, and multi-turn dialogue, where no single correct answer exists. The judge has its own biases, so calibrate it against human ratings.

**Human evaluation.** Trained annotators or domain experts rate outputs on defined dimensions. It gives the highest-fidelity signal for subjective or high-stakes tasks. It is also slow, expensive, and hard to reproduce across rater pools. Use it selectively: to calibrate automated metrics, audit edge cases, or approve a model before production.

**Benchmark-based evaluation.** Run the model through a standardized test suite and report scores on fixed tasks. Benchmarks allow direct comparison across models, but they suffer from saturation and contamination (more below). Use them as a starting point, not a verdict.

A practical rule: use reference-based metrics when you have labels and constrained outputs; LLM-as-a-judge when tasks are open-ended and annotation budgets are small; human review when stakes are high or automated scores need calibration; benchmarks to shortlist candidates across providers.

## Core LLM evaluation metrics

Metrics fall into three groups. The task decides which subset matters, not convention.

- **Quality.** Accuracy: does the output match a known answer? Relevance: does it address the user’s actual query? Faithfulness: are its claims grounded in the provided source material? Faithfulness is the inverse of hallucination.
- **Safety.** Toxicity: does the output contain harmful, offensive, or policy-violating content?
- **Operational.** Latency: time from request to first token and to the completed response. Cost: inference spend per token, which scales with request volume.

Weighting follows the task. RAG tasks prioritize faithfulness: a relevant but hallucinated answer is still a failure. Customer-facing deployments weigh toxicity alongside quality. High-throughput pipelines treat latency and cost as hard constraints that filter candidates before quality scoring starts. No single metric is enough. Pair at least two quality metrics with one operational metric, so quality and cost sit in the same decision.

## Offline vs online (production) evaluation

**Offline evaluation** runs on a fixed, curated golden set before deployment. It feeds automated test suites in CI, so every model or prompt change is scored against the same inputs. Results are reproducible and comparable across versions. The limit: a golden set reflects yesterday’s traffic, not tomorrow’s edge cases.

**Online evaluation** works on live requests. It captures three kinds of signal: guardrail checks on every response, user feedback (ratings, regeneration clicks, abandoned sessions), and LLM-as-a-judge scoring on a sample of traffic. Guardrails run synchronously and can block or flag a response before the user sees it. Feedback arrives later and exposes failure modes the golden set missed.

The two modes form a loop. Failure clusters from production (low ratings, guardrail triggers, high regeneration rates) are labeled and added to the golden set, which then runs through the offline suite. Cost and latency belong in the online frame too: log token counts, time to first token, and end-to-end latency per request, and read them next to quality scores. In ZenMux, [Request Logs](/docs/guide/observability/logs.html) record tokens, cost, latency, throughput, and finish reason for each call, and the request details page shows the full request and response.

## LLM-as-a-judge: method and pitfalls

A strong model scores or ranks outputs automatically. It is fast and cheap relative to human review, but it introduces systematic biases that corrupt results unless you control for them.

### Three judging configurations

- **Pointwise:** the judge assigns a numeric rating to one output against a rubric.
- **Pairwise:** the judge sees two outputs side by side and picks the better one.
- **Rubric-based:** quality is split into named criteria such as accuracy, coherence, and groundedness, and each is scored separately.

### Known biases

The MT-Bench paper (Zheng et al., arXiv:2306.05685) documents three: position bias, where the judge favors a response because of where it appears in the prompt; verbosity bias, where longer answers score higher regardless of content; and self-enhancement bias, where a model rates its own outputs above other models’ outputs. This guide calls the last one self-preference.

### Mitigation

- Swap response order across duplicate runs to detect and cancel position bias.
- Write explicit rubric criteria with defined score anchors to curb verbosity inflation.
- Use a judge from a different provider than the models under test to reduce self-preference.
- Spot-check a stratified sample of judge decisions with human reviewers.

Calibration is not a one-time step. Judge behavior changes when the judge model is updated, so re-check agreement with humans on the same schedule you ship changes.

## Evaluating RAG systems

Standard evaluation measures only what the model generates. A RAG system adds a retrieval stage, and retrieval failures flow straight into the answer. A generation metric alone cannot tell a hallucination caused by a weak model from one caused by a retriever that returned the wrong documents. Add three retrieval-aware metrics:

- **Context precision:** how many of the retrieved chunks are relevant to the query. In Ragas the metric is rank-aware, so relevant chunks near the top score higher. Low precision feeds the model noisy context.
- **Context recall:** whether everything needed to answer was present in the retrieved set. Low recall forces the model to answer from incomplete evidence.
- **Groundedness (faithfulness):** whether each claim in the answer traces back to the retrieved context rather than the model’s own parametric knowledge. Ragas defines it as the number of claims the retrieved context supports, divided by the total number of claims in the response.

A minimal workflow: retrieve, score precision and recall against a labeled reference set, generate, then score groundedness against the retrieved context. Answer correctness and semantic similarity apply at the final output stage.

## Evaluating LLM agents and multi-step workflows

Agents extend evaluation from a single response to a full trajectory: tool selection, multi-step reasoning, and task completion. An agent can pick the wrong tool, pass malformed arguments, or reach a correct answer through an invalid path.

- **Step level.** Score each step’s action, the tool or resource invoked, and the intermediate state it produced. One bad invocation mid-trajectory propagates forward, so per-step scores diagnose more than a final-answer score does.
- **Tool-use correctness.** Did the agent call the right tool, pass valid parameters, and handle the output correctly before moving on?
- **Task completion.** Did the agent reach the defined end state (a filled form, a resolved ticket, a correct query)? Completion rate is the primary signal; steps taken versus the minimum required is the secondary one. Both can be measured without human annotation.
- **Reasoning quality.** Compare the agent’s path with reference trajectories or plans. Without references, LLM-as-a-judge scoring of intermediate steps is the practical fallback.

## LLM evaluation frameworks and tools

Open-source frameworks automate the scoring layer, and they sit within the wider set of [evaluation tools for comparing models and prompts](/blog/best-llm-evaluation-tools-for-comparing-models-and-prompts). Ragas is an evaluation framework for AI applications, with RAG metrics such as faithfulness and context precision. DeepEval describes itself as an LLM evaluation framework. Some tools focus on offline regression tests, others on production tracing and observability. Pick by stage, pipeline type, and data-handling requirements, and expect to combine them: no single tool covers every stage.

## Standard LLM benchmarks

Benchmarks are standardized test suites that measure model capability on fixed questions, coding problems, or reasoning tasks. Four are widely cited:

- **MMLU** (Massive Multitask Language Understanding): 57 tasks across elementary mathematics, US history, computer science, law, and more (Hendrycks et al., arXiv:2009.03300). Scores reflect breadth of knowledge.
- **HELM** (Holistic Evaluation of Language Models): measures seven metrics for each scenario: accuracy, calibration, robustness, fairness, bias, toxicity, and efficiency (Liang et al., arXiv:2211.09110).
- **HumanEval:** measures functional correctness of code generated from docstrings, checked by unit tests (Chen et al., arXiv:2107.03374).
- **BIG-Bench Hard:** 23 challenging BIG-Bench tasks where earlier models fell below the average human rater, many of them requiring multi-step reasoning (Suzgun et al., arXiv:2210.09261).

Benchmarks have two structural limits. Contamination occurs when training data includes benchmark questions, which inflates scores without reflecting real capability. And a leaderboard ranks models on a fixed distribution that rarely matches your production task. A model that ranks high on a general benchmark can still lose on your narrow legal-summarization or extraction task.

Use benchmarks as a first filter: they remove clearly weak candidates before custom evaluation begins. The [free tools for comparing AI model performance](/blog/free-ai-model-comparison-measures) answer different questions (human preference, task scores, price, speed), so match each leaderboard to the question you are asking. On ZenMux, [ZenMux-Benchmark](/docs/about/zenmux-benchmark.html) adds a channel-level view: it scores every provider channel of a model separately on Humanity’s Last Exam (Text Only), with test code and results published on GitHub. The decisive signal still comes from task-specific evaluation on your data, your rubrics, and your thresholds.

## How to build an evaluation dataset (golden set)

A golden set is a curated collection of representative inputs paired with expected or graded outputs. Every model response is scored against it. Build it in four steps:

- **Source examples from production logs.** Real queries carry the actual distribution of usage: ambiguous phrasing, domain terminology, failure-prone patterns that synthetic data misses.
- **Add targeted edge cases.** Adversarial prompts, very long contexts, multilingual queries, and out-of-scope requests expose brittleness that average-case examples hide.
- **Attach labels or graded outputs.** Give each example an expected answer, a rubric score, or a ranked set of acceptable responses. Use expert annotators for subjective tasks and exact-match references for deterministic ones.
- **Version and maintain the set.** Store it in a versioned repository and tag each release. Versioning lets you attribute score changes to the model rather than to dataset drift.

Quality erodes without curation. New features, updated policies, and observed failure modes justify new examples; examples that no longer reflect real usage should be retired. Size it so you can label every example carefully, yet cover the task’s full input space.

## A reproducible workflow: from golden set to model selection

The workflow runs in five stages: define the task and metrics, build a golden set, run candidate models side by side, score quality with cost and latency, then monitor the selected model in production.

**Stage 1: Define the task and metrics.** State the task in one sentence: input format, expected output format, acceptance criterion. Metrics follow from that definition. A summarization task uses faithfulness and compression ratio. A classification task uses accuracy and F1. Fix the metrics before running any model, so results cannot be rationalized afterward.

**Stage 2: Build and curate the golden set.** Give each example a reference answer and a per-metric weight. Weights encode business priority: a customer-support task weights tone compliance above lexical overlap.

**Stage 3: Run candidate models side by side.** Send identical prompts from the golden set to every candidate and log full request metadata: model identifier, provider, temperature, and token counts. Evaluating across providers without rewriting integration code makes this stage tractable. With ZenMux you get one account and one API for models from OpenAI, Anthropic, Google, DeepSeek, and others, so the same request reaches each candidate. You pick them by slug from the [model catalog](/models) and call them through the OpenAI Chat Completions, OpenAI Responses, Anthropic Messages, or Google Gemini protocol. For a quick manual check before scripting, [PK mode in Studio Chat](/docs/guide/studio/studio-chat.html) sends the same question to up to 10 model windows side by side, and each window can pick its own model, provider, and parameters.

The script below follows the Chat Completions pattern from the [quickstart](/docs/guide/quickstart.html). It runs a small golden set through three candidates and scores each answer with a judge from a different provider, [DeepSeek V4 Pro](/deepseek/deepseek-v4-pro), so no candidate grades itself.

```
import time
from openai import OpenAI

client = OpenAI(base_url="https://zenmux.ai/api/v1", api_key="<ZENMUX_API_KEY>")

CANDIDATES = ["openai/gpt-6-sol", "anthropic/claude-sonnet-5.5", "google/gemini-3.8-flash"]
JUDGE = "deepseek/deepseek-v4-pro"

GOLDEN = [
    {"prompt": "What is the capital of France? Answer in one word.", "reference": "Paris"},
    {"prompt": "Name the HTTP status code for 'Not Found'.", "reference": "404"},
]

def ask(model, prompt):
    start = time.time()
    resp = client.chat.completions.create(
        model=model,
        messages=[{"role": "user", "content": prompt}],
    )
    return resp.choices[0].message.content, time.time() - start, resp.usage.total_tokens

def judge(prompt, answer, reference):
    rubric = (
        "Score the answer from 1 to 5 against the reference. 5 = fully correct, 1 = wrong. "
        "Reply with a single digit.\n"
        f"Question: {prompt}\nReference: {reference}\nAnswer: {answer}"
    )
    resp = client.chat.completions.create(
        model=JUDGE,
        messages=[{"role": "user", "content": rubric}],
    )
    return int(resp.choices[0].message.content.strip()[0])

for model in CANDIDATES:
    scores, seconds, tokens = [], [], 0
    for case in GOLDEN:
        answer, secs, used = ask(model, case["prompt"])
        scores.append(judge(case["prompt"], answer, case["reference"]))
        seconds.append(secs)
        tokens += used
    print(model, sum(scores) / len(scores), round(sum(seconds) / len(seconds), 2), tokens)
```

Two golden examples keep the script readable; a real run uses far more, drawn from your own traffic. The printed line gives mean judge score, mean end-to-end seconds, and total tokens per candidate. For a pairwise judge, run each comparison twice with the response order swapped.

To keep runs comparable, pin the upstream provider by adding a [provider suffix](/docs/guide/advanced/provider-routing.html) to the model name, in the form `model_slug:provider_slug`, instead of relying on default routing.

**Stage 4: Score quality, cost, and latency together.** Treat them as one scoring problem, not three checks. Combine automated judge scores and human spot-checks into a weighted quality composite per model, then record cost and median latency next to it as first-class dimensions. A model with the top quality score that misses the latency budget of a real-time feature is the wrong choice for that feature. The best model for one task is rarely the best for another, which is why per-task scoring beats a single global ranking. The output of this stage is task-level routing: each request class goes to the model that wins on the composite for that class.

Cost belongs in the table from the start. Listed ZenMux rates for the three candidates above, per million tokens (rates can change):

| Model | Input | Output |
|---|---|---|
| `openai/gpt-6-sol` | $2 (prompts up to 272K tokens) | $10 (prompts up to 272K tokens) |
| `anthropic/claude-sonnet-5.5` | $2 | $10 |
| `google/gemini-3.8-flash` | $0.75 | $3.75 |

Multiply those rates by the token counts your golden set actually produces. [Cost Analytics](/docs/guide/observability/cost.html) breaks pay-as-you-go spend down by model, API key, and provider, so a dedicated API key per evaluation run keeps its spend and logs easy to isolate.

**Stage 5: Monitor and iterate in production.** Evaluation does not end at selection. Keep logging every request, and feed outputs that get low ratings back into the golden set. Requests that triggered Insurance Compensation, which is recorded for unsatisfactory content or high latency, are also worth reviewing as candidate test cases. Track metric distributions over time: a drop in faithfulness points to prompt drift or a provider-side model update. Then restart from Stage 3 with the updated golden set.

## Best practices and common pitfalls

Evaluation most often fails in four ways. Each has a direct fix.

### 1. Use representative data, not convenient data

Clean, easy examples produce scores that collapse in production. The golden set must reflect the real distribution of user inputs, including edge cases, adversarial phrasings, and domain vocabulary.

### 2. Combine complementary metrics, not a single score

A model tuned to one score can quietly degrade on everything unmeasured. Pair quality metrics (faithfulness, relevance, coherence) with task-specific signals so no single number drives the decision.

### 3. Track cost and latency with quality, not after it

A model with the highest accuracy and prohibitive latency fails production SLAs. Measure cost per call and p95 latency in the same run as quality, so trade-offs show up before deployment.

### 4. Monitor continuously, not once at launch

Data drift and prompt changes degrade performance after release. Re-run the golden set on a schedule and route score drops below your thresholds to human review. Keep humans in the loop at fixed intervals, not only when an alert fires: automated metrics and LLM judges carry biases that only human review surfaces.

Start with about 50 representative prompts, run the workflow once end to end, and let the results decide which model serves each task.

## Frequently asked questions

### What are LLM evaluations?

LLM evaluations are structured tests that score a language model’s outputs against defined criteria such as accuracy, relevance, faithfulness, safety, latency, and cost. Teams use them to compare models, catch hallucinations before release, and decide which model should handle each task in production.

### How can I evaluate the performance of an LLM?

Define the task and metrics first, then build a golden set of representative prompts with expected answers. Run every candidate model on the same prompts, score the outputs with reference-based metrics, an LLM judge, or human review, and compare quality alongside cost and latency.

### What is LLM-as-a-judge evaluation?

LLM-as-a-judge evaluation uses a second language model to score or rank outputs against a rubric. It works for open-ended tasks with no single correct answer. Judges show position, verbosity, and self-preference bias, so swap response order, anchor the rubric, and calibrate against human ratings.

### What is the BLEU metric used for in LLM evaluation?

BLEU measures n-gram overlap between a model’s output and one or more reference texts. It was designed for machine translation and still suits tasks with constrained, predictable wording. It penalizes correct answers phrased differently from the reference, so it is rarely enough on its own for open-ended generation.

### How are LLM benchmarks evaluated?

Benchmarks run a model on a fixed set of questions or tasks and score the answers with a defined metric, such as accuracy on MMLU or unit-test pass rate on HumanEval. Scores are comparable across models, but contamination and fixed task distributions limit how far they predict your own results.

### How do I build evaluations for an LLM?

Build a golden set from real production queries, add edge cases, attach expected answers or rubric scores, and keep the set versioned. Then choose metrics that match the task, run candidate models on identical prompts, and re-run the set whenever the model, prompt, or traffic changes.

### Can I compare AI models for free?

Public leaderboards and model pages let you compare models without paying. ZenMux model pages list each provider’s prices, latency, and throughput. Running your own test prompts through the API is billed per token, so a small golden set keeps the cost of a comparison low.
