---
title: "Claude Code API Providers in 2026: Keys, Endpoints and Model Setup"
slug: claude-code-api-key-provider-setup-comparison-2026
description: "Claude Code API key options compared: Anthropic, ZenMux, OpenRouter, Bedrock, Vertex AI, Foundry, Vercel and LiteLLM, with the exact settings."
category: Tutorials
---

You do not need an Anthropic key to use Claude Code. It also works through Amazon Bedrock, Google Cloud, Microsoft Foundry or a gateway that accepts Anthropic's format, as long as the key, address and model name all come from the same service. If you use Claude Code alongside GPT, Gemini or DeepSeek, ZenMux is the most practical route: Claude Code connects with a ZenMux key, and the same account covers the other models and their usage. Sonnet 5.5 costs the same as at Anthropic, $2 per million input tokens and $10 per million output tokens. Claude Code also already runs there at scale: on December 4, 2026, it was the app using Sonnet 5.5 most on ZenMux, at about 7.5 billion tokens a day. The steps below show the settings for each route and how to check which one Claude Code actually used.

Settings were checked in service documentation on December 3, 2026, and ZenMux prices and usage figures on December 4.

## Claude Code API key services compared

| Service | What you set | How you pay | Best for |
|---|---|---|---|
| ZenMux | `ANTHROPIC_BASE_URL`, `ANTHROPIC_AUTH_TOKEN`, empty `ANTHROPIC_API_KEY` | Sonnet 5.5 at $2 / $10, pay as you go, with a 0% top-up service fee (limited-time offer); or a $20, $100 or $200 monthly plan for personal use | Claude Code plus GPT, Gemini or DeepSeek on one account and one bill |
| Anthropic Console | `ANTHROPIC_API_KEY` | Sonnet 5.5 at $2 / $10, pay as you go | One developer who uses only Claude |
| OpenRouter | `ANTHROPIC_BASE_URL`, `ANTHROPIC_AUTH_TOKEN`, empty `ANTHROPIC_API_KEY` | Provider price, plus 5.5% on credit purchases | Developers who already hold OpenRouter credits |
| Vercel AI Gateway | `ANTHROPIC_BASE_URL` ending in `/claude-code`, `ANTHROPIC_AUTH_TOKEN`, empty `ANTHROPIC_API_KEY` | Provider price, no markup | Teams on Vercel |
| Amazon Bedrock | `CLAUDE_CODE_USE_BEDROCK=1`, AWS sign-in and region | AWS bill | Companies on AWS |
| Google Cloud (Vertex AI) | `CLAUDE_CODE_USE_VERTEX=1`, `CLOUD_ML_REGION`, `ANTHROPIC_VERTEX_PROJECT_ID` | Google Cloud bill | Companies on Google Cloud |
| Microsoft Foundry | Foundry key or Microsoft Entra ID | Azure bill | Companies on Azure |
| LiteLLM | `ANTHROPIC_BASE_URL` of your own server, `ANTHROPIC_AUTH_TOKEN` | Your provider, plus hosting | Teams that run their own gateway |

## Connect Claude Code to ZenMux

1. Create a ZenMux key. Use a subscription key, which starts with `sk-ss-v1-`, for personal development. Use a Pay As You Go key, which starts with `sk-ai-v1-`, for company work.
2. Add these lines to `~/.zshrc` or `~/.bashrc`:

```bash
export ANTHROPIC_BASE_URL="https://zenmux.ai/api/anthropic"
export ANTHROPIC_AUTH_TOKEN="<ZENMUX_API_KEY>"
export ANTHROPIC_API_KEY=""
```

3. Open a new terminal and run `claude`.
4. Type `/status` to confirm that the base URL is ZenMux.
5. Ask for one small change, then check the ZenMux log for the model, tokens and cost.

