---
title: "Claude Code Pricing & Cost for Teams: Subscription vs. API, and How to Cap Spend"
slug: "claude-code-pricing-for-teams"
description: "See what Claude Code costs for teams: subscription plans vs. API billing, break-even math, and how to cap, monitor, and reduce spend."
category: Tutorials
---

## Key Takeaways

- Claude Code supports subscription access and token-metered access. The account and credentials used for a session determine which billing route applies.
- Pro, Max, Ultra, and Team seats include Claude Code within their plan limits. A subscription is not unlimited usage, and paid extra usage can increase the bill.
- Claude Team starts at two seats. Standard costs $25 per seat monthly or $20 per month with annual billing; Premium costs $125 monthly or $100 per month with annual billing.
- API costs depend on model choice, uncached input, cache writes, cache reads, output, and the number of calls a workflow makes. Seat price alone does not reveal the cheaper option.
- Max, Ultra, and Team include claimable monthly Claude API credits, but those credits do not cover Claude Code sessions or extra usage in the Claude apps.
- Anthropic provides organization and workspace spend controls, with per-user controls available for the Claude Code workspace. A shared API key is not required for team access.
- With ZenMux, you can access multiple model providers through one API and track Pay As You Go spending by model, API key, and provider.

## Claude Code Pricing for Teams at a Glance: The Two Cost Models

Claude Code has two main cost models: a subscription with an included usage allowance, or metered access billed by token consumption. The practical difference is a recurring access fee versus a bill driven by the work performed.

A subscription suits a developer who uses Claude Code regularly and values predictable base spend. Pro, Max, Ultra, and Team offer different allowances. Reaching an included limit can mean waiting for a reset or using paid extra usage where enabled; the monthly subscription price is not an unlimited token budget.

Metered access suits workloads whose usage varies by developer, project, or month. Light activity can cost less than a recurring seat. Long refactors, large contexts, and parallel agents can produce a much larger bill. Neither option is universally cheaper.

Authentication matters as much as plan selection. A session signed into a Claude subscription uses that plan's billing route. A session using Claude Console credentials or an API gateway follows the corresponding API billing route. Paying for a subscription does not automatically pay an unrelated API bill.

## Claude Code Subscription Plans and Per-Seat Pricing

The Claude subscription plans include Claude Code at the following published US web prices. Annual figures are monthly equivalents where shown; taxes and regional prices can differ. Prices and plan terms below were checked on December 1, 2026.

| Plan | Published price | Claude Code access | Included usage structure |
|---|---|---|---|
| Pro | $20 monthly, or $200 billed annually—about $17 per month | Included within plan limits | Session and weekly limits |
| Max | $100 per month | Included within plan limits | 5× Pro usage every five hours and every week |
| Ultra | $200 per month | Included within plan limits | 10× Pro weekly usage; no five-hour limit for verified accounts |
| Team Standard | $25 per seat monthly, or $20 per seat per month billed annually | Included within plan limits | More usage than Pro, subject to plan limits |
| Team Premium | $125 per seat monthly, or $100 per seat per month billed annually | Included within plan limits | 5× Standard-seat usage, subject to plan limits |

Team requires at least two members and supports up to 150 seats. Organizations can mix Standard and Premium seats rather than placing every developer on the same tier. Individual Max and Ultra plans are monthly subscriptions.

### Does a Claude subscription include Claude Code?

Yes. Pro, Max, Ultra, Team Standard, and Team Premium include Claude Code. The differences are capacity, account controls, and plan terms—not whether a separate Claude Code purchase is required.

Usage across Claude and Claude Code can draw on the same subscription allowance. A long coding session can therefore affect the capacity available for other Claude work. The relevant distinction is between included usage and paid extra usage, not simply between terminal and browser access.

### When is a Team seat worth more than individual Pro?

