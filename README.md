# ZenMux 博客投稿指南

SEO 和 GEO 共用 [ZenMux/zenmux-blog](https://github.com/ZenMux/zenmux-blog) 公开仓库。请提交英文 Markdown，每篇文章建议提一个 Pull Request（PR），在合并前完成修改。合并只代表定稿，由 ZenMux 管理员另行审核并手动发布到官网。

| 投稿方 | 投稿目录 | 参考文章 |
| --- | --- | --- |
| SEO | [articles/seo/](articles/seo/README.md) | [How to Compare LLM API Costs Across Models](#seo) |
| GEO | [articles/geo/](articles/geo/README.md) | [What Is Prompt Caching?](#geo) |

[打开原稿预览站](https://zenmux.github.io/zenmux-blog/) · [查看预览任务](https://github.com/ZenMux/zenmux-blog/actions/workflows/blog-preview.yml) · [查看待合并的 PR](https://github.com/ZenMux/zenmux-blog/pulls)

**投稿前请确认稿件和配图可以公开。** 分支、提交历史和 PR 讨论对所有人可见。同仓 PR 的未合并稿也会出现在公开预览站。请勿提交保密内容、个人信息或凭证。

## 第一次投稿

1. 从最新的 `main` 创建分支，例如 `seo/how-to-compare-llm-api-costs`。也可以使用 GitHub 网页创建分支和文件。
2. 在自己的投稿目录直接新建 `<编号>-<slug>.md`，例如 `articles/geo/1610-ai-gateway-rate-limit.md`。沿用供稿编号，无编号时用 `<slug>.md`。每篇一份文件，无需新建目录。
3. 复制上表中对应的 Markdown 示例，替换标题、网址末段、摘要和正文。需要配图时使用同级的 `assets/` 目录。两个投稿目录共用官网的 `/blog/<slug>`，请确保 slug 在两边都唯一。
4. 在本仓库的分支上向 `main` 提 PR，标题写成 `[SEO] Article title` 或 `[GEO] Article title`。打开预览并核对内容。修改时继续提交到原分支，讨论在 PR 中完成。请等待 ZenMux 成员合并，不要自行合并或直推主分支。
5. 合并后无需上传、翻译或再次提交。若发现错误，请把原 PR 或文章链接和更正说明发给 ZenMux 联系人，不要直接覆盖、改名或删除已合并文章。

## 在 GitHub 预览原稿

1. 打开[原稿预览站](https://zenmux.github.io/zenmux-blog/)，在「修改中」找到对应 PR。也可以打开 [Actions → Blog preview](https://github.com/ZenMux/zenmux-blog/actions/workflows/blog-preview.yml) 最近一次成功运行的 **Summary**，点「预览 PR #编号」查看博客排版。单篇直接打开正文，多篇先选文章。外部 fork 的 PR 不生成站点预览。
2. 对照页首的提交号与 PR 最新版本。检查图片、链接、表格、问答和代码。在电脑上可切换「桌面 / 手机」，点击标题下方的「搜索标题与摘要」可以检查品牌后缀、描述和分享封面。页面沿用官网主要排版，署名、日期、译文和公开状态以 ZenMux 后台为准。
3. 修改原分支后，等本次构建完成，刷新原来的 Pages 地址。GitHub 原稿链接固定到当次提交，查看新稿请使用最新运行摘要中的链接。若预览页提示「需要修改」，按提示检查对应文件。PR 关闭后，下一次成功部署会移除其 Pages 入口。已合并文章可在首页「已合并到 main」查看。
4. 如果没有 Pages 链接，请从同一份 Summary 下载**离线预览包**，完整解压并打开根目录的 `index.html`。下载链接保留一天。

预览只读取 `articles/` 下的英文稿件，不调用翻译服务，不影响官网。没有稿件时，预览页会提示「暂无稿件」并列出投稿路径。具体设置见 [维护者配置](preview/README.md)。

## 文件格式

```text
articles/
├── geo/
│   ├── 1610-ai-gateway-rate-limit.md
│   └── 1610-api-key-rate-limits.md
└── seo/
    ├── how-to-compare-llm-api-costs.md
    └── assets/                         有配图时才需要
        ├── how-to-compare-llm-api-costs-cover.webp
        └── how-to-compare-llm-api-costs-chart.png
```

不同周的稿件可以沿用同一编号。上面两篇 GEO 稿的编号都是 `1610`，对应的 slug 分别是 `ai-gateway-rate-limit` 和 `api-key-rate-limits`。编号只用于对照原稿，官网地址取自 `slug`。

文件使用 UTF-8，开头用两行 `---` 包住元数据。带冒号或其他特殊字符的文字请加双引号。

```yaml
---
title: "How to Compare LLM API Costs Across Models"
slug: "how-to-compare-llm-api-costs"
description: "Compare input and output token costs across LLM APIs using the same workload, then check how retries and caching change the price per task."
category: "Technology"
cover: "assets/how-to-compare-llm-api-costs-cover.webp"
---
```

| 字段 | 填写方式 |
| --- | --- |
| `title` | 必填。英文标题，页面会用它生成 H1 并为网页标题加品牌后缀。正文不要重复 H1。 |
| `slug` | 必填。文件名去掉供稿编号和 `.md` 后应与此字段一致。使用小写英文字母、数字和单个连字符分词。文章地址为 `https://zenmux.ai/blog/<slug>`。 |
| `description` | 必填。用一两句话说明读者将得到什么，建议 100–160 个英文字符。 |
| `category` | 可选。只用编辑提供的分类，拿不准时删掉这行。 |
| `cover` | 可选。填写相对于 Markdown 文件的图片路径。没有封面时删掉这行。 |

## 正文与图片

- 正文可先写导语，章节从 `##` 开始，子节使用 `###`。保留可见问答、引用、表格和代码。正文建议低于 60 KB，最终按图片地址替换后不超过 65,535 个 UTF-8 字节校验。
- 引用站内页面可写 `[Models](/models)`，外部来源使用完整 HTTPS 链接。涉及价格、性能、排名或竞品比较，请在附近注明来源、日期和比较条件。演算示例需明确标注为假设。
- 正文图片写成 `![Cost comparison by workload](assets/how-to-compare-llm-api-costs-chart.png)`。同一投稿方共用一个 `assets/` 目录，建议用完整 slug 作为图片名前缀，避免覆盖其他稿件的配图。支持 PNG、JPEG 和 WebP。用字母或数字开头，后续只用英文字母、数字、连字符、下划线和点。每张不超过 5 MiB，含封面最多 8 张、合计不超过 20 MiB。只交有使用权且在本文引用的图片。
- 请勿添加脚本、原始 HTML、单独的 JSON-LD 交付块、外链图片或上下线、作者、列表展示等控制字段。展示 HTML 代码时请放进围栏代码块。补充说明写在 PR 描述，避免出现在读者看到的正文里。

## 合并前自查

| 检查项 | 通过标准 |
| --- | --- |
| 文件名与链接 | 来源目录正确，文件名为 `<编号>-<slug>.md` 或 `<slug>.md`，配图路径的大小写与文件名一致。 |
| 读者看到的内容 | 正文不重复 H1，不包含交付说明。链接、价格、日期、模型名和引用已核实。 |
| 内容重点 | SEO 稿说明搜索意图及相关站内链接。GEO 稿在开头直接回答目标问题，并提供可核对的依据。 |
| 交付范围 | 只包含本次新稿和配图。请在合并前确认这是最终稿。 |

## 可复制的投稿示例

下面的两个代码块分别展示 SEO 的价格比较表和 GEO 的问答写法。复制后请换成自己的标题、slug、摘要和正文。这里只提供格式参考，预览站不会读取本页的示例。

### SEO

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

### GEO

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
