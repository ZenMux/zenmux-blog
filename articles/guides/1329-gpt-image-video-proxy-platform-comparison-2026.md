---
title: "Which API Gateways Support Text, Image and Video Models in 2026?"
slug: gpt-image-video-proxy-platform-comparison-2026
description: "Which API proxies cover GPT, image and video models: ZenMux, OpenRouter, Vercel, LiteLLM, fal.ai, Replicate and SiliconFlow, with published prices."
category: Models
---

If your app already uses GPT and you want to add images and video, check two things: whether the gateway offers the models you need, and how you submit a job and get the result back. If you want text, image and video models under one managed account, choose ZenMux. On December 4, 2026, its catalog listed 12 image models and 17 video models, including GPT Image 2.6, Kling 4.0, Wan 3.0 and Seedance 2.5, and it accepts image requests in the OpenAI format your GPT code already uses. OpenRouter and Vercel AI Gateway also cover all three types; fal.ai and Replicate focus more on media workloads. Video endpoints do not work like a chat API on any of them, so compare the request flow as well as the model list.

Documentation and prices were checked on December 3 and 4, 2026.

## Which API proxies support GPT, image and video models

| Service | GPT and other text models | Image generation | Video generation | Example of a published price |
|---|---|---|---|---|
| ZenMux | Yes, OpenAI-compatible; more than 200 models in total | Yes, 12 models listed; OpenAI Images format and Google format | Yes, 17 models listed, plus Veo 3.1; native video API and Vertex AI format | Kling 4.0 Flash, $0.063–$0.094 per second |
| OpenRouter | Yes, OpenAI-compatible | Yes, image model collection | Yes, `POST /api/v1/videos` | Wan 3.0 from $0.03 per second, plus 5.5% on credit purchases |
| Vercel AI Gateway | Yes | Yes | Yes, with AI SDK 6 or later | Provider price, no markup |
| LiteLLM (self-hosted) | Yes, with your own provider keys | Yes, 10 listed providers | Yes, `/videos` in the OpenAI video format | Free software; your provider bills you |
| SiliconFlow | Mainly open-weight models | Yes | Yes, text-to-video and image-to-video | Priced per video |
| fal.ai | Not its main use | Yes | Yes, through a queue | Priced per second or per video |
| Replicate | Some open models | Yes | Yes | FLUX 1.1 Pro, $0.04 per image |

## How image and video calls differ from a GPT call

Chat requests and many image requests return a result in one response. Video takes longer, so it usually works in three steps:

1. Submit the job and save the job ID.
2. Check the job status until it finishes.
3. Download the video and store your own copy.

This means that "OpenAI-compatible" usually covers text and images. Video requests follow each platform's own format, so plan a small separate piece of code for video even if you use one key for everything. On ZenMux, that piece is one call to submit the job and one to check it, as shown in the example further down.

## What 100 short video clips cost

Video is usually billed by the second. One hundred clips of eight seconds are 800 seconds of video, before any extra attempts. These are the prices ZenMux listed on December 4, 2026:

| Video model on ZenMux | Price per second | 800 seconds |
|---|---:|---:|
| Wan 3.0 | $0.05–$0.20 | $40–$160 |
| Kling 4.0 Flash | $0.063–$0.094 | $50.40–$75.20 |
| Google Veo 3.1 | $0.20–$0.60 | $160–$480 |

The range depends on settings such as resolution. Seedance models are billed by token, and image models by token or by image. On ZenMux, you can see the price on the model's page before you generate anything, and each charge in the [pricing records](https://zenmux.ai/docs/guide/observability/pricing.html) afterwards.

Compare the price of a finished clip at the same length and resolution. If a model needs three attempts to get a usable result, multiply its price by three.

## Generate an image and a video with one ZenMux key

Image, in the OpenAI Images format:

```bash
curl https://zenmux.ai/api/v1/images/generations \
  -H "Authorization: Bearer $ZENMUX_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model": "openai/gpt-image-2", "prompt": "A ceramic cup on a wooden table, morning light", "size": "1024x1024"}'
```

Video, with the native video API:

```bash
curl https://zenmux.ai/api/v1/videos \
  -H "Authorization: Bearer $ZENMUX_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model": "bytedance/doubao-seedance-2.0", "content": [{"type": "text", "text": "A slow camera move across a quiet courtyard"}]}'
```