A Team seat adds centralized access and billing management, organization features such as SSO, and a higher per-session allowance. Premium seats provide more capacity than Standard seats. The price difference pays for those capabilities; it is not a separate Claude Code license fee.

Team limits are per member, not a transferable pool. One developer reaching a limit does not consume another developer's allowance. The details of [Claude Code usage limits](/blog/understanding-claude-code-limits) matter alongside seat price, especially when long coding sessions compete with other Claude activity.

Ultra's removal of the five-hour limit applies to verified accounts. Weekly and other applicable limits remain, so Ultra is not an unlimited plan.

Current usage-based Enterprise plans charge $20 per user per month, billed annually, for access, with all usage billed separately at API rates. Older seat-based Enterprise arrangements can retain different allowances until migration or renewal. A Team seat allowance cannot be assumed to apply to every Enterprise contract.

## Claude Code API and Credit-Based Pricing: Token Rates by Model Tier

API billing separates input from output and distinguishes uncached input from cached context. Input includes instructions, conversation history, file contents, and tool results sent to the model. Output includes the generated response and billable reasoning output under the model's pricing terms.

These three current examples use [Anthropic's direct API list rates](https://platform.claude.com/docs/en/about-claude/pricing), in USD per million tokens. Rates through ZenMux depend on the selected model and provider. These examples do not cover every Claude model.

| Model | Standard input per million tokens | Output per million tokens |
|---|---|---|
| Claude Haiku 5.5, prompts up to 100,000 tokens | $0.10 | $0.50 |
| Claude Haiku 5.5, prompts over 100,000 tokens | $0.50 | $2.50 |
| Claude Sonnet 5.5 | $2.00 | $10.00 |
| Claude Opus 5.5 | $4.00 | $20.00 |

A million tokens in a session is not necessarily a million newly processed input tokens. Claude Code can reuse eligible context through prompt caching, and the bill distinguishes cache writes from cache reads. On the current direct API price list, Sonnet 5.5 cache hits cost $0.10 per million tokens and Opus 5.5 cache hits cost $0.20; write rates differ from both cache hits and standard input.

That makes a simple “total tokens × input rate” estimate unreliable. A more complete estimate is:

API cost = uncached input cost + cache-write cost + cache-read cost + output cost + any applicable additional charges.

[Model choice](/blog/cheap-claude-api-services) also matters. A routine extraction or small edit does not necessarily need the same model as a difficult multi-file refactor. Savings depend on the quality and completion rate of the cheaper configuration, not just its token price.

## Subscription vs. API Break-Even Math

The break-even point is the metered spend at which a workload reaches the recurring subscription price. Below it, API billing may be less expensive. Above it, a subscription may provide better value—provided its included allowance can accommodate the work.

A seat and an API budget are not identical products. A subscription includes access to Claude's applications under plan limits. API billing pays for measured requests. Extra usage, caching, the chosen model, and any claimed credits change the comparison.

### A light-use example

Consider an illustrative month with 1 million uncached input tokens and 200,000 output tokens on Claude Sonnet 5.5, using the direct API rates above:

- Input: 1 × $2 = $2.
- Output: 0.2 × $10 = $2.
- Total: $4 for the month.

This assumed workload costs less than a recurring Pro or Team seat before considering any other product features. It is a token-cost calculation, not a measured average for Claude Code users.

### A heavier-use example

Now assume 1 million uncached input tokens and 1 million output tokens per active day, across 20 working days:

- Daily cost: $2 + $10 = $12.
- Monthly cost: 20 × $12 = $240.

The assumed API bill exceeds Ultra's $200 subscription price. That does not establish a guaranteed $40 saving: the workload must still fit Ultra's limits, and caching could reduce the API bill. Conversely, larger contexts, more output, or parallel sessions could increase it.

The useful comparison is the cost of completing the same workload through each available route. A hypothetical API-equivalent value for subscription activity is not an invoice or proof that every team will achieve the same saving.

### Mixed teams

A mixed team can place regular interactive users on suitable subscriptions while keeping occasional contributors or separate programmatic workloads on metered access. This avoids buying the highest-capacity seat for every developer or assuming that every task needs the same model.

For forecasts, separate coding sessions from automated application traffic. The two may use different credentials, rates, allowances, and credit eligibility even when both ultimately call Claude models.

## Seats vs. API Access: Team Controls and Visibility

Team cost control does not require every developer to share one API key. Anthropic supports multiple users, workspaces, and credentials, and its Claude Code Console sign-in creates a per-user key in the organization's Claude Code workspace.

The available controls depend on the access route:

- Claude Team or Enterprise access: organization analytics and spend reporting provide visibility into usage. Admin controls govern Team seats and paid additional usage, or current Enterprise's separately metered spend. These are different billing structures.
- Claude Console access: organization and workspace settings govern API spending and throughput. The dedicated Claude Code workspace supports per-user monthly spend limits.
- API gateway access: attribution depends on the gateway's API-key organization and reporting features, alongside any controls in the application and underlying service.

Spend limits and rate limits solve different problems. A spend limit bounds billed usage within its enforcement scope. A rate limit controls throughput—such as requests or tokens per minute—and is not a substitute for a monthly budget.

Subscription allowances, usage credits, and API credits are also distinct. They should not be combined into a single “seat ceiling” when estimating a team's total bill.

## How to Cap, Budget, and Monitor Claude Code Spend

### Organization, workspace, and user limits

Anthropic's Claude Code cost controls distinguish subscription administration from Console API administration. Team organizations can control paid additional usage, while current usage-based Enterprise organizations manage separately metered spend. Console organizations manage API spend through organization and workspace limits, including the dedicated Claude Code workspace.

A limit's scope matters. A project workspace limit does not replace the organization's overall limit, and Anthropic documents exceptions to what some default-workspace limits count or stop. Separate project budgets are more useful than assuming that a single shared key provides individual accountability.

The billable route matters too. A session using gateway credentials follows the gateway account's billing rather than the user's Claude subscription. Changing the active credentials can therefore change both the invoice and the controls that apply.

### Monitoring and attribution

A useful budget view separates model, user or project, and the type of tokens billed. A rising input bill may come from repeatedly loaded context; a rising output bill may come from longer reasoning and generation. Parallel agents add independent calls and contexts rather than creating free extra capacity.

At ZenMux, we provide one account and one API for multiple model providers. Our [Claude Code integration](/docs/best-practices/claude-code) connects the CLI to our Anthropic-compatible endpoint using ZenMux credentials, one of several [third-party API provider setups](/blog/claude-code-api-providers) for Claude Code. This is a separate access route, not an extension of a Claude subscription's allowance.

We offer [subscription](/docs/guide/subscription.html) and [Pay As You Go](/docs/guide/pay-as-you-go.html) key types, separate from Claude subscriptions. Our documentation reserves subscription keys for personal development and recommends Pay As You Go keys for production and commercial projects.

Our [cost analytics](/docs/guide/observability/cost.html) attributes Pay As You Go spending by model, API key, and provider. Different project keys make the cost lines easier to distinguish. This view covers Pay As You Go usage, not ZenMux subscription usage.

Cost visibility is not itself a universal per-key hard quota. Reporting, budget enforcement, and application stop conditions remain separate controls.

### Reducing repeated-context and model costs

[Prompt caching](/docs/guide/advanced/prompt-cache.html) reduces the cost of eligible repeated input. Stable instructions and reusable context can benefit from cache hits, while unnecessary changes to the cached prefix can increase write or uncached-input charges.

Smaller or less expensive models can handle suitable bounded tasks, while more demanding work can use a stronger model. The decision belongs to the workflow: a gateway's model access does not by itself prove that every request is automatically classified or routed to the cheapest capable model.

Shorter, relevant context and fewer unnecessary calls also reduce billed work. These measures complement a budget cap; they do not replace one.

### Enterprise rewards on eligible spend

For qualifying teams, our [Enterprise program](/enterprise) offers participating-model rebates and monthly spend rewards as ZenMux Credits. Benefits begin after application approval and Enterprise activation, and eligibility depends on the applicable model, provider, organization, and configuration.

Rewards apply to qualifying Pay As You Go usage—not all spending through your ZenMux account. Subscription usage, BYOK, free usage, and usage paid with free or reward credits are among the exclusions. Credits earned through rewards are different from a cash discount or an unlimited coding allowance.

## Choosing a Claude Code Cost Model by Usage Profile

Team size affects administration, but it does not determine the cheapest billing route on its own. A two-person team with long daily coding sessions can have a different cost profile from a much larger team with occasional usage.

| Usage profile | Cost model to compare | Important boundary |
|---|---|---|
| Occasional coding or small, irregular workloads | Metered access against an individual or Team subscription | API spend can remain below a recurring fee; model and token mix decide the result |
| Frequent interactive coding | A suitable subscription against measured API spend | Included usage still has limits; paid extra usage can increase total spend |
| Mixed roles and variable intensity | A mix of seat types and separately budgeted metered workloads | Match access and permissions to the person or workload, rather than sharing credentials indiscriminately |
| Programmatic agents, integrations, and production workloads | API access with explicit project budgets | API credentials and billing are separate from interactive subscription access |
| Larger organizations with governance requirements | Team or Enterprise terms plus the actual usage route | Seat fees, usage charges, administrative features, and contract terms need separate cost lines |

A reliable cost model separates the recurring fee, included allowance, paid extra usage, direct API consumption, and any eligible credits or rewards. Once those lines are distinct, the team can compare completed work against actual cost without mistaking a seat price for unlimited capacity.

## Frequently Asked Questions

### How much does Claude Code cost to use?

Claude Code is included in Pro, Max, Ultra, and Team plans within their usage limits, or it can be billed per token through the API. US web prices are $20 per month for Pro (about $17 per month billed annually), $100 for Max, $200 for Ultra, and $20–$25 per Standard or $100–$125 per Premium Team seat per month, depending on billing term.

API cost depends on the model and token use. At Anthropic's direct list rates, Sonnet 5.5 costs $2 per million input tokens and $10 per million output tokens. Plan prices were checked on December 1, 2026; taxes and regional prices can differ.

### Is Claude Code API billing more expensive than a subscription?

It depends on usage. Light or occasional activity can cost less through metered access. Frequent, token-intensive coding can make a subscription more economical if the work fits its allowance. Model choice, input/output mix, caching, extra usage, and any eligible credits all affect the result. There is no universal per-token price for a subscription seat.

### Do I need an API key to use Claude Code, and is it free?

A developer can sign into Claude Code through an eligible paid Claude subscription without manually supplying an API key. Metered Console or gateway access uses the corresponding credentials and billing. A subscription is a paid plan, not a free API service.

A subscription seat is not an API key. Programmatic API access requires the corresponding Console organization and credentials.

### Can Claude API credits pay for Claude Code sessions?

No. monthly Claude API credits included with Max, Ultra, and Team plans cover eligible Claude Platform products, but not Claude Code sessions, extra usage in the Claude apps, or third-party platforms. Max includes $100 per month and Ultra $200. Team credits are $20 per Standard seat and $100 per Premium seat, with a $500 monthly pool cap.

Credits are claimed after linking a Console organization, expire each billing cycle without rollover, and are not available on Free, Pro, or Enterprise plans.

### Why can Claude Code API bills rise so quickly?

Long sessions can repeatedly send instructions, conversation history, files, and tool results. Generated responses and reasoning add output charges, and parallel agents make additional requests. Caching can reduce eligible repeated-input costs, but it does not eliminate output charges or make extra agents free. Usage visibility and correctly scoped spend limits remain important.
