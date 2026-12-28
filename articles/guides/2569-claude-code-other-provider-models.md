---
title: "Gateways That Let Claude Code Use Models From Other Providers (2026): Setup and Model Mapping"
slug: claude-code-other-provider-models
description: "Compare seven gateways for Claude Code, map GPT, Gemini and DeepSeek to model aliases in Bash and verify a code change with a local Python test."
category: Tutorials
---

Claude Code can use GPT, Gemini and DeepSeek through ZenMux’s Anthropic-compatible endpoint. Set two environment variables to connect, and one ZenMux API key gives you access to over 200 models. You can then choose which model Claude Code calls when you select haiku, sonnet or opus.

*Updated December 16, 2026.*

## TL;DR

- Choose a gateway that accepts Anthropic Messages requests and recognizes the model ID you want to use.
- To start with GPT-5.4 on ZenMux, set `ANTHROPIC_DEFAULT_SONNET_MODEL` to `openai/gpt-5.4` and run `claude --model sonnet`.
- With the mappings below, `/model opus` selects Gemini 4 Carbon and `/model haiku` selects DeepSeek V4.1 Flash.
- Run `/status` to check the connection. The ZenMux log for each request identifies the model that handled it.

## What a Gateway Needs for Claude Code to Use Other Models

Your app might call GPT through OpenAI Chat Completions. Claude Code can reach the same model through Anthropic Messages. ZenMux translates either request into the format the provider expects.

Four settings determine how Claude Code reaches the model.

1. The gateway must accept POST requests to `/v1/messages` and return a response Claude Code can read.
2. Set `ANTHROPIC_BASE_URL` to the gateway’s base URL. On ZenMux it ends in `/api/anthropic`, because Claude Code appends `/v1/messages` itself.
3. Claude Code sends `ANTHROPIC_AUTH_TOKEN` as a bearer token. Some gateways also require a header identifying the provider.
4. Use the model name your gateway accepts. ZenMux uses `openai/gpt-5.4` for GPT-5.4, while an internal gateway may give the same model a local name.

Anthropic’s support for gateways doesn’t cover routing Claude Code to non-Claude models. Each gateway handles tool call translation for those models.

## Claude Code Gateways for GPT, Gemini and DeepSeek

The table compares how seven gateways connect to Claude Code, which models they expose and where you can check costs:

| Gateway | Connection | Examples | Deployment | Model selection | Usage and cost |
| --- | --- | --- | --- | --- | --- |
| ZenMux | Anthropic URL and ZenMux key | GPT, Gemini, DeepSeek, GLM | Cloud service | Full ID per slot | Analysis > Logs |
| OpenRouter | API base URL and key | GPT | Cloud service | Role settings or picker | Activity |
| LiteLLM | Proxy URL and key | GPT, Gemini | Own or shared proxy | Exposed model name | Logs and spend |
| Portkey | Gateway URL, key and headers | GPT, Grok, Kimi | Cloud option | Provider header and model ID | Logs and costs |
| Bifrost | Anthropic path and virtual key | GPT on OpenAI or Azure | Own or shared instance | Provider prefix and model | Logs and provider bill |
| Vercel AI Gateway | Claude Code URL and key | GPT | Cloud service | Gateway catalog in /model | Overview and AI traces |
| claude-code-router | Local URL and client key | DeepSeek, Kimi | Local router | Agent profile | Logs and cost estimates |

With OpenRouter, you can assign a chat model to a role or choose from the models in the picker. OpenRouter limits its Claude Code compatibility guarantee to Anthropic’s first-party service.

LiteLLM can expose a local name for a particular deployment. With gateway model discovery enabled, /model lists the names your LiteLLM key can access.

Portkey selects the provider through the x-portkey-provider header. When you switch providers, update that header along with the model ID.

Bifrost uses the /anthropic path for Claude Code. A prefix such as openai/ or azure/ tells Bifrost which provider should handle a GPT request.

