---
title: "Claude Code Third-Party API Key Providers in 2026: How to Connect ZenMux"
slug: claude-code-api-providers
description: "Compare third-party API key providers for Claude Code in 2026: ZenMux, Anthropic API, Amazon Bedrock, Google Vertex AI, Microsoft Foundry and OpenRouter."
category: Tutorials
---

Claude Code runs on a ZenMux API key at the same per-token rates Anthropic publishes for Claude Sonnet 5.5. One Pay As You Go balance also pays for the GPT, Gemini and DeepSeek calls the same product already makes. Point `ANTHROPIC_BASE_URL` at its Anthropic-compatible endpoint and pass a ZenMux key as `ANTHROPIC_AUTH_TOKEN`; no local proxy is needed. A dedicated coding key keeps those charges easy to find.

*Updated December 14, 2026. Prices are in USD.*

## TL;DR

- Point Claude Code at `https://zenmux.ai/api/anthropic` with a ZenMux key, then confirm the connection with `/status`.
- The ZenMux guide recommends `CLAUDE_CODE_DISABLE_EXPERIMENTAL_BETAS="1"` so requests avoid long routing times.
- One ZenMux balance pays for Claude Code and for GPT, Gemini and DeepSeek calls, and request logs filter by key, model and time range.
- ZenMux lists Claude Sonnet 5.5 at $2 per million input tokens, $10 per million output tokens and $0.10 per million cache-read tokens. These are the same rates Anthropic publishes.

## Claude Code compatible services compared

Claude Code's own documentation describes an LLM gateway as a service between Claude Code and the model provider, configured with `ANTHROPIC_BASE_URL`. ZenMux connects that way. The cloud routes use their own setup in Claude Code. Google Vertex AI is now branded Google Cloud's Agent Platform.

| Provider route | How Claude Code connects | Billing and cost tracking | Models on the same account |
| --- | --- | --- | --- |
| ZenMux | `ANTHROPIC_BASE_URL` set to the ZenMux Anthropic endpoint; ZenMux key in `ANTHROPIC_AUTH_TOKEN`; no local proxy | One Pay As You Go balance; request logs by key, model and time range | Claude plus GPT, Gemini, DeepSeek and others, 200+ models in all |
| Anthropic API (Claude Console) | An API key, or a Console sign-in without one. | Pay as you go, with a usage dashboard. | Claude models |
| Amazon Bedrock | An API key or AWS credentials. | Billed through AWS and tracked in AWS Cost Explorer. | Claude and the other models in the Bedrock catalog |
| Google Vertex AI (Agent Platform) | GCP credentials in a billing-enabled project with the API enabled. | Billed through GCP and tracked in GCP Billing. | Claude, Gemini and other Model Garden models |
| Microsoft Foundry | An API key or Microsoft Entra ID. | Billed through Azure and tracked in Azure Cost Management. | Claude and the other models in the Foundry catalog |
| OpenRouter | Its Anthropic-compatible base URL with an OpenRouter key in `ANTHROPIC_AUTH_TOKEN`. Its Claude Code support is guaranteed only with the Anthropic first-party provider. | Billed to the OpenRouter account. | Claude and the other models in the OpenRouter catalog |

## ZenMux setup for Claude Code in three steps

1. Create a Pay As You Go key in the account that should pay for the repository. For company work, switch to the organization before creating the key. Load it into `ZENMUX_API_KEY` through your secret store.
2. In the Bash shell that will launch Claude Code, set the endpoint, credentials and the recommended beta switch:
   ```bash
   export ANTHROPIC_BASE_URL="https://zenmux.ai/api/anthropic"
   export ANTHROPIC_AUTH_TOKEN="${ZENMUX_API_KEY:?Set ZENMUX_API_KEY first}"
   export ANTHROPIC_API_KEY=""
   export CLAUDE_CODE_DISABLE_EXPERIMENTAL_BETAS="1"
   claude
   ```
3. Inside the session, enter `/status`. Look for the ZenMux base URL and `ANTHROPIC_AUTH_TOKEN` as the credential source. Then enter `/model` to see which model the session will use.

