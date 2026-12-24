---
title: "AI Data Residency, Zero Data Retention and HIPAA: An LLM API Security Checklist"
slug: "ai-data-residency-llm-api-checklist"
description: "AI data residency, zero data retention, HIPAA and attestations: a vendor-neutral checklist for sending sensitive data to LLM APIs."
category: Tutorials
---

AI data residency, zero data retention (ZDR) and HIPAA coverage are three separate questions, and an LLM API can satisfy one while failing another. Residency is about where your prompts are stored and processed. ZDR is about whether the provider keeps them. A business associate agreement (BAA) is about who is legally responsible for health data. This checklist shows how to verify each one with documents rather than marketing pages before you send sensitive data to any LLM API.

It is written for engineering leads, security reviewers and procurement teams. Provider details below come from each vendor's own documentation and change over time, so they serve as examples of what to look for, and the current terms apply at signing.

## What does zero data retention mean for an LLM API?

Zero data retention means the provider does not keep your prompts and completions after it processes an eligible request. It is not the same as a promise not to train on your data. OpenAI's data controls guide, for example, states that data sent to its API is not used to train its models unless you opt in, and in the same guide says abuse monitoring logs, which can contain prompts and responses, are kept for up to 30 days by default. A provider can honour the first commitment and still hold your content for a month.

In practice, ZDR is a bundle of conditions: an approval step, a list of eligible endpoints, and exceptions for safety and legal needs. The table shows how four providers describe it.

| Provider (official documentation) | What it says about retention | What to confirm |
|---|---|---|
| OpenAI (data controls guide) | Abuse monitoring logs are kept up to 30 days by default. Zero Data Retention and Modified Abuse Monitoring require prior approval. Under ZDR the `store` parameter is always treated as false. Endpoints such as Files, Assistants, Threads and Batches are listed as not ZDR-eligible. | Every endpoint and feature you use is listed as eligible, and the approval covers your organization or project. |
| Anthropic (privacy center and API documentation) | ZDR is an arrangement approved by Anthropic and applied per organization. Anthropic still retains safety classifier results, and content flagged as a Usage Policy violation can be kept for up to two years under its standard policy. Some models carry extra retention requirements. | ZDR is enabled on every organization you use, and the models you want are eligible. |
| Google Cloud (Gemini platform ZDR documentation) | Reaching ZDR takes specific customer actions. Prompt logging for abuse monitoring is governed by the Cloud terms, implicit caching holds data for up to 24 hours, and some features, such as grounding with Google Search, store data with no way to switch it off. | Your caching, logging and grounding settings match your policy. |
| Amazon Bedrock (AWS documentation) | Retention is a setting with several modes. The `none` mode is zero data retention and blocks models that require retention, unless a trusted access program makes it available. Settings apply per Region, and separate runtime endpoints keep separate settings. | The mode is set in each Region and on each endpoint you call. |

Two lessons follow. First, the exceptions matter as much as the headline: abuse monitoring, application state, caching and individual features are where retention hides. Second, a feature page is not a contract. The commitment that matters is the one in your data processing agreement (DPA) or a signed addendum.

## What is the difference between AI data residency and processing location?

AI data residency can mean where data is stored at rest, where inference runs, or both, and providers do not always treat them the same way. OpenAI's data residency guide states that support for regional storage does not imply support for regional processing, that the region is chosen when a project is created and cannot be changed afterwards, and that data residency does not apply to system data such as account data, metadata and usage data. Google's ZDR documentation draws a similar line for cached data: with a regional or multi-regional endpoint it stays within the selected location, while requests to the global endpoint and their cached data can be served from any region.

Where the connection ends matters too. OpenAI's guide notes that, for its regional domains, TLS termination happens inside the selected processing region through Cloudflare Regional Services. A sub-processor that sits in the request path can therefore be part of your residency answer.

ZDR does not remove the residency question. A request with nothing stored is still processed somewhere, under that region's law, for as long as it runs. Buyers in regulated sectors therefore treat the two answers separately.

## Does an LLM API need a BAA for HIPAA?