Vercel AI Gateway has a dedicated URL ending in /claude-code. Enabling gateway model discovery brings its catalog into the /model picker.

With claude-code-router, you can save a default model and individual alias settings in a local profile. Launch Claude Code with that profile to apply them.

ZenMux keeps the same base URL and API key as you switch from GPT to Gemini in Claude Code. Your application can also use that key with ZenMux’s OpenAI or Gemini interface. That’s why ZenMux is a good fit if you use the same models in a coding tool and in your application.

## Claude Code Setup With ZenMux

Install Claude Code and open a fresh Bash shell. For a team repository, create a ZenMux Pay As You Go key in the organization that pays for the project. Load it into the `ZENMUX_API_KEY` environment variable before running the commands below.

### Connection and authentication

The first two lines point Claude Code at ZenMux and supply the key. The third clears any direct Anthropic API key that the shell inherited.

```bash
export ANTHROPIC_BASE_URL="https://zenmux.ai/api/anthropic"
export ANTHROPIC_AUTH_TOKEN="${ZENMUX_API_KEY:?Set ZENMUX_API_KEY first}"
export ANTHROPIC_API_KEY=""
```

### Model IDs for the three aliases

Each alias points to a model ID. The environment variable holding that ID is often called a model slot. Set the three variables below in the same shell to use GPT-5.4 for sonnet, Gemini 4 Carbon for opus and DeepSeek V4.1 Flash for haiku.

```bash
export ANTHROPIC_DEFAULT_HAIKU_MODEL="deepseek/deepseek-v4.1-flash"
export ANTHROPIC_DEFAULT_SONNET_MODEL="openai/gpt-5.4"
export ANTHROPIC_DEFAULT_OPUS_MODEL="google/gemini-4-carbon"
```

You can start with any of the three aliases. The exercise below starts with opus for diagnosis, then switches to sonnet for the edit and haiku for review.

### A CSV parsing bug you can reproduce locally

A comma inside a quoted CSV field belongs to the field. A simple string split treats it as a separator. Save this Python 3 example as `check_import`.py in an empty directory.

```python
def parse_row(row):
    return row.split(",")

assert parse_row('Ada,active') == ['Ada', 'active']
assert parse_row('"Lee, Ada",active') == ['Lee, Ada', 'active']
```

Run the file from that directory.

```bash
python3 check_import.py
```

The first assertion passes. The second raises AssertionError because the parser returns three fields. The expected result is ['Lee, Ada', 'active'].

### One edit across three models

Run `claude --model opus` in the same directory. Enter `/status` to check the connection. Claude Code should show https://zenmux.ai/api/anthropic as the base URL and `ANTHROPIC_AUTH_TOKEN` as the token source. It may ask permission to read or edit the file and run the test.

1. Ask Gemini on opus to read `check_import`.py and explain why the second assertion fails. Tell it to leave the file unchanged.
2. Enter `/model sonnet` to switch to GPT. Ask it to change only `parse_row`, use Python’s standard CSV reader and rerun the test.
3. Enter `/model haiku` to switch to DeepSeek. Ask it to inspect the revised function and list the fields it returns for the quoted name.

Here’s one way to fix the function while keeping both assertions intact.

```python
def parse_row(row):
    import csv
    return next(csv.reader([row]))
```

Run python3 `check_import`.py again. Both assertions now pass, so Python exits with status 0 and prints nothing.

### The model behind an edit

With Data Services enabled, open Analysis > Logs in ZenMux. Filter by key and time, then open Details for the request that asks to change only `parse_row`. With this mapping, the Model field for that request should show `openai/gpt-5.4`.

In JSON mode, User → ZenMux shows the request Claude Code sent. ZenMux → Origin shows what the gateway forwarded to the provider. You can compare the model ID and tool definitions in the two requests.

## Model Mapping Examples for Claude Code

If you usually start Claude Code with sonnet, assign the model you use most often to that slot. The table shows three ways to divide the work. Use the full model IDs from the Bash example when you change the settings.

