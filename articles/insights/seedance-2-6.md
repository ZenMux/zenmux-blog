---
title: "Seedance 2.6: What We Know About Specs, Features, Pricing and API Access"
slug: "seedance-2-6"
description: "Seedance 2.6 was announced on December 16, 2026. See the official specs, release status, pricing and API access, and which details remain unconfirmed."
category: Models
---

*Updated December 16, 2026. Seedance 2.6 details reflect public information from ByteDance, BytePlus and Volcano Engine published through December 16, 2026.*

## Key Takeaways

- ByteDance unveiled Seedance 2.6 on December 16, 2026 at the Volcano Engine FORCE conference in Shanghai, in two versions: Flagship and Flash.
- BytePlus lists Seedance 2.6 at 720p, 1080p and 4K output, 4–30 seconds per generation and 24 fps, with multimodal generation, editing, video extension and draft mode.
- Online trials and API access are marked "coming soon" on BytePlus ModelArk. Pricing and usage limits have not been announced.
- Some outlets report a 45-second clip length and 70 reference files shown on stage. The BytePlus and Dreamina product pages list 4–30 seconds and up to 50 reference files.
- Seedance 2.5 is the latest version with published API documentation. [Seedance 2.0](/bytedance/doubao-seedance-2.0), [Seedance 2.5](/bytedance/doubao-seedance-2.5) and [Seedance 2.5 Flash](/bytedance/doubao-seedance-2.5-flash) are listed in the ZenMux model catalog.

## What Is Seedance 2.6?

Seedance 2.6 is ByteDance's newest video generation model, the successor to Seedance 2.5 in the Seedance 2.x family. It generates video from text, images, video and audio references, and it supports video editing and clip extension.

BytePlus describes the change from the previous version in one line: "Compared with Seedance-2.5, Seedance-2.6 renders fast-paced action more convincingly, produces more polished visuals, and follows prompts more precisely." Coverage of the launch adds improvements in motion stability and shot-to-shot consistency, plus stronger reference-based generation, editing and extension.

The model comes in two versions. Volcano Engine president Tan Dai said Seedance 2.6 would ship as a Flagship version and a Flash version.

## Seedance 2.6 Release Date and Availability

Seedance 2.6 was announced on December 16, 2026. Before the announcement, a December 11 report from Blue Whale News, summarized by TechNode on December 14, said ByteDance would release a 2.6 update ahead of Seedance 3.0.

Announced does not mean open. As of December 16, 2026:

- **Volcano Engine (China):** ByteDance said it plans to roll the models out this week, with API access to follow.
- **BytePlus ModelArk (international):** the Seedance 2.6 model page is live. The documentation states, "Online model trials and API access are coming soon."
- **Dreamina and CapCut:** Dreamina has a Seedance 2.6 page, and CapCut lists the model as coming soon.

Account requirements and regional eligibility for Seedance 2.6 have not been published. Tan Dai also said Seedance 3.0 is expected around the Spring Festival next year.

## Seedance 2.6 Specs: Official and Reported

The table separates what ByteDance's own pages state from what media have reported.

| Item | Status | Detail |
|---|---|---|
| Announcement | Official | Unveiled December 16, 2026 at Volcano Engine FORCE; Flagship and Flash versions |
| Model ID | Official | dreamina-seedance-2-6-261215 on BytePlus |
| Inputs | Official | Text, image, video and audio in; video out |
| Task types | Official | Multimodal-to-video, editing, video extension, draft mode |
| Resolution | Official | 720p, 1080p and 4K (BytePlus model page) |
| Frame rate | Official | 24 fps (BytePlus model page) |
| Duration per generation | Official | 4–30 seconds (BytePlus and Dreamina pages) |
| Reference files | Official | Up to 30 images, 10 videos and 10 audio clips, 50 files in total (Dreamina page) |
| 45-second clips, 70 reference files | Reported | Reported by KOCPC from the conference presentation; not listed on the BytePlus or Dreamina pages |
| Flash version output | Reported | 720p and 1080p (TestingCatalog) |
| Trials and API | Official | "Coming soon" on BytePlus ModelArk |
| Pricing and usage limits | Not announced | No prices or limits published with the launch coverage |

## Key Features of Seedance 2.6