A BAA is the starting point if protected health information (PHI) will appear in prompts or completions. Under 45 CFR 160.103, a business associate is a person who creates, receives, maintains or transmits PHI on behalf of a covered entity for a regulated function, and the definition includes subcontractors that do the same for a business associate. A vendor that receives PHI in your prompts to perform a function for you will usually fall within it. Confirm your own classification with counsel.

Providers handle BAAs differently, so read each one's current terms:

- **OpenAI.** Its help center says an API organization must enter a BAA before using PHI, that an enterprise agreement is not required, and that self-serve enrollment requires an established history of API usage. It also states that accepting a BAA does not by itself make your application HIPAA compliant.
- **Anthropic.** Its BAA covers "HIPAA-ready" services, such as the first-party API with the HIPAA configuration, applies only to the organization that accepted it, and does not cover every API feature. Anthropic's documentation lists configuration requirements and eligible features.
- **Google Cloud.** Its HIPAA guide says Google enters into BAAs as necessary, that the BAA covers the products on its supported-services list, and that the U.S. Department of Health and Human Services does not offer a HIPAA certification program.

Three details are easy to miss. Coverage is per product and per organization, so the exact endpoint, model and feature in use must be in scope. Every intermediary that handles PHI, including a proxy, gateway or logging tool, is part of the chain and needs its own coverage. And breach notification has a floor: under 45 CFR 164.410, a business associate must notify the covered entity without unreasonable delay and no later than 60 calendar days after discovery. A BAA may set a shorter window.

## ZDR, a BAA and "we don't train on your data": what does each one cover?

These three promises address different risks, and a regulated workload usually needs more than one.

| Promise | What it addresses | What it does not cover | How to verify |
|---|---|---|---|
| Zero data retention | Whether prompts and completions persist on the provider's systems | Where requests are processed, legal responsibility for PHI, and content kept for safety or legal reasons | The retention schedule and scope in the DPA or addendum, plus the provider's eligibility list |
| BAA | Legal responsibility and obligations for PHI handled by the provider | Whether data is retained or where it is processed; non-HIPAA laws | A signed agreement that names the specific services in scope |
| No training on your data | Use of your content to improve models | How long logs are kept; residency; regulatory status | A clause in the terms or DPA, not only a web page |

A BAA without a retention commitment leaves content sitting in logs. A retention commitment without a BAA leaves HIPAA responsibility unassigned. Neither speaks to where processing happens.

## How do SOC 2, ISO 27001 and GDPR apply to an LLM API?

Attestations describe an organization's controls within a stated scope. They say nothing about your data flow unless the product you call is inside that scope. Each one is checked against a document, not a badge:

- **SOC 2.** Is the LLM API named in the report's scope? Which period does the report cover, and does it list exceptions?
- **ISO 27001.** Does the certificate's scope statement include the service that handles API requests, and when does the certificate expire?
- **GDPR.** GDPR is a regulation rather than a certificate, so the evidence is the signed DPA, the sub-processor list and the transfer mechanism used for data that leaves the EEA.

A product launched after the last audit cycle may not be inside the scope yet, so check the dates as well as the product name.

## How do you map your LLM data flow?

Mapping every place the content travels comes before contacting a vendor. Each stage becomes a question: who can read it, for how long, and in which region.

- **Prompt ingress.** Everything your application sends: user text, files, images and system prompts.
- **Completion egress.** The response and anything that stores it on the way back.
- **Provider logs and metadata.** Request IDs, token counts and timestamps, which may be handled separately from content.
- **Abuse monitoring.** A separate retention path. OpenAI and Google both document circumstances in which safety-related retention can still apply, so ask exactly what your ZDR scope excludes.
- **Application state and caching.** Stored responses, threads, files and cached prompts held to make features work.
- **Tools and connectors.** OpenAI's documentation says data sent to a remote MCP server is subject to that server's retention policy, and Anthropic's BAA documentation says data sent to third parties through connectors is not covered.
- **Your own stack.** Application logs, tracing, analytics and any gateway or proxy in front of the provider.

Drawn as a diagram, every gap is a question for a vendor, and every undocumented hop is a risk the team owns.

