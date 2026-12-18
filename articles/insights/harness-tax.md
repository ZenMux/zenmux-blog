---
title: "The Harness Tax: Why the Same Model Costs More in Some Coding Agents"
slug: "harness-tax"
description: "The harness tax is the extra cost a coding agent's scaffolding adds to the same model. See what the HarnessTax study found and how to measure it."
category: Technology
---

The harness tax is the extra cost a coding agent's harness adds to the same model. The harness is the software around the model: system prompt, tool definitions, context management, subagents. In the HarnessTax study (arXiv, December 2026), changing the harness moved cost far more than it moved success rate. With Claude Fable 5 on Terminal-Bench 4.0, Claude Code cost 2.1x as much as Pi, with no statistically detectable gap in success.

## Key takeaways

- For a fixed model, the harness had little effect on success rate and a much larger effect on cost. In 36 of 72 comparisons, success rates were similar (gaps within 5%), while costs differed by up to 5.1x (median 1.33x).
- Most of the extra cost is what the harness re-sends on every call: system prompt, tool definitions and accumulated context.
- A minimal harness can compete. Pi, with four tools, sat on the cost-success Pareto frontier on every benchmark in the study.
- The evidence comes from four public benchmarks. Measure your own workload before you switch anything.

## What is the harness tax?

A coding agent is a model inside a harness. The model reasons. The harness runs the loop: it builds the prompt, declares the tools, executes tool calls, appends the results and decides when to compact or delegate. The model provider bills the input tokens of every request, so every choice the harness makes shows up on the invoice.

The harness tax is the cost difference you pay for those choices when the model, and often the success rate, stay the same. It is a cost term, not a financial tax, and it is not related to Harness, the software delivery platform at harness.io.

## What the HarnessTax study measured

The paper, "HarnessTax: How Much Does the Harness Matter for Coding Agents?" (Pan, Yang, Arabzadeh, Chiang, Stoica and Zaharia, of UC Berkeley and Arena, arXiv:2612.05657, submitted 3 December 2026), ran eight models in three production harnesses (Claude Code, Codex and Pi) on four benchmarks: SWE-bench Lite, Terminal-Bench 2.0 and 4.0, and Terminal-Bench Science 0.1. That is 7,092 runs, priced from a single official price list. All figures below come from version 1 of the paper (December 2026).

| Harness | Design, as described in the study | What the study measured |
|---|---|---|
| Claude Code | 23 tools declared with Fable 5; first call with Fable 5 carried about 32K input tokens on Terminal-Bench 4.0, against a task of about 600 tokens | About 2x Pi's cost with Fable 5 on SWE-bench Lite for a 1.1% higher success rate; 2.1x on Terminal-Bench 4.0 with no statistically detectable success gap |
| Codex | Codex CLI; declares tools the model never calls, mostly for subagents and goals | 1.3x Pi's cost with Fable 5 on SWE-bench Lite, because its calls carried 2.1x Pi's input tokens; enabling subagents raised cost 3.0x on Terminal-Bench 2.0 |
| Pi | Four tools (read, write, edit, bash), short instructions, no built-in subagents | On the cost-success Pareto frontier on every benchmark |

Two more results matter for model choice. Across SWE-bench Lite and Terminal-Bench 2.0 and 4.0, the model provider's own harness cost more than Pi in 17 of 21 comparisons, and never led the best alternative on success rate by a statistically detectable margin. And the study found no clear loss in accuracy from the leaner harness: success rates rarely differed significantly. When they did, part of the gap came from missing system features, such as shrinking large images or timing out hung commands.

Read these numbers with care. All four benchmarks are public, so models may have seen the tasks in training. Harnesses change quickly, and the figures describe the versions tested. Results can differ on your codebase.

## Where the extra cost comes from

- **The prefix, on every call.** The harness re-sends its system prompt, tool definitions and task with each request. In the study, tool definitions and instructions accounted for 94% of Claude Code's extra cost over Pi with Fable 5 on SWE-bench Lite.
- **Tools the model never uses.** Claude Code never called 18 of its 23 tools in any SWE-bench Lite run with Fable 5, yet those definitions took 24.4K of the 33.5K tokens in each first request and made up 31% of its cost.
- **Accumulated context.** Every tool output and model response stays in context, and is billed again on each later call. Cost grows roughly with the square of the number of calls until compaction. On Terminal-Bench 4.0 with Fable 5, accumulated context was 51% of Claude Code's extra cost over Pi, and new output another 25%.
- **Subagents.** With GPT-5.6 Luna on SWE-bench Lite, Claude Code's subagents accounted for most of its 5.1x tax over Pi.

## How to reduce the harness tax