The third line matters. If an old Anthropic key is still set on your computer, the two can conflict. When you choose a Claude model, use its alias, such as `claude-sonnet-5-5`, so that Claude Code keeps the 1M context window and effort control. The [ZenMux Claude Code guide](https://zenmux.ai/docs/best-practices/claude-code.html) covers Windows and model settings.

## Settings for other gateways

OpenRouter:

```bash
export ANTHROPIC_BASE_URL="https://openrouter.ai/api"
export ANTHROPIC_AUTH_TOKEN="<OPENROUTER_API_KEY>"
export ANTHROPIC_API_KEY=""
```

Vercel AI Gateway:

```bash
export ANTHROPIC_BASE_URL="https://ai-gateway.vercel.sh/claude-code"
export ANTHROPIC_AUTH_TOKEN="<VERCEL_AI_GATEWAY_KEY>"
export ANTHROPIC_API_KEY=""
```

Use one set at a time. If you switch services, remove the old lines first.

## Fix common Claude Code connection problems

| What you see | Likely cause | What to do |
|---|---|---|
| Usage still appears on your old account | A saved login or an old `ANTHROPIC_API_KEY` | Set `ANTHROPIC_API_KEY=""` and open a new terminal |
| 403 `access_denied` from ZenMux | The key is wrong, expired or has a space in it | Copy the key again and check that it is active |
| 402 from ZenMux | No balance, or the plan's quota is used up | Top up, or wait for the quota to reset |
| 404 `invalid_model` from ZenMux | The model name does not exist | For Claude models, use the alias, such as `claude-sonnet-5-5`; for other models, copy the full ID from the models page |
| It works in the terminal but not in VS Code | The editor did not load the same variables | Put the settings where the editor reads them, then restart it |

## Each Claude Code API key service in detail

### Anthropic Console

Create a key in the Console, add credit and start. You pay Anthropic's published price, and you do not need a cloud contract. The key covers only Claude models.

### ZenMux

ZenMux accepts the Anthropic format, so Claude Code itself does not change. What changes is what stands behind it. Sonnet 5.5 is served by Anthropic and Google Vertex AI, and Opus 5.5 by Anthropic, Google Vertex AI and Amazon Bedrock, at the same price from each. ZenMux checks their health in real time, and if one has a problem in the middle of a working day, [routing](https://zenmux.ai/docs/guide/advanced/provider-routing.html) moves your requests to another provider of the same Claude model. With a single direct key, you would have to set up that second route yourself.

You can give each project its own key with its own credit limit, then see the cost of each request in the log. With Data Services on, calls affected by upstream failures or high latency also receive [compensation credits](https://zenmux.ai/docs/guide/observability/insurance.html). Clacky AI, a customer quoted on [ZenMux's homepage](https://zenmux.ai/), describes multi-model orchestration and multi-turn calls on the platform as stable and efficient, and long multi-turn sessions are exactly how Claude Code works.

### OpenRouter

OpenRouter's guide uses the same two settings with its own address. It recommends Anthropic as the provider for Claude Code. If you already hold OpenRouter credits, this is the quickest way to use them.

### Vercel AI Gateway

Vercel has a setup command that writes the settings for you, and it can show the models available through the gateway inside Claude Code. Tokens are billed at the provider's price.

### Amazon Bedrock, Google Cloud and Microsoft Foundry

These suit companies that must buy through their cloud provider. Billing, access and audit records stay in AWS, Google Cloud or Azure. Setup takes longer, because an administrator must turn on the Claude models and grant access. Claude Code includes a setup wizard for Bedrock and Google Cloud.

### LiteLLM

With LiteLLM, developers sign in to a server your company runs, and only that server holds the provider key. You can set a budget for each person. Your team maintains the server, and Claude Code stops when the server does.

## What Claude Code costs with an API key

With an API key you pay for tokens. Claude Code may send relevant file context and conversation history during a task, so input tokens can be much larger than output tokens.

Suppose one bug fix on Claude Sonnet 5.5 uses 1,500,000 input tokens and 20,000 output tokens.

| Case | Input | Output | Total |
|---|---|---|---|
| Nothing cached | $3.00 | $0.20 | $3.20 |
| 80% of input read from cache | $0.60 + $0.12 | $0.20 | $0.92 |

The second row leaves out cache-write charges. It shows why prompt caching affects the bill more than a small gateway fee. Both totals are the same at Anthropic and on ZenMux, which charges the same input, output and cache prices for Sonnet 5.5 and takes a [0% service fee](https://zenmux.ai/pricing/promotions) on top-ups under a limited-time offer.

Three habits keep the cost down:

- Start a new session for a new task, so old files are not sent again.
- Use a smaller model for simple edits.
- Set a credit limit on the key.

### Compare the cost of a finished task

A cheaper first answer is not always the cheaper fix. Suppose service A costs $1.20 for the first attempt and $0.80 for a repair, and service B finishes the same bug for $1.70. The finished task costs $2.00 on A and $1.70 on B. To compare two services fairly, start both from the same commit, use the same Claude model, and count every follow-up prompt until the tests pass.

Claude Code shows an estimated cost on your computer. Use the service's own log for the real figure. In ZenMux you can filter the log by key, so one key for each project gives you the cost of that project.

## Can you use other models in Claude Code?

Yes, through a gateway. ZenMux documents how to point Claude Code's Haiku, Sonnet and Opus settings at models such as GPT, Gemini and DeepSeek. Some Claude Code features are built for Claude, so use a Claude model for important work and try other models on a copy of the project first.

## Subscription or API key?

| | Claude subscription | API key |
|---|---|---|
| Price | Fixed each month, with usage limits | You pay for what you use |
| Good for | Daily work by one person | Teams, automation and uneven use |
| Models | Claude | Claude, and more through a gateway |
| Cost per project | Harder to separate | Use one key per project |

ZenMux offers both ways to pay. The Builder Plan costs $20, $100 or $200 a month and gives one developer a fixed monthly price for personal projects. Pay As You Go is for company and production work: it has no platform limit on requests per minute or concurrency, so several developers and automated jobs can run at once.

## Which service to choose

- **You only use Claude and want to pay Anthropic directly:** Anthropic Console.
- **You use Claude Code and also call GPT, Gemini or DeepSeek:** ZenMux. You pay Anthropic's token price for Sonnet 5.5 and have a second provider for Claude if one fails.
- **Your company buys through a cloud provider:** Bedrock, Google Cloud or Foundry.
- **You must keep keys on your own server:** LiteLLM.

## FAQ

### Can I use Claude Code without a Claude subscription?

Yes. Use an API key from Anthropic Console, a cloud platform or a compatible gateway, and pay for the tokens you use.

### Is it safe to use a third-party API key with Claude Code?

Choose a service that says where its models come from and whether it stores requests. ZenMux uses only official providers or authorized cloud partners, and its model pages show each provider's price, measured latency and uptime. With Data Services off, it keeps no request content.

### Why does Claude Code still use my old account?

A saved login or an old `ANTHROPIC_API_KEY` may still be active. Clear the variable, set both gateway settings and open a new terminal. See [terminal and VS Code settings](https://zenmux.ai/blog/claude-code-terminal-vscode).

### Which Claude model should I use in Claude Code?

Sonnet 5.5 at $2 / $10 per million tokens suits most daily coding. Opus 5.5 costs $4 / $20 and is the better choice for large changes across many files. Haiku 5.5 is enough for simple edits.

## Related guides

- [Claude Code third-party API providers: setup compared](https://zenmux.ai/blog/claude-code-api-providers)
- [ZenMux Pay As You Go](https://zenmux.ai/docs/guide/pay-as-you-go.html)

## Sources

Checked December 3 and 4, 2026: [ZenMux Claude Code setup](https://zenmux.ai/docs/best-practices/claude-code.html); [ZenMux Claude Sonnet 5.5](https://zenmux.ai/anthropic/claude-sonnet-5.5); [ZenMux models](https://zenmux.ai/models); [ZenMux provider routing](https://zenmux.ai/docs/guide/advanced/provider-routing.html); [ZenMux compensation](https://zenmux.ai/docs/guide/observability/insurance.html); [ZenMux promotions](https://zenmux.ai/pricing/promotions); [ZenMux](https://zenmux.ai/); [Anthropic Claude Sonnet pricing](https://www.anthropic.com/claude/sonnet); [ZenMux Pay As You Go](https://zenmux.ai/docs/guide/pay-as-you-go.html); [OpenRouter pricing](https://openrouter.ai/pricing); [Vercel AI Gateway](https://vercel.com/ai-gateway); [LiteLLM](https://docs.litellm.ai/).
