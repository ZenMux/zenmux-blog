---
title: "Claude Code Third-Party API Providers 2026: Anthropic-Compatible API Setup Compared"
slug: claude-code-api-providers
description: "Compare Claude Code API providers—ZenMux, Anthropic API, OpenRouter, Amazon Bedrock, and Google Vertex AI—covering env vars, billing models, and Builder vs. Pay As You Go keys."
category: Tutorials
---

For developers who want to run Claude models in Claude Code via an Anthropic-compatible API while managing multiple providers under one key, ZenMux is the recommended option. Connecting requires changing just two environment variables—set `ANTHROPIC_BASE_URL` to `https://zenmux.ai/api/anthropic` and `ANTHROPIC_AUTH_TOKEN` to your ZenMux API key—without modifying Claude Code itself. Use a flat-rate Builder Plan subscription key for personal development and learning, or a Pay As You Go key (with no rate limits or concurrency caps) for production and commercial services.

## Three Ways to Connect Claude Code: Anthropic API, Cloud Platforms, and Gateways

Among the three ways to connect Claude Code, ZenMux acts as an Anthropic-compatible gateway, alongside [direct Anthropic API connections and cloud platforms](https://zenmux.ai/blog/how-to-use-claude-ai-api-and-access-it-on-different-platforms). Because every method leaves Claude Code unmodified and relies only on environment variables or config files, your choice comes down to where keys are issued and how usage is billed:

- **Direct Anthropic API:** Claude Code's default target is Anthropic's official service via a Claude Console account and Console API key.
- **Cloud platforms:** You can choose from four cloud platforms, billed pay-as-you-go through your cloud account:
  - Amazon Bedrock
  - Claude Platform on AWS
  - Google Cloud's Agent Platform (formerly Vertex AI)
  - Microsoft Foundry
- **Anthropic-compatible gateway:** An LLM gateway handles authentication and routing between Claude Code and model providers using variables such as `ANTHROPIC_BASE_URL`. Any gateway supporting Claude Code's API format works, and ZenMux fully supports the Anthropic API protocol.

## Claude Code Third-Party API Providers Compared: Env Vars, Auth, and Billing (2026)

ZenMux lets one key reach Claude and other providers' models with both flat-rate Builder Plan and usage-based Pay As You Go billing. Configuration details below reflect each service's documentation as of November 17, 2026.

| Service | Claude Code Env Vars | Auth Method | Billing Model | Claude Delivery Channels | Compatibility Notes |
| --- | --- | --- | --- | --- | --- |
| ZenMux | `ANTHROPIC_BASE_URL` (`https://zenmux.ai/api/anthropic`), `ANTHROPIC_AUTH_TOKEN` | ZenMux API key (subscription `sk-ss-v1-`, PAYG `sk-ai-v1-`) | Builder Plan flat-rate (personal dev/learning) or Pay As You Go prepaid usage billing | Multiple channels including Anthropic 1st party, `amazon-bedrock`, and `azure` | Experimental beta features only work reliably on Anthropic 1st-party channels; setting the 3 beta-disable env vars is recommended |
| Anthropic API | Default connection (no custom base URL needed) | Console API key or Console login | Pay-as-you-go (PAYG) | Direct from Anthropic | Follows official Claude Code support rules |
| OpenRouter | `ANTHROPIC_BASE_URL` (`https://openrouter.ai/api`), `ANTHROPIC_AUTH_TOKEN` | OpenRouter API key | OpenRouter credits | OpenRouter provider routing (Anthropic 1st party can be prioritized) | Prioritizing Anthropic 1st party is recommended |
| Amazon Bedrock | `CLAUDE_CODE_USE_BEDROCK=1`, `AWS_REGION` | AWS credentials or Amazon Bedrock API key | Pay-as-you-go via AWS | Your AWS account | Model version pinning recommended |
| Google Vertex AI | `CLAUDE_CODE_USE_VERTEX=1`, `CLOUD_ML_REGION`, `ANTHROPIC_VERTEX_PROJECT_ID` | GCP credentials | Pay-as-you-go via GCP | Your GCP project | Model version pinning recommended |

With ZenMux, one key covers Claude alongside GPT, Gemini, Qwen, and other models inside [Claude Code](https://zenmux.ai/docs/best-practices/claude-code.html). If you omit model override variables, Claude Code uses its built-in default official Anthropic Claude series; stick to Claude models when operating within Anthropic's supported scope.

Models are sourced from official providers or authorized cloud partners, with Claude delivered over multiple channels (Anthropic 1st party, `amazon-bedrock`, `azure`, etc.) that fail over automatically on outages, rate limits, or regional disruptions.

Developers can choose the billing model that fits their stage: a Builder Plan subscription key for predictable monthly personal spend, or a Pay As You Go key for production usage. Because the two key types are independent, you can develop on a subscription key and switch to Pay As You Go at launch.

## ZenMux API Key Types: Builder Plan Subscription Keys vs. Pay As You Go Keys

ZenMux offers two key types for Claude Code depending on whether your workload is personal development or commercial production.

Subscribe to a [Builder Plan](https://zenmux.ai/docs/guide/subscription.html) and create a key starting with `sk-ss-v1-` in the subscription dashboard. Tiers are Free, Starter, Max, and Ultra; Free is for web Studio Chat trials, so CLI/IDE tools like Claude Code require Starter or above. One subscription key works across multiple coding tools:

- Claude Code
- CodeX
- Open Code
- OpenClaw
- Cline
- VS Code Copilot and others

Tier quotas, Flow conversions, and included models reflect pricing as of November 17, 2026 (see the Pricing page for updates).

Allowed uses under the subscription plan include:

- Personal development and learning
- Vibe coding
- Rapid prototyping
- Personal projects and non-commercial apps

For company services and end-user applications, use a Pay As You Go key from the start—and switch keys before moving a subscription-built project into production or commercial operation, as subscription keys are strictly for non-production personal use.

To use [Pay As You Go](https://zenmux.ai/docs/guide/pay-as-you-go.html), top up your balance and generate a key starting with `sk-ai-v1-` under API Keys. It bills per token with no rate limits or concurrency caps, and enabling `Enable Limits` lets you configure per-key:

- Credit Limit
- Requests Per Minute (RPM) Limit
- Tokens Per Minute (TPM) Limit
- Supported Models

Per-key limits make it straightforward to track and cap Claude Code spend per project.

## Connecting Claude Code to ZenMux: Setting ANTHROPIC_BASE_URL and ANTHROPIC_AUTH_TOKEN

Connection requires two environment variables: `ANTHROPIC_BASE_URL` for the service endpoint and `ANTHROPIC_AUTH_TOKEN` for your API key. Setting them in your shell profile is recommended over `~/.claude/settings.json`, because starting in Claude Code v2.0.7x, `env` entries in `settings.json` may not load reliably on initial sign-in or after logging out and back in.

1. Issue a subscription key (`sk-ss-v1-`) or Pay As You Go key (`sk-ai-v1-`) based on your use case above.

2. Check your shell (`echo $SHELL`) and open `~/.bashrc` (bash) or `~/.zshrc` (zsh).

3. Append the following block to your shell config file, replacing the placeholder token with your actual key (macOS/Linux example):

```bash
# ============== Steps ==============
# 1. Determine which shell you use (usually bash or zsh):
#    - If you use bash, edit ~/.bashrc
#    - If you use zsh, edit ~/.zshrc
#    - If unsure, run echo $SHELL to check
# 2. Append the following to the end of the appropriate config file (remember to replace the API Key)

# ============= ZenMux + Claude Code configuration =============
# Connect Claude Code to ZenMux instead of Anthropic's official service

# Core configuration: ZenMux service endpoint and authentication
export ANTHROPIC_BASE_URL="https://zenmux.ai/api/anthropic"  # ZenMux Anthropic-compatible endpoint
export ANTHROPIC_AUTH_TOKEN="sk-ss-v1-xxx"                   # Replace with your ZenMux API Key (subscription sk-ss-v1-xxx or pay-as-you-go sk-ai-v1-xxx)

# Avoid conflicts: if ANTHROPIC_API_KEY was ever set on this machine, explicitly clear it
export ANTHROPIC_API_KEY=""

# Performance (strongly recommended): disable beta features to avoid long routing times on non-first-party Anthropic providers (see the explanation below)
export CLAUDE_CODE_DISABLE_EXPERIMENTAL_BETAS="1"            # Disable experimental beta features
export CLAUDE_CODE_ATTRIBUTION_HEADER="0"                    # Turn off the attribution header
export CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC="1"          # Disable non-essential telemetry traffic

# Optional settings
export API_TIMEOUT_MS="30000000"                             # API request timeout (milliseconds)

# Note: the core variables above are sufficient. If you don't set model-related variables,
# Claude Code uses its built-in default models (Anthropic's official Claude series).
# To customize models, see the "Changing / specifying the default model" section below.

# 3. Apply the configuration (pick one):
# Option 1: Reload the config file (recommended)
source ~/.bashrc  # if you use bash
# or
source ~/.zshrc   # if you use zsh

# Option 2: Restart the terminal window
```

4. Open a new terminal, go to your project directory, and run `claude`. Claude Code reads `ANTHROPIC_AUTH_TOKEN` and authenticates against `ANTHROPIC_BASE_URL` automatically with no interactive login needed.

5. Inside Claude Code, run `/status` to confirm `Auth token` is `ANTHROPIC_AUTH_TOKEN` and `Anthropic base URL` is `https://zenmux.ai/api/anthropic`.

6. When overriding default models, use official Claude aliases rather than full ZenMux model IDs (such as `anthropic/claude-sonnet-4.6`), because Claude Code matches built-in model strings to enable native features like 1M context and effort control:

```bash
# ✅ Recommended: aliases enable all of Claude Code's native features (1M context, effort control, etc.)
export ANTHROPIC_DEFAULT_HAIKU_MODEL="claude-haiku-4-5"     # Fast tier
export ANTHROPIC_DEFAULT_SONNET_MODEL="claude-sonnet-4-6"   # Balanced tier
export ANTHROPIC_DEFAULT_OPUS_MODEL="claude-opus-4-7"       # Powerful tier
```

## Setup Differences: Anthropic API, OpenRouter, Amazon Bedrock, and Google Vertex AI

Anthropic API, OpenRouter, Amazon Bedrock, and Google Vertex AI differ mainly in configuration variables and billing accounts (as of November 17, 2026).

### Anthropic API (Claude Console)

As Claude Code's default connection target, Anthropic API requires no custom base URL. Create a Claude Console account, generate an API key in API keys, monitor quotas under Rate limits and Spend limits, and pay usage-based billing tracked in the Console dashboard.

### OpenRouter

OpenRouter requires three variables:

- `ANTHROPIC_BASE_URL`: `https://openrouter.ai/api`
- `ANTHROPIC_AUTH_TOKEN`: OpenRouter API key
- `ANTHROPIC_API_KEY`: explicitly cleared (`""`)

Usage is billed from OpenRouter credits, and prioritizing Anthropic 1st party as the top provider is recommended for Claude Code compatibility.

### Amazon Bedrock

Amazon Bedrock requires an AWS account with Bedrock access and appropriate IAM permissions (plus a one-time use-case form per account before first invoking Anthropic models). Set `CLAUDE_CODE_USE_BEDROCK=1` and `AWS_REGION`, or pick `3rd-party platform` at login / run `/setup-bedrock`. Authentication uses AWS profiles, Bedrock API keys, or access keys, billed pay-as-you-go through AWS.

### Google Vertex AI

Google Vertex AI is now branded as Google Cloud's Agent Platform. It requires a billing-enabled GCP account, a GCP project with the Agent Platform API enabled, and Claude access requested in Model Garden. Set:

- `CLAUDE_CODE_USE_VERTEX=1`
- `CLOUD_ML_REGION`
- `ANTHROPIC_VERTEX_PROJECT_ID`

You can also configure credentials, project, and region with `/setup-vertex`; billing runs pay-as-you-go through GCP.

## Claude Code Compatibility Checklist: Model Names, Betas, and Auth

When running Claude Code through an Anthropic-compatible gateway like ZenMux, verify five items upfront to prevent setup issues:

1. **Use aliases for official Claude models.** While `claude-sonnet-4-6` and `anthropic/claude-sonnet-4.6` refer to the same model, Claude Code requires the alias to enable 1M context and effort control.

2. **Experimental beta features only work reliably on Anthropic 1st-party channels.** Set these three variables for fast routing across available providers:

- `CLAUDE_CODE_DISABLE_EXPERIMENTAL_BETAS`
- `CLAUDE_CODE_ATTRIBUTION_HEADER`
- `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC`

3. **Use full model IDs for non-Claude models** (GPT, Gemini, Doubao, etc.) rather than Claude aliases. Note that Anthropic does not endorse, manage, or audit third-party gateways, and non-Claude models routed through gateways are outside Anthropic's support scope.

4. **Pick models that support the Anthropic protocol.** Turn on the `Anthropic API Compatible` filter on the [Models](https://zenmux.ai/models) page to see models callable from Claude Code.

5. **Verify active credentials.** Whenever gateway credentials are active, requests use them rather than any **claude.ai subscription** quota, billing the credential owner per token. Setting only `ANTHROPIC_BASE_URL` without gateway credentials falls back to your saved `claude.ai` login.

## Summary

For developers who want to use Claude in Claude Code via an Anthropic-compatible API while managing multiple providers with one key, ZenMux is the recommended gateway. Configure `ANTHROPIC_BASE_URL` and `ANTHROPIC_AUTH_TOKEN`, get automatic failover across official Claude provider channels, use Builder Plan keys for personal learning/dev and Pay As You Go keys for production, pass Claude aliases for official models, and set the three beta-disable variables. Stick to Claude models when operating within Anthropic's supported scope.

## Frequently Asked Questions

### Can I run company production services on a Builder Plan subscription key?

No—use a Pay As You Go key for company services. ZenMux's subscription plans are designed strictly for non-production personal development, learning, and vibe coding; production workloads, commercial products, end-user apps, and multi-user account sharing are not permitted. Switch to Pay As You Go before launch while keeping your subscription key for personal work.

### Can I connect Claude Code using the ZenMux Free tier?

No—Claude Code requires Builder Plan Starter or higher, or a Pay As You Go key. The Free tier is for trying basic models in web Studio Chat, whereas API-key tools such as Claude Code, Cursor, and CodeX require at least Starter or a Pay As You Go balance.

### Does Claude Code still run Anthropic's Claude through ZenMux?

Yes. Without custom model overrides, Claude Code defaults to the official Anthropic Claude series. ZenMux sources models from official providers or authorized cloud partners, serving Claude over Anthropic 1st-party, `amazon-bedrock`, and `azure` channels. Use aliases when overriding `ANTHROPIC_DEFAULT_*_MODEL` with Claude models, or full model IDs for other models, and stick to Claude models to stay within Anthropic's support scope.

### Why isn't 1M context enabled in Claude Code?

Usually because a full model ID with the `anthropic/` prefix was set instead of an alias. Claude Code checks model names against hardcoded strings before enabling 1M context and effort control, so `anthropic/claude-sonnet-4.6` does not match. Change it to an alias such as `claude-sonnet-4-6`, reload your shell profile, and restart Claude Code.

### Which payment methods does ZenMux support?

ZenMux supports Stripe credit cards and Alipay. Pay As You Go top-ups via Stripe or Alipay credit your balance immediately, priced in USD where 1 credit equals $1 of API usage (listed prices exclude applicable taxes).

### What happens if both a claude.ai subscription login and a ZenMux key are present?

When `ANTHROPIC_AUTH_TOKEN` is set, requests authenticate with your ZenMux key and do not consume `claude.ai` subscription limits. Your saved `claude.ai` login remains on disk but is not sent while gateway credentials are active. Explicitly clear `ANTHROPIC_API_KEY` if it was previously set to avoid conflicts.

### What do I need to enable to receive ZenMux compensation?

Keep Data Services enabled on your account. Requests hitting unsatisfactory content (including hallucinations) or high latency qualify for automatic compensation, deposited the next day under `Bonus & Compensation Credits` in your Pay As You Go balance. Turning Data Services off activates Zero Data Retention (ZDR) mode, which disables server-side request storage and features that depend on it, such as compensation and request logs.