The empty `ANTHROPIC_API_KEY` clears any direct Anthropic key inherited by this shell. Setting the variables before launch also covers first login and logging in again after logout, when the settings-file environment block may not load. The ZenMux guide recommends disabling experimental betas so requests avoid long routing times. The [ZenMux Claude Code guide](https://zenmux.ai/docs/best-practices/claude-code.html) lists these variables and the matching status fields.

Production repositories belong on Pay As You Go keys. The Builder Plan subscription is for personal development and must not be used in production. The ZenMux explainer on [Claude Code limits](https://zenmux.ai/blog/understanding-claude-code-limits) covers rate limits and this key choice.

## Anthropic-compatible endpoint and credential variables

Claude Code sends Anthropic Messages requests. ZenMux accepts that format at `https://zenmux.ai/api/anthropic`, so the CLI connects directly. Claude Code still reads files and runs permitted tools in the working environment. Only the model call goes to the configured endpoint.

The environment variable names belong to the client. The variable is named `ANTHROPIC_AUTH_TOKEN`, but its value is a ZenMux credential when the destination is ZenMux.

## Claude model aliases and model slots on ZenMux

Claude Code has named model slots. The following Bash settings map the Haiku, Sonnet and Opus slots to Claude 5.5 versions through ZenMux aliases. Set them before launching a fresh session.

```bash
export ANTHROPIC_DEFAULT_HAIKU_MODEL="claude-haiku-5-5"
export ANTHROPIC_DEFAULT_SONNET_MODEL="claude-sonnet-5-5"
export ANTHROPIC_DEFAULT_OPUS_MODEL="claude-opus-5-5"
```

These settings choose which version each slot opens. The developer still chooses the model for the session. Every ZenMux model page lists the aliases it supports, such as `claude-sonnet-5-5` on the [Claude Sonnet 5.5](https://zenmux.ai/anthropic/claude-sonnet-5.5) page.

### Effort control and 1M context with Claude aliases

Some Claude Code features depend on recognizing the model name. ZenMux maps the alias `claude-sonnet-4-6` to the catalog ID `anthropic/claude-sonnet-4.6`. Both identify the same model on the gateway. The alias matches the name Claude Code checks before it enables effort control and the 1M context window. If a session answers prompts but an expected control is missing, check the selected name against the [ZenMux model aliases](https://zenmux.ai/docs/guide/advanced/model-alias.html).

For a non-Claude model inside Claude Code, set its full ZenMux model ID manually. No alias exists that the tool recognizes for those models.

## Coding task cost on Claude Sonnet 5.5

ZenMux lists Claude Sonnet 5.5 at the same per-token rates Anthropic publishes, so routing through ZenMux adds no per-token markup on this model. The 5% top-up service fee is currently waived.

| Token type | ZenMux rate per million tokens (as of December 11, 2026) |
| --- | --- |
| Ordinary input | $2 |
| Output | $10 |
| Cache read | $0.10 |
| Cache write, 5-minute | $2.50 |
| Cache write, 1-hour | $4 |

A task's cost follows one formula. Multiply each token count, in millions, by its rate and add the results. Cost = ordinary input × input rate + cache reads × cache-read rate + cache writes × write rate + output × output rate.

Count each input token once. Tokens billed as cache reads are not also billed as ordinary input. In each ZenMux request log, the Input Tokens popover breaks input into base prompt, cache-read and cache-write tokens.

The model sets the per-token rates, so match the model to the task. Sonnet fits a scoped fix where a failing test already names the function, the input and the expected result. Haiku fits short, low-risk edits such as a changelog entry or a docstring. Opus is the one to try when a change spans several modules and a reviewer needs a more careful first draft. ZenMux lists Claude Haiku 5.5 at $0.10 per million input tokens and $0.50 per million output tokens for prompts under 100K tokens. From 100K prompt tokens, the Haiku rates are $0.50 and $2.50. Claude Opus 5.5 is listed at $4 per million input tokens and $20 per million output tokens. The slot settings above map each of the three to its 5.5 version.

## Terminal and CI setup checks for Claude Code

In a staging repository, give Claude Code a task with a known answer, such as fixing one failing test. The test result and the diff show whether the session could use the repository tools. If the terminal and VS Code behave differently, the ZenMux guide to [Claude Code in the terminal and VS Code](https://zenmux.ai/blog/claude-code-terminal-vscode) covers where each one reads its settings.

A CI runner has its own environment. To check the model connection without repository tools, install Claude Code on the runner and inject a dedicated Pay As You Go key as `ZENMUX_API_KEY`. Then run this Bash step:

```bash
export ANTHROPIC_BASE_URL="https://zenmux.ai/api/anthropic"
export ANTHROPIC_AUTH_TOKEN="${ZENMUX_API_KEY:?CI secret is missing}"
export ANTHROPIC_API_KEY=""
export CLAUDE_CODE_DISABLE_EXPERIMENTAL_BETAS="1"

claude -p --model claude-sonnet-5-5 --tools "" \
  'Reply with the single word OK.'
```

The `--tools ""` flag disables all built-in tools, so the step tests only the model call. This command sends a paid model request. If it succeeds but the repository task fails, inspect the runner's working directory, tool permissions and test dependencies.

To find the charge, filter the [ZenMux request logs](https://zenmux.ai/docs/guide/observability/logs.html) by the coding key, time window and model. An interactive fix can take several calls. Include the calls made before the successful revision when adding up the cost of the fix.

## Summary

Teams that want Claude Code and their other model calls on one Pay As You Go balance can run both on a ZenMux key. Setup is a few environment variables exported before launch and a `/status` check inside the session. Choose Haiku, Sonnet or Opus by the size and risk of the task. Claude Sonnet 5.5 on ZenMux is listed at the same per-token rates Anthropic publishes.

## FAQ

### What authenticates Claude Code requests on the ZenMux route?

A ZenMux API key does. The Pay As You Go key authenticates the requests and the selected ZenMux account pays for them, so no personal Claude subscription is involved.

### Why does the terminal work while CI reports a missing credential?

The runner starts a separate process. Inject its key into that job and set the endpoint and token in the step that actually launches `claude`.

### Which model name belongs in the Sonnet slot?

Use the ZenMux alias for the version you intend to run. For example, `claude-sonnet-5-5` selects Sonnet 5.5 and `claude-sonnet-4-6` selects Sonnet 4.6.

### Can Claude Code on ZenMux use the 1M context window?

Yes, with the Claude alias. ZenMux aliases such as `claude-sonnet-4-6` match the name Claude Code checks before it enables the 1M context window and effort control.

### Can Claude Code on ZenMux call non-Claude models?

Yes. Set the model's full ZenMux ID in Claude Code, because Claude Code has no built-in alias for non-Claude models.

### Which ZenMux key type suits production Claude Code work?

A Pay As You Go key suits production work. The Builder Plan subscription is limited to personal development and learning.

### How can I tell whether a coding task was billed to the right organization?

Check where the coding key was created. A key created after switching to the organization bills that organization. If two jobs share a key and overlap in time, timestamps alone may not tell them apart. Separate keys for interactive work and CI keep overlapping jobs apart.