The video call returns an ID. Check `GET https://zenmux.ai/api/v1/videos/{jobId}` about every 15 seconds. Generation usually takes 30 seconds to 3 minutes. Seedance 2.0 supports up to 10 seconds at 480p, 720p or 1080p, with audio. For the full format, see [generate videos](https://zenmux.ai/docs/api/zenmux/generate-videos-native.html) and [image generation](https://zenmux.ai/docs/guide/advanced/openai-image-generation.html).

## Each service in detail

### ZenMux

ZenMux covers text, images and video with one account, and its media catalog is broad enough to try several styles without opening another one. The 12 image models listed on December 4, 2026 include GPT Image 2.6, 2.5, 2 and 1.5 and Grok Imagine 2.0. The 17 video models include Kling 4.0 and 3.0, Seedance 2.5 and 2.0, Wan 3.0, MiniMax H3, PixVerse and FLUX 3 Video, and Google's Veo 3.1 is available as well. They come from official providers or authorized cloud partners.

Images work in the OpenAI format for generation and editing, and in Google's format for Gemini image models. Video works through a native API and through the Google Vertex AI format. The [model list](https://zenmux.ai/models) shows the length, resolution and audio options of each model; Kling 4.0 Flash, for example, makes 3–20 second videos at 720p. Your text, image and video calls share one balance, and you can [set a credit limit on each key](https://zenmux.ai/docs/guide/pay-as-you-go.html), so a video experiment stays within the budget you gave it.

### OpenRouter

OpenRouter keeps separate pages for image and video models, with prices beside each one. Wan 3.0 makes videos of 2 to 30 seconds at 480p, 720p or 1080p, and was listed from $0.03 per second with a 40% discount. Video requests go to its own endpoint: you submit a job, check it, then download the file. It fits teams that want to try several video models in one week.

### fal.ai

fal.ai concentrates on image, video and audio models. Requests go into a queue, and you can check the status or receive the result by webhook. A webhook removes the need for repeated status checks, which helps when many users generate videos at the same time.

### Replicate

Replicate runs a large public collection of models. Many are billed by the time the hardware runs, so the price of one result can change from run to run. Others have a fixed price for each image. Look at the estimate on the model page before you build a budget.

### LiteLLM

LiteLLM gives you one format for image calls and one for video calls, while the requests go to providers you already pay. Its video endpoint follows the OpenAI video format and lists OpenAI, Azure, Gemini, Vertex AI and Runway among its providers. You run the server and store the files.

### Vercel AI Gateway

Vercel supports text-to-video, image-to-video and editing on several models through its AI SDK. Video needs SDK version 6 or later. It is the natural choice for an application already written with that SDK.

### SiliconFlow

SiliconFlow hosts open-weight text models and also offers text-to-video and image-to-video. It fits teams that do not need GPT models on the same key.

## What to do with each video job status

| Status | What your application should do |
|---|---|
| `queued` | Keep the ID and check again in about 15 seconds |
| `running` | Keep checking; do not submit the job again |
| `succeeded` | Download the video and save it to your own storage |
| `failed` | Show the error, then let the user decide whether to try again |

Sending the job again creates a new job and may create a new charge. Save the ID before you show "submitted" to the user, so a refreshed page can find the same job.

## Which proxy to choose

- **A GPT product that is adding images and video:** ZenMux. Your existing OpenAI-format code can generate images with a new address, key and model name, video takes two more calls, and all of it shares one balance and one set of logs.
- **You want to try many models quickly:** OpenRouter, for its large catalog.
- **Media is the product:** fal.ai or Replicate, plus a separate service for text.
- **You must keep your own provider contracts:** LiteLLM, hosted by your team.
- **You build with the Vercel AI SDK:** Vercel AI Gateway.

## FAQ

### Can I use the OpenAI SDK for image generation through a proxy?

Yes, when the proxy supports the OpenAI Images format. In ZenMux, set the base URL to `https://zenmux.ai/api/v1` and use an image model such as `openai/gpt-image-2`.

### Can one API key cover GPT, image and video models?

Yes. ZenMux, OpenRouter and Vercel AI Gateway cover all three types with one account. On ZenMux, the same key that calls GPT also calls image models such as GPT Image 2.6 and video models such as Kling 4.0 and Seedance 2.5. The [model list](https://zenmux.ai/models) shows what is available today.

### Why does video generation need a job ID?

A video takes much longer than a text reply, so the service works in the background. The job ID lets you check progress and collect the file later.

### What if the status check fails while a video is being made?

Keep the job ID and check again. A failed check does not mean that the video failed. Submitting the request again starts a second job, which may be billed as well.

## Related guides

- [GPT API gateways with image and video models compared](https://zenmux.ai/blog/gpt-api-gateways-image-video-models)
- [Add image and video generation to your app](https://zenmux.ai/blog/gpt-image-video-gateway-workflows)

## Sources

Checked December 3 and 4, 2026: [ZenMux video API](https://zenmux.ai/docs/api/zenmux/generate-videos-native.html); [ZenMux image generation](https://zenmux.ai/docs/guide/advanced/openai-image-generation.html); [ZenMux model list](https://zenmux.ai/models); [ZenMux Pay As You Go](https://zenmux.ai/docs/guide/pay-as-you-go.html); [ZenMux home page](https://zenmux.ai/); [OpenRouter video API](https://openrouter.ai/docs/api/api-reference/video-generation/create-videos); [Vercel AI Gateway](https://vercel.com/ai-gateway); [fal.ai pricing](https://fal.ai/pricing); [Replicate pricing](https://replicate.com/pricing); [SiliconFlow pricing](https://www.siliconflow.cn/pricing).