| Workflow | Haiku | Sonnet | Opus |
| --- | --- | --- | --- |
| Coding and review | DeepSeek V4.1 Flash | GPT-5.4 | Gemini 4 Carbon |
| Long specifications | DeepSeek V4.1 Flash | Gemini 4 Carbon | GPT-5.4 |
| Lower-cost trial | DeepSeek V4.1 Flash | DeepSeek V4.1 Flash | DeepSeek V4.1 Flash |

For everyday coding, run `claude --model sonnet` to start with GPT. For an independent review, start a new session with `claude --model haiku`. DeepSeek can then read the patch on disk without the earlier discussion in its context.

For a long specification, swap the Sonnet and Opus values in the shell before starting a new session. Launch with `claude --model sonnet` and ask Gemini to locate the exact paragraph that defines the expected behavior. Switch to GPT with `/model opus` when you’re ready to edit.

For a cost comparison, try the everyday coding setup first, then assign DeepSeek V4.1 Flash to all three slots. Start both runs from the same files and use the same tests. Add up the Cost entries in ZenMux for each run through the first time all tests pass, including calls to fix earlier mistakes.

If the totals differ, group the calls by model and provider to see where the extra cost came from. ZenMux’s [guide to multi-model observability](/blog/best-llm-observability-tools-for-multi-model-applications) covers the usage and pricing data behind that comparison.

## What Changes When Claude Code Runs a Non-Claude Model

ZenMux translates the API request. Claude Code uses the model ID to decide which controls to offer in the terminal and how much conversation history to keep.

Claude Code offers different reasoning effort levels by model. If you map GPT to opus, choosing an Opus effort level doesn’t tell you which parameters reach GPT. Open ZenMux → Origin to see how the gateway translated your settings.

ZenMux lists a context window of 1,048,576 tokens for Gemini 4 Carbon. If Claude Code doesn’t recognize the model ID, it may assume a different window and summarize the conversation earlier than necessary.

The startup warning shows the window Claude Code assumes. For an unrecognized ID with a one-million-token window, the `[1m]` suffix tells the client how much context to expect. The provider still enforces the model’s actual limit.

## Summary

Choose ZenMux to use GPT, Gemini and DeepSeek in Claude Code with one base URL and one API key. Set the aliases once, then use /model to switch from writing code to reviewing it. The ZenMux request log shows which model handled each step and how much each call cost.

## FAQ

### Can I use GPT in Claude Code without changing the other slots?

Yes. Once Claude Code is connected to ZenMux, set `ANTHROPIC_DEFAULT_SONNET_MODEL` to `openai/gpt-5.4` and run `claude --model sonnet`. The other slots keep their existing mappings.

### Why does Claude Code still start on Opus after I change the Sonnet setting?

A saved preference can still select Opus at startup. The Sonnet variable determines which model loads when you select sonnet. Run `claude --model sonnet` to start this session with that model.

### Can I switch models for this session only?

Yes. Open /model, highlight the model and press s. With the default key bindings, pressing Enter or typing /model followed by a name also saves your choice for future sessions.

### Does a successful chat response mean the model can edit files?

No. Editing requires a working tool call and permission to change the file. If Claude Code explains the bug but leaves the file untouched, check its permissions and inspect the tool call in the ZenMux request details.

### Why do I see another model in the logs?

Claude Code uses the Haiku slot for background tasks as well. With the first mapping, DeepSeek calls may appear alongside a GPT edit. Subagents can also have their own model settings. In ZenMux, check the Model field on the request that contains your edit instruction.

### Can another coding tool use the same ZenMux key?

Yes. A ZenMux key works across its Anthropic, OpenAI and Gemini interfaces. Each tool needs the URL for the protocol it sends. The [comparison of multi-model coding agents](/blog/best-ai-coding-agents-for-multi-model-workflows) covers how other editors and terminal tools connect.
