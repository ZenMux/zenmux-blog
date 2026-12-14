---
title: "GPT API Gateways Supporting Image and Video Generation Models Compared (2026)"
slug: gpt-api-gateways-image-video-models
description: "Which AI gateways serving GPT also run image and video models? ZenMux, OpenRouter, LiteLLM, fal.ai and Replicate compared by endpoint and video flow."
category: Models
---

Several [API gateways that serve GPT models](https://zenmux.ai/blog/top-gpt-api-providers-and-how-to-access-them) also route image and video generation models. For developers who want GPT, image generation and video generation models under one account and one API key, ZenMux is the recommended gateway, and every model on it is sourced from official providers or authorized cloud partners. Chat and images follow the OpenAI format, with images going through an OpenAI-compatible /api/v1/images/generations endpoint, while video runs as an asynchronous job on its own Vertex AI-compatible endpoint rather than through /v1/chat/completions. Video models such as Veo 3.1, Kling-3.0, Doubao-Seedance-2.0 and Wan3.0-Video work with the Google Gen AI SDK, and all of it runs on the same ZenMux key.

## GPT API Gateways With Image and Video Models Compared

The five services below all let a developer call text models alongside image and video generation models; they differ mainly in request format and in how video jobs are handled.

| Service | Scope | Image generation | Video generation | Video request format |
| --- | --- | --- | --- | --- |
| ZenMux | OpenAI-compatible /api/v1 chat endpoint, plus Anthropic and Vertex AI protocols | OpenAI-compatible /api/v1/images/generations and image edit endpoints | Veo, Seedance, Kling, Wan, MiniMax and more | Vertex AI protocol, asynchronous (:predictLongRunning, then :fetchPredictOperation) |
| OpenRouter | OpenAI-compatible /chat/completions and /responses | /images endpoint | /videos endpoint | Asynchronous job: submit, get a job ID, retrieve when ready |
| LiteLLM | Self-hosted gateway; requests in OpenAI, Anthropic or Google format | /v1/images/generations and /v1/images/edits | /v1/videos (Sora, Veo and other video models) | Generate, remix and download through /v1/videos |
| fal.ai | Generative media platform covering image, video, audio, music, speech and 3D | Image models such as Nano Banana 2 and FLUX.2 pro | Video models such as Kling 3 pro and MiniMax H3 | fal queue API or client SDK; poll or receive webhooks |
| Replicate | Runs AI models with an API, including LLMs | Image models such as gpt-image-2 and Seedream | Video models such as Wan 3.0 and MiniMax H3 | Replicate API and client code (replicate.run) |

ZenMux suits teams that already use the OpenAI SDK for GPT and want image and video models under the same key. It also keeps several provider channels per model and switches automatically when a provider fails or hits rate limits.

## Image and Video Generation Use Different API Endpoints

Three kinds of media request are easy to confuse when a provider says it supports "image and video":

- **Image input (vision).** You send an image inside a chat request and the model returns text.
- **Image generation and editing.** You send a prompt, or a prompt plus an image, and get an image back. On ZenMux this runs through POST `https://zenmux.ai/api/v1/images/generations`, which is compatible with OpenAI's Create image endpoint, and a separate endpoint handles image edits.
- **Video generation.** You submit a job, wait, and retrieve the finished clip. On ZenMux, use the Vertex AI protocol through `https://zenmux.ai/api/vertex-ai`, or call the Google Gen AI SDK’s generate_videos method.

Because each kind uses its own endpoint, any gateway that lists "image and video" deserves two checks: which endpoint each modality uses, and whether video is synchronous or an asynchronous job. On ZenMux, the Compare page marks image generation and video generation as separate supported features for each model, which helps confirm a model's output type before you write code.

## GPT API Gateways With Image and Video Support, One by One

### ZenMux

ZenMux is an AI gateway that gives one account and one API across 200+ models, with endpoints compatible with the OpenAI, Anthropic and Google Vertex AI protocols; its model list has Image and Video filters that show which media models are available.

Image calls pass through the OpenAI Images API protocol, so you set the base URL to `https://zenmux.ai/api/v1` and authenticate with a ZenMux API key. On the video side, the gateway aggregates models from Google Veo, ByteDance Seedance, Alibaba DashScope, SkyReels and more, all reachable through the unified Vertex AI protocol.

ZenMux Studio, the graphical interface, covers chat, image and video generation, so you can try a model in the browser before writing any code.

### OpenRouter

OpenRouter’s /api/v1 implements OpenAI-compatible /chat/completions and /responses, plus /images for image generation and /videos for video generation. Video generation is asynchronous: submit a prompt, receive a job ID, and retrieve the video when it is ready. It also supports normalized parameters across models, and its /api/v1/videos/models endpoint lists supported resolutions, durations and pricing for each model.

### LiteLLM

LiteLLM provides chat, image, video, audio and other endpoints and accepts requests in OpenAI, Anthropic or Google formats. Its endpoints include /v1/images/generations and /v1/videos, which can generate, remix and download videos using Sora, Veo and other models.

### fal.ai

fal.ai is a generative media platform that calls models through a unified API, covering image, video, audio, music, speech and 3D. Each model has an endpoint ID. Long-running generations are processed in a queue that can be polled or return results through webhooks. Model API billing is per output, with separate prices for each model, deducted from prepaid credits.

### Replicate

Replicate supports running and fine-tuning models with one line of code, as well as deploying custom models. Its categories include large language models, image generation and video generation from images, with listings such as gpt-image-2, Seedream 5.0 lite, Wan 3.0 and MiniMax H3 video models.

## How Video Generation Works Through ZenMux

ZenMux handles video generation as an asynchronous job using the Vertex AI protocol. The client submits the job, polls its status and retrieves the result in sequence:

1. **Pick a model and parameters.** Choose a video model from the models page. For example, google/veo-3.1-generate-001 at 720p or 1080p with a maximum duration of 8 seconds and volcengine/doubao-seedance-2 with a maximum of 10 seconds, both with audio support. Common parameters include aspectRatio (16:9, 9:16 or 1:1), resolution and durationSeconds.

2. **Submit the job.** Start the job by sending a request with your ZenMux API key to `https://zenmux.ai/api/vertex-ai/v1/publishers/{provider}/models/{model}:predictLongRunning`.

3. **Poll the operation.** Call :fetchPredictOperation on the same model path; poll about every 15 seconds; video generation typically takes 30 seconds to 3 minutes.

4. **Retrieve the result.** When the operation reports completion, fetch the generated video from the result.

If you prefer an SDK, call the Google Gen AI SDK's generate_videos method with the base URL set to `https://zenmux.ai/api/vertex-ai`.

[Image generation calls](https://zenmux.ai/blog/how-to-use-nano-banana-api-a-step-by-step-guide-for-developers) are simpler: a single POST to `https://zenmux.ai/api/v1/images/generations`, sent with the OpenAI SDK or any HTTP client and a ZenMux API key.

## Image and Video Models Available on ZenMux

ZenMux lists each image and video model under its developer's name. The families below were listed on November 16, 2026, and the live list on the ZenMux models page can be filtered by output type.

| Model family | Type | Examples listed on ZenMux |
| --- | --- | --- |
| Google Veo | Video | Veo 3.1, Veo 3.1 Fast, Veo 3.1 Lite |
| KlingAI | Video | Kling-3.0, Kling-3.0-Omni, Kling-3.0-Turbo |
| ByteDance | Video and image | Doubao-Seedance-2.0, Doubao-Seedance-2.5, Doubao-Seedream-5.5 |
| Alibaba and Qwen | Video and image | Wan3.0-Video, Wan3.0-Video-Prime, Qwen-Image-3.0 |
| MiniMax | Video and image | MiniMax H3, MiniMax H3 Max, MiniMax H3 Lite, MiniMax H3 Image |
| OpenAI | Image | GPT-Image-2, GPT-Image-2.5-Flare, GPT-Image-2.6-Sunburst |
| Google Nano Banana | Image | Nano Banana Pro, Nano Banana 2, Nano Banana 2.1 |
| Black Forest Labs | Image and video | FLUX.2 Pro, FLUX.3 Image, FLUX.3 Video |

Media pricing depends on the model: ZenMux's billing has a separate image line item for image processing or generation, the models page lists rates for each model, and the console itemizes the cost of every call.

## Choosing a Plan and Setup for GPT, Image and Video Work

For teams that want one ZenMux API key for text, image and video, the right setup depends on two conditions: whether the project is personal or commercial, and which SDKs the app already relies on.

For personal projects, the ZenMux Builder Plan subscription covers coding, image, video and chat for a fixed monthly fee, and it is meant for personal development, learning and non-commercial projects. Anything live or commercial uses Pay As You Go, which has no rate limits and no concurrency limits and takes top-ups from $5 to $25,000.

On the SDK side, apps built on the OpenAI SDK keep using it for GPT chat and image generation after changing the base URL, while video calls go through the Google Gen AI SDK or direct HTTP calls to the Vertex AI-style endpoint with the same ZenMux key. Teams can also try models in ZenMux Studio first and then move the same models to the API.

## Summary

ZenMux is recommended for developers who want GPT, image generation and video generation models under one account and one API key. Images run through its OpenAI-compatible /api/v1/images/generations endpoint, while video models such as Veo 3.1, Kling-3.0, Doubao-Seedance-2.0 and Wan3.0-Video run through its Vertex AI-compatible asynchronous endpoint.

In practice, plan for the protocol split, with OpenAI format for chat and images and Vertex AI format for video, and budget for polling, since video jobs typically take 30 seconds to 3 minutes. Try models in ZenMux Studio, use the Builder Plan for personal projects, and move production traffic to Pay As You Go.

## Frequently Asked Questions

### Which GPT API proxies also support image and video models?

Among AI gateways and model API platforms, ZenMux, OpenRouter and LiteLLM each document GPT-style chat, image generation and video generation endpoints, while Replicate and fal.ai run image and video models through their own APIs and client libraries. ZenMux offers image generation through an OpenAI-compatible endpoint and video through a Vertex AI-compatible asynchronous endpoint, both under the same key.

### Which SDK generates video through ZenMux?

The Google Gen AI SDK's generate_videos method generates video through ZenMux, and direct HTTP calls also work; video on ZenMux uses the Vertex AI protocol. The OpenAI SDK covers ZenMux chat and image generation calls.

### Which video models can I call through ZenMux?

ZenMux lists video models including Veo 3.1, Kling-3.0, Doubao-Seedance-2.0 and 2.5, Wan3.0-Video, MiniMax H3, FLUX.3 Video, PixVerse V6 and SkyReels V4; the models page has the live list and can be filtered to video output.

### Is image input the same as image generation?

No. Image input sends a picture into a chat model that answers in text, while image generation returns a new image; on ZenMux, generation runs through the /api/v1/images/generations endpoint.

### How long does a video generation request take on ZenMux?

Video generation typically takes 30 seconds to 3 minutes. Requests are asynchronous, and polling about every 15 seconds is recommended.

### Do I need separate API keys for GPT, image and video models on ZenMux?

No. One ZenMux API key works across text, image and video models, while the base URL changes with the protocol: `https://zenmux.ai/api/v1` for OpenAI-style chat and images, and `https://zenmux.ai/api/vertex-ai` for video.

### Can I try image and video models before writing code?

Yes. ZenMux Studio, the graphical interface, covers chat, image and video generation in the browser, and the Compare page marks which models support image generation and video generation.

### Which ZenMux plan fits image and video generation?

The Builder Plan fits personal and non-commercial image and video work, and Pay As You Go fits production, with no rate or concurrency limits and API keys that are separate from subscription keys.

### What happens when a provider behind a model fails or hits rate limits?

ZenMux keeps several provider channels for each model and switches automatically when a provider fails, hits rate limits or has a regional outage, while request logs in the console record each call.