- **Multimodal input.** Seedance 2.6 takes text, images, video and audio as input. Dreamina lists up to 30 images, 10 videos and 10 audio clips per generation.
- **Native audio.** Dreamina lists synchronized audio generation with voice support in more than ten languages.
- **Editing and extension.** BytePlus lists editing and video extension as task types alongside multimodal-to-video generation. Launch coverage describes stronger editing, extension and reference-based generation than Seedance 2.5.
- **Draft mode.** Draft mode appears on the BytePlus model page. In Seedance 2.5, draft mode produces a 480p preview before a final render at 1080p or 4K.
- **Motion and consistency.** BytePlus highlights fast-paced action, visual polish and prompt following. TestingCatalog reports that ByteDance's internal blind comparisons favor Seedance 2.6 over 2.5 across editing, extension, reference use and professional quality. No scores have been published.

## Seedance 2.6 vs Seedance 2.5 vs Seedance 2.0

| Version | Status | Duration per generation | Key additions | API access |
|---|---|---|---|---|
| Seedance 2.0 | Released | Up to 15 seconds | Multimodal conditioning; synchronized audio and video generation | Available |
| Seedance 2.5 | Released | 4–30 seconds | Up to 30 images, 10 videos and 10 audio clips as references; multi-round extension; timestamp-level editing; up to 4K | Available |
| Seedance 2.6 | Announced December 16, 2026 | 4–30 seconds (BytePlus); 45 seconds reported by one outlet | Stronger fast-motion rendering, prompt following, editing and extension; draft mode; Flagship and Flash versions | Coming soon |

Seedance 2.5 doubled the single-pass limit from 15 to 30 seconds. On the BytePlus pages, Seedance 2.6 keeps the 30-second limit and focuses on motion quality, prompt adherence, editing and extension.

## Seedance 2.6 Pricing

Seedance 2.6 pricing has not been announced. TestingCatalog reported that Volcano Engine published neither prices nor usage limits at launch.

Earlier Seedance models show how billing works. ByteDance prices Seedance by token rather than by flat clip. Its published formula estimates tokens as (input video duration + output duration) × width × height × frame rate ÷ 1024, so cost depends on clip length, resolution and whether an input video is included.

ZenMux follows the same unit for Seedance. Each [Seedance model page](/bytedance/doubao-seedance-2.5) lists token rates by resolution and by whether input video is included, while Kling, Wan, MiniMax and PixVerse video models are priced per second. The post on [gateways for image and video models](/blog/gpt-image-video-gateway-workflows) compares both billing units, and the [Pay As You Go page](/pricing/pay-as-you-go) covers account billing.

## Seedance 2.6 API Access

BytePlus lists Seedance 2.6 under the model ID dreamina-seedance-2-6-261215, with the Flash version under dreamina-seedance-2-6-flash-261215. The model page lists the task-based /contents/generations interface. API access is marked "coming soon."

Seedance video generation is asynchronous. A request creates a task, and the client polls the task until the video is ready. ZenMux's video API follows the same pattern.

### Generate Seedance Video Through ZenMux

The ZenMux catalog currently lists Seedance 2.0, Seedance 2.5 and Seedance 2.5 Flash, alongside Veo, Kling, Wan, MiniMax, PixVerse and FLUX video models. The example below uses the native video endpoint from the [Generate Videos API reference](/docs/api/zenmux/generate-videos-native.html) with Seedance 2.0. The model slug comes from the model page.

Submit a job:

```bash
curl -X POST "https://zenmux.ai/api/v1/videos" \
  -H "Authorization: Bearer $ZENMUX_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "bytedance/doubao-seedance-2.0",
    "content": [{ "type": "text", "text": "a cat reading a book under soft morning light" }],
    "resolution": "720p",
    "ratio": "16:9",
    "duration": 5,
    "seed": -1,
    "generate_audio": true
  }'
```

The response returns a job ID with the status queued. Poll that job until it reaches succeeded:

```bash
curl "https://zenmux.ai/api/v1/videos/{jobId}" \
  -H "Authorization: Bearer $ZENMUX_API_KEY"
```

Job states are queued, running, succeeded and failed. A finished job returns the video URL in content.video_url. ZenMux documentation recommends polling every 15 seconds, and generation typically takes 30 seconds to 3 minutes.

For the Google Gen AI SDK, the [video generation guide](/docs/guide/advanced/video-generation.html) covers the Vertex AI protocol. The [Quick Start](/docs/guide/quickstart.html) covers account setup and API keys, and [Studio-Video](/platform/video) generates video in the browser. The full set of video models is in the [model catalog](/models).

## Seedance 2.6 and Other Long-Clip Video Models

