# Writing for ZenMux Blog

Start with a problem a developer might face. Show how to reproduce it, explain the tradeoffs, and give the reader a way to check the result. For pricing and performance claims, include the source, date, and conditions of the comparison.

## Add an article

1. Create a branch from the latest `main`. Choose [guides](articles/guides/) for walkthroughs and answers to common questions, or [insights](articles/insights/) for comparisons and analysis.
2. Add one UTF-8 Markdown file directly in that folder. Use `<slug>.md` or `<number>-<slug>.md`. For example, `1610-ai-gateway-rate-limit.md` has the slug `ai-gateway-rate-limit`. Numbers can repeat. Each slug must be unique across both folders.
3. Copy the [guide](#guide-example) or [comparison](#comparison-example) below and replace the example text. Put any images in the same folder’s `assets/` directory.
4. Open a pull request to `main` with the article title. Keep corrections on the same branch. A maintainer will merge the finished article.

This repository is public. Only submit material you can share publicly, including examples, images, and discussion. Keep credentials and private data out of files and commit history.

## Article format

Begin with YAML between two lines of `---`. Quote values that include punctuation.

| Field | Usage |
| --- | --- |
| `title` | Required. A single line in English. The site uses it as the article heading. |
| `slug` | Required. Use lowercase letters, digits, and single hyphens. Match the filename without the optional number and extension. |
| `description` | Required. Summarize the main takeaway in one or two sentences for the article list. |
| `category` | Optional. Choose a topic such as Models, Product, Technology, or Tutorials. |
| `cover` | Optional. Use a local path such as `assets/prompt-caching-cover.webp`. |

Begin sections with `##` and subsections with `###`. Use Markdown for tables, links, and code. Put HTML examples in fenced code blocks. Keep the body within 65,535 UTF-8 bytes and the whole file within 96 KiB.

Link to ZenMux pages with paths like `[Models](/models)`. Use full HTTPS URLs for external references. Give each image descriptive alt text, for example `![Cost per request for two models](assets/model-costs-chart.png)`.

Use PNG, JPEG, or WebP images. Start filenames with a letter or digit and use only letters, digits, dots, hyphens, and underscores. Prefixing image names with the article slug helps prevent collisions. Including the cover, each article can have up to eight images, at most 5 MiB each and 20 MiB in total.

## Check the result

For branches in this repository, open the latest successful [Publish ZenMux Blog](https://github.com/ZenMux/zenmux-blog/actions/workflows/publish.yml) run and follow the link for your pull request in the summary. A single article opens directly. A collection opens as a list. These links are public, even though the homepage lists only merged articles.

Check the current revision, links, images, code, and tables before merging. The summary lists any formatting issues. For a fork or a local copy, follow the [local setup instructions](site/README.md#local-setup).

## Guide example

```markdown
---
title: "What Is Prompt Caching?"
slug: "what-is-prompt-caching"
description: "Learn which parts of a prompt can be reused, how a cache hit can affect latency and cost, and how to test the results on your own workload."
category: "Technology"
---

Prompt caching lets a model provider reuse work from an earlier request when a new request starts with the same eligible input. A cache hit can lower input costs or reduce the time to the first token. The model still generates an answer to the current question.

## Which part of the prompt can be reused?

Imagine a support assistant that receives the same product manual with every question. Put the stable instructions and manual first, followed by the current question. A provider that supports prefix caching can then reuse the shared beginning if its requirements are met.

For one documented implementation, see the [OpenAI prompt caching guide](https://developers.openai.com/api/docs/guides/prompt-caching). Other providers may use different minimum lengths, retention periods, or pricing rules.

## How can you measure the impact?

Run the same set of questions with a consistent prompt prefix. Record the cached input tokens, time to first token, and total charge for each request. Compare those results with a first request that did not reuse the prefix.

## Frequently asked questions

### Does a cache hit return the previous answer?

No. Prompt caching reuses input processing. The current question can still produce a new answer.

### Does every repeated request cost less?

No. The prefix must qualify for reuse, the cache entry must still be available, and the provider's pricing must offer a saving for that workload.
```

## Comparison example

```markdown
---
title: "How to Compare LLM API Costs Across Models"
slug: "how-to-compare-llm-api-costs"
description: "Compare input and output token costs across LLM APIs using the same workload, then check how retries and caching change the price per task."
category: "Technology"
---

Compare the cost of a completed task by running the same set of prompts against each model. Record input tokens, output tokens, retries, and the number of results that meet your quality target.

## Calculate the cost of one request

Suppose each request uses 2,000 input tokens and 500 output tokens. The rates below are hypothetical and exclude discounts, caching, and retries.

| Example model | Input per million tokens | Output per million tokens | Cost per request |
| --- | ---: | ---: | ---: |
| A | $2 | $8 | $0.008 |
| B | $1 | $16 | $0.010 |

For model A, the input costs $0.004 and the output costs another $0.004. Model B has a lower input rate, but its higher output rate makes this request more expensive.

## Check the cost of a successful task

Divide the total amount billed for all attempts by the number of tasks that passed your quality check. For example, if 100 requests cost $0.80 and 80 pass, each successful task costs $0.01.

Check the current rates in the [model catalog](/models) before applying this calculation to your workload. If a model offers prompt caching, measure the cache hit rate and use the applicable rate for each class of input tokens.

## Frequently asked questions

### Why can the cheaper input rate lead to a higher bill?

Output tokens have a separate rate. In this example, model B saves $0.002 on input but costs $0.004 more on output for the same number of tokens.

### Should failed attempts count?

Include every billed attempt. Use only successful tasks in the denominator so you can see the cost of meeting your quality target.
```