## Which contract documents should you request?

Before regulated data moves, these should exist as documents, not verbal assurances:

1. **Data processing agreement.** Named regions, categories of data, retention periods in days, and the sub-processors involved.
2. **Sub-processor list.** A named, versioned list with locations, and the notice period for additions or changes.
3. **BAA.** For PHI, with the in-scope services named.
4. **Retention and ZDR confirmation.** Written scope by endpoint, including logs, metadata and abuse monitoring.
5. **Attestation reports.** SOC 2 report, ISO 27001 scope statement and certificate dates.
6. **Deletion terms.** A deletion window that covers logs and backups, and a way to get written confirmation.

## What should you ask each vendor?

The questions below apply to each vendor, with the written answers kept in the contract file.

### Zero data retention

- Which endpoints and features are eligible for ZDR, and what does abuse monitoring still keep when it is on?
- What is the retention window when ZDR is off, and are metadata and request IDs covered or only content?

### Data residency

- In which named regions are prompts stored, and in which are they processed?
- Which data falls outside the residency commitment, and which sub-processors touch the request path?

### HIPAA

- Will you sign a BAA that names this API, and does it cover PHI in prompts and completions for the models we plan to use?
- What breach notification window does the BAA set?

### Attestations and contract

- Is the LLM API within the scope of your current SOC 2 report and ISO 27001 certificate?
- Does the DPA include audit rights, a deletion timeline and notice of sub-processor changes?

## What does a gateway add to a compliance review, and what stays with the provider?

A gateway changes your data flow in two ways. It adds one more party that handles your requests, and it gives you one place to manage keys, logs and spend instead of several. It does not replace the provider's retention terms, regional options or attestations. Those still apply to each provider your traffic reaches and must be checked one by one.

ZenMux is a managed [unified API gateway](/blog/why-you-need-an-ai-api-gateway) that sits in that path. It offers [Provider Routing](/docs/about/provider-routing.html) to specify which providers may be called, [Organizations](/docs/guide/organization.html) with Admin and Member roles and per-member credit limits, and [Pay As You Go](/docs/guide/pay-as-you-go.html) keys with credit, RPM and TPM limits. Its [compliance page](/docs/compliance.html) offers a Data Processing Addendum. Higher-volume teams can also look at [ZenMux Enterprise](/enterprise), which offers model rebates and monthly spend rewards.

## Frequently asked questions

### What does zero data retention mean for an LLM API?

Zero data retention means the provider does not keep your prompts and completions once an eligible request is processed. It usually depends on approval, endpoint eligibility and exceptions for safety or legal reasons, so the scope written in your contract matters more than the label on a product page.

### Is AI data residency the same as where my data is processed?

AI data residency and processing location are related but not identical. Residency often refers to where data is stored at rest, while processing is where inference runs. Some providers offer regional storage without regional processing for certain models, so ask about both for every endpoint you use.

### Do I need a BAA to send PHI to an LLM API?

A covered entity or business associate needs a BAA with any vendor that creates, receives, maintains or transmits PHI for it. If prompts or completions contain PHI, the API provider typically qualifies. The BAA should name the specific services, models and features in use.

### Does signing a BAA make an LLM application HIPAA compliant?

A signed BAA is necessary for PHI workloads but is not enough by itself. OpenAI's help center states that accepting its BAA does not make an application compliant. Your team still owns safeguards, access controls, logging policy and breach procedures, and must stay within the services the BAA covers.

### Which documents should I request before sending regulated data to an LLM API?

Regulated data calls for a data processing agreement, a sub-processor list with locations, a BAA when PHI is involved, written retention and ZDR scope, current attestation reports and deletion terms. Together they turn marketing claims into obligations that your legal and security teams can review and enforce.

### Does adding an LLM gateway change my data residency or retention?

A gateway adds another party that handles your requests, so its storage, retention and region choices become part of your review. ZenMux's [Data Services](/docs/guide/advanced/data-services.html) setting, for example, controls whether request data is stored on its side. The model provider's own terms still apply downstream. Check both layers separately, and map every hop between your application and the model.