- **Shrink the tool set.** In Codex, replacing the tool set with four directly called tools cost less than unmodified Codex in 10 of 12 comparisons, with no statistically detectable effect on success. Load other tool definitions on demand if your harness supports it.
- **Delegate on purpose.** Subagents multiplied cost in the study without a detectable gain in success. Turn them on for tasks that need them.
- **Cap tool output.** Keeping 2,000 tokens of each tool output in Codex cut cost by 26% with GPT-5.6 Luna and 14% with GPT-5.6 Sol on Terminal-Bench 2.0, with no detectable change in success.
- **Do not compact too early.** Lowering Claude Code's compaction threshold from 167K to 100.8K or 64.8K tokens, with Opus 5.5 on 15 Terminal-Bench 4.0 tasks, raised cost by 1.47x to 1.70x and lowered success by 13% to 24% (statistically detectable at 64.8K). More pruning is not always cheaper.
- **Test another harness with the same model.** A same-model comparison isolates what the harness costs. The next section shows how to run one.

## Measure the harness tax on your own workload with ZenMux

The harness decides what each request contains. With ZenMux you can see what was sent and what it cost, and run [coding agents across multiple models](/blog/best-ai-coding-agents-for-multi-model-workflows) without changing the harness. [Claude Code](/docs/best-practices/claude-code.html), Codex, Pi, OpenCode and DeepSeek Harness all connect to ZenMux, and each has its own integration guide in our docs.

- Create one ZenMux Pay As You Go API key per harness, so usage and cost stay separable.
- Point each harness at ZenMux. The Anthropic-compatible base URL is https://zenmux.ai/api/anthropic. The OpenAI-compatible base URL is https://zenmux.ai/api/v1. Follow each harness's integration guide for model IDs. To run a non-Claude model in Claude Code, use its full ZenMux model ID and choose a model that supports the Anthropic protocol; the Claude Code guide shows how.
- Run the same tasks with the same model in each harness. Several models from the study are on our [model list](/models), including Claude Fable 5, GPT-5.6 Sol, GPT-5.6 Luna and Kimi K3.
- Open [Request Logs](/docs/guide/observability/logs.html) (request details need Data Services turned on). Filter by API key. For each request you get input tokens with the cache read and cache write breakdown, output tokens, cost, latency and throughput. In JSON mode you can inspect the request we forwarded upstream.
- Compare the first request of each task (the prefix), requests per task, and cost per request. Use [Cost Analytics](/docs/guide/observability/cost.html) for totals by model, API key and provider. It covers Pay As You Go usage only.
- Score correctness with your own tests. Logs record tokens and cost, not whether the patch was right.

We use [provider routing](/docs/guide/advanced/provider-routing.html) to send each request across the providers that serve the same model, lowest first-token latency first by default, and switch provider when one is unavailable. Our models come from official providers or authorized cloud partners. Requests with unsatisfactory content or high latency can trigger compensation, and the Insurance Compensation page lists each case and its payout.

ZenMux is a hosted gateway. If you need a fully self-hosted or on-premises gateway, or must keep all model traffic inside your own infrastructure, we are not the right fit.

Start with the [quickstart](/docs/guide/quickstart.html), and use a Pay As You Go key for production. The [Builder Plan](/pricing/subscription), a fixed monthly subscription from $20, is for personal development and learning; its requests show no per-request charge in Request Logs.

## Swap the harness or swap the model?

Look at the bill first, ideally as [cost per finished task](/blog/reducing-llm-cost-optimization-per-task) rather than cost per token. If the first request is large, requests per task are high, or most of the input is re-sent context, the harness is the lever. Trim it, or try a leaner one. If the harness is already lean and the output is still wrong, the model is the lever. The study points the same way: the harness mostly moved cost, not success.

## Frequently asked questions

### What is an agent harness?

An agent harness is the software around a model that turns it into an agent: the system prompt, tool definitions, context management and subagents. The model reasons; the harness runs the loop and decides what every request sends. Claude Code, Codex and Pi are examples.

### Is Claude Code an agent harness?

Claude Code is a coding-agent harness: it wraps a model in a system prompt, tools and context management. The HarnessTax study tested it alongside Codex and Pi. You can also point it at ZenMux and use models that support the Anthropic protocol.

### Is the harness tax caused by the model or by the harness?

By the harness. In the HarnessTax study, a fixed model reached similar success rates in different harnesses at very different costs. The harness controls the system prompt, the tool definitions and how much context is re-sent with each call.

### Does a leaner harness lower accuracy?

The study found no clear loss in accuracy. Success rates rarely differed significantly across harnesses on four public benchmarks. On some long tasks, missing features such as image shrinking and command timeouts caused failures. Test on your own tasks.

### Which harness adds the least overhead?

Among the three the study tested, Pi was on the cost-success Pareto frontier on every benchmark. Claude Code cost about 2x as much with Claude Fable 5 on SWE-bench Lite and 2.1x on Terminal-Bench 4.0. Other harnesses were not tested, so measure the ones you use.

### How do I see what my coding agent sends?

Route it through ZenMux and open Request Logs, which needs Data Services turned on for request details. Each request shows its token breakdown, cost and latency, and the JSON view shows the request we forwarded upstream.