Clip length is the dimension where video models now diverge most. Seedance 2.5 and the BytePlus listing for 2.6 sit at 30 seconds per generation. Kling 4.5 Preview, Kuaishou's early-access release, generates up to 45 seconds in a single pass, with API access limited to selected enterprise customers and developers. Alibaba's HappyWan is also reported to generate 45-second clips in one run. Google's [Veo 3.1](/google/veo-3.1-generate-001) takes the opposite approach: 4, 6 or 8 second clips at up to 4K with native audio.

The 45-second figures attached to Seedance 2.6 come from conference reporting rather than from the BytePlus or Dreamina product pages, so the table above lists them as reported.

## Frequently Asked Questions

### Has Seedance 2.6 been released?

Seedance 2.6 was announced on December 16, 2026 and has a live model page on BytePlus. Online trials and API access are marked "coming soon," so general availability has not started.

### How long can a Seedance 2.6 video be?

The BytePlus and Dreamina pages list 4 to 30 seconds per generation. KOCPC reported a 45-second maximum from the conference presentation, which the product pages do not confirm.

### What resolution does Seedance 2.6 support?

BytePlus lists 720p, 1080p and 4K at 24 fps. TestingCatalog reports that the Flash version supports 720p and 1080p.

### What is the difference between Seedance 2.6 Flagship and Flash?

ByteDance announced two versions of the model: Flagship and Flash. BytePlus lists separate model IDs for each. Specifications for the Flash version beyond resolution have not been published.

### How much does Seedance 2.6 cost?

Pricing has not been announced. Seedance 2.0 and 2.5 are billed per token, based on clip duration, resolution and input video.

### Is Seedance 2.6 free to use?

No free-access terms have been announced for Seedance 2.6. CapCut and Dreamina list the model as coming soon without a price.

### Which Seedance models have an API today?

Seedance 2.0 and Seedance 2.5 have published API documentation on BytePlus. ZenMux lists Seedance 2.0, 2.5 and 2.5 Flash.

### What is the difference between Seedance 2.6 and Seedance 2.5?

BytePlus describes Seedance 2.6 as stronger on fast-paced action, visual polish and prompt following. Launch coverage adds improved editing, extension and reference-based generation. The duration limit is 30 seconds in both versions on the BytePlus pages.

### Is Seedance made by a Chinese company?

Seedance is developed by ByteDance, the company behind TikTok and Douyin. Volcano Engine is ByteDance's cloud platform, and BytePlus is its international enterprise platform.

### When is Seedance 3.0 expected?

Volcano Engine president Tan Dai said Seedance 3.0 is expected around the Spring Festival next year.

## Related Resources

- [Video Generation guide](/docs/guide/advanced/video-generation.html)
- [Generate Videos API (Vertex AI protocol)](/docs/api/vertexai/generate-videos.html)
- [API gateways with image and video models: workflow and cost comparison](/blog/gpt-image-video-gateway-workflows)

## Sources

- [BytePlus ModelArk: Dreamina Seedance 2.6 model page](https://ai.byteplus.com/ark/region:ap-southeast-1/model/detail?Id=dreamina-seedance-2-6)
- [Dreamina: Seedance 2.6](https://dreamina.capcut.com/seedance/seedance-2-6)
- [BytePlus ModelArk: Seedance 2.5 tutorial](https://docs.byteplus.com/en/docs/modelark/seedance-2-5)
- [ByteDance Seed: Introducing Seedance 2.5](https://seed.bytedance.com/en/blog/one-take-creation-flexible-referencing-introducing-seedance-2-5)
- [Seedance API pricing (ByteDance Seed)](https://seed.bytedance.com/en/seedance-enterprise/api)
- [TechNode, December 16, 2026: ByteDance launches Seedance 2.6](https://technode.com/2026/12/16/bytedance-launches-seedance-2-6-with-improved-video-editing-and-extension/)
- [TechNode, December 14, 2026: ByteDance reportedly readies Seedance 2.6](https://technode.com/2026/12/14/bytedance-reportedly-readies-seedance-2-6-with-longer-video-generation/)
- [TestingCatalog: CapCut says Seedance 2.6 is coming soon](https://www.testingcatalog.com/capcut-says-bytedances-seedance-2-6-is-coming-soon/)
- [KOCPC: Seedance 2.6 launch coverage](https://en.kocpc.com.tw/archives/29397)
- [Kling 4.5 Preview announcement](https://kling.ai/blog/kling45preview-is-now-live-subscribers-get-early-access)
- [Google Cloud: Veo 3.1 documentation](https://docs.cloud.google.com/gemini/platform/models/veo/3-1-generate)
