---
title: "GPT API Gateways with Image and Video Models: 2026 Comparison and Workflow"
slug: gpt-image-video-gateway-workflows
description: "ZenMux lists 12 image and 19 video generation models under one API key. Compare GPT API gateways by model coverage, then run an image-to-video job."
category: Tutorials
---

ZenMux gives GPT apps one API key for chat, image generation and video generation. It lists 12 image generation models, including GPT Image, and 19 video generation models such as Seedance, Kling and Wan. GPT Image runs on an OpenAI-compatible Images endpoint. Video runs as an asynchronous job on the ZenMux native video endpoint or its Vertex AI-compatible video endpoint. The comparison below covers six gateways, and the second half shows one image-to-video job from first frame to downloaded clip.

*Updated December 28, 2026. The counts below include each model ID in the [ZenMux model catalog](https://zenmux.ai/models) with image or video output on that date.*

## TL;DR

- ZenMux lists GPT Image models next to video models from Seedance, Kling, Wan, MiniMax, PixVerse and FLUX in one model catalog.
- OpenRouter, fal, Replicate and Vercel AI Gateway also list GPT Image and several video model families, each through its own API.
- LiteLLM is a proxy the team runs itself, and its docs list the image and video providers it can route to.
- On ZenMux, a GPT Image still goes straight into a Seedance 2.0 request as the first frame, and the job ID returned at submission tracks the render.

## GPT API Gateways and Aggregators with Image and Video Models Compared

ZenMux puts GPT Image and its video models on one account, so a GPT product can add image and video without opening a second one. For the other gateways, the table lists only the image and video model families that ZenMux also offers, so each row can be compared like for like. The ZenMux row gives totals and examples. The other rows show selected model families.

| Gateway | Image generation models (families also on ZenMux) | Video generation models (families also on ZenMux) | API format for image and video |
| --- | --- | --- | --- |
| ZenMux | 12 models including GPT Image 1.5, 2, 2.5 and 2.6, MiniMax H3 Image, LLaDA-Image, Muse Image and Grok Imagine Image | 19 models including Seedance 2.0, 2.5 and 2.6, Kling 4.0 and 4.5 Preview, Wan 3.0, HappyWan, MiniMax H3, PixVerse V6 and FLUX.3 Video | OpenAI Images (`POST /api/v1/images/generations`); native video (`POST /api/v1/videos`), docs list Seedance 2.0; Vertex AI-compatible video, guide examples include Seedance |
| OpenRouter | GPT Image 2, 2.5 and 2.6 | Seedance 2.0 and 2.5, Wan 3.0 | Image API (`POST /api/v1/images`); asynchronous video API (`POST /api/v1/videos`) |
| Vercel AI Gateway | GPT Image 2, 2.5 and 2.6, MiniMax H3 Image | Seedance 2.0 and 2.5, Kling 3.0, Wan 3.0, MiniMax H3 | Images through the AI SDK, TanStack AI or Chat Completions; video through the AI SDK `experimental_generateVideo` function |
| fal | GPT Image 2, 2.5 and 2.6 | Kling 3 and 4, Seedance 2.0 and 2.5, Wan 3.0, MiniMax H3, PixVerse V6 | One endpoint per model; Async Queue API on `queue.fal.run` |
| Replicate | GPT Image 2 and 2.6 | Kling 3 and 4, Seedance 2.0, Wan 3, PixVerse V6 Max | Predictions API (`POST /v1/predictions`) |
| LiteLLM | Image providers listed include OpenAI and Azure | Video providers listed include MiniMax, DashScope and Volcengine | Proxy endpoints `/v1/images/generations` and `/videos`, following the OpenAI Video Generation API specification |

Three ZenMux features matter for this setup:

1. **One API key for text, image and video.** A ZenMux Pay As You Go API key defaults to all models, so one key has access to GPT text, GPT Image and video models.
2. **One account balance.** Pay As You Go draws all API usage from one prepaid balance, where 1 credit equals $1 of usage. Image and video jobs sit on the same bill as chat calls.
3. **A direct handoff from image to video.** GPT Image models on ZenMux always return base64 images. That output becomes a data URI for the `first_frame` field of a Seedance 2.0 request.

For a broader roundup of plans and setup, see [GPT API gateways that support image and video generation models](https://zenmux.ai/blog/gpt-api-gateways-image-video-models).

## Image and Video Generation Models on ZenMux

ZenMux groups its image and video generation models by billing unit, and each model page lists the current rates. The ZenMux model catalog lists 200+ models in total. The families below come from the ZenMux model list.

- **GPT Image models:** `openai/gpt-image-1.5`, `openai/gpt-image-2`, and the Flare and Sunburst versions of GPT Image 2.5 and 2.6. GPT Image 2 and later list per-million-token input rates.
- **Other image models:** MiniMax H3 Image and H3 Image Highspeed, inclusionAI LLaDA-Image and LLaDA-Image-Turbo, Meta Muse Image 1.0 and xAI Grok Imagine Image 2.0.
- **Seedance video models:** `bytedance/doubao-seedance-2.0`, `bytedance/doubao-seedance-2.5`, `bytedance/doubao-seedance-2.5-flash`, `bytedance/doubao-seedance-2.6` and `bytedance/doubao-seedance-2.6-flash`, priced per million tokens.
- **Kling video models:** Kling 4.0, 4.0 Flash and 4.5 Preview, priced per second of video.
- **Wan video models:** Wan 3.0 Video, Wan 3.0 Video Prime, HappyWan and HappyWan Prime, priced per second.
- **MiniMax, PixVerse and FLUX video models:** MiniMax H3, H3 Lite, H3 Max and H3 Highspeed, PixVerse C1 and V6, and FLUX.3 Video, priced per second.

Video rates on ZenMux vary by resolution and by whether audio is generated. The [Seedance 2.0 model page](https://zenmux.ai/bytedance/doubao-seedance-2.0) shows how one model lists separate tiers.

## Video Job Handling at OpenRouter, Vercel AI Gateway, fal, Replicate and LiteLLM

Each gateway in the table runs video as an asynchronous job, and the job details differ by API. These notes summarize each official doc.

### OpenRouter Video Generation API

OpenRouter sends video requests to `POST /api/v1/videos` without a messages array. Image-to-video uses `frame_images` entries with the role `first_frame` or `last_frame`. The app polls until the job is `completed`, then downloads the file from `unsigned_urls`.

### Vercel AI Gateway Video Generation

Vercel AI Gateway tags video models by capability, such as `t2v`, `i2v` and `r2v`, and shows the tags through its `/v1/models` endpoint. Its docs list AI SDK 6 or later for video generation.

### fal Async Queue API

fal accepts requests on `queue.fal.run`, where each request enters a persistent queue. The app polls or streams the status through `IN_QUEUE`, `IN_PROGRESS` and `COMPLETED`, then fetches the result. A webhook can deliver the result instead.

### Replicate Predictions

Replicate records each model run as a prediction, which starts in the `starting` state. Sync mode waits 60 seconds by default, and a webhook can report completion instead.

### LiteLLM Proxy

LiteLLM runs as a proxy from the team's own `config.yaml` and provider keys. Its `/videos` docs list cost tracking, fallbacks and load balancing, with separate calls for video status and video content.

## ZenMux Image-to-Video Workflow with Seedance 2.0

The ZenMux image-to-video flow has four steps: generate the still, submit it as `first_frame`, poll the job, then download the clip. The example uses Seedance 2.0 on the [native video endpoint](https://zenmux.ai/docs/api/zenmux/generate-videos-native.html), the model that endpoint's docs list. A shop needs a five-second push-in on an approved product image, a blue kettle on a white counter. The commands use Bash, curl and jq on the server, with `ZENMUX_API_KEY` set in the environment.

### First Frame from a GPT Image Model

The [ZenMux image API](https://zenmux.ai/docs/api/openai/generate-an-image.html) is compatible with OpenAI's Create image endpoint. It returns GPT Image output as base64 in `b64_json`, with PNG as the default format. The block writes the first frame to `first_frame.txt`, either as an HTTPS URL or as a data URI.

```bash
# Option A: the approved image already has an HTTPS URL
printf '%s' "https://example.com/approved-kettle.png" > first_frame.txt

# Option B: generate the still with a GPT image model
jq -n '{
  model: "openai/gpt-image-2",
  prompt: "A blue kettle on a white counter, handle to the right, plain background",
  size: "1536x864"
}' > image-request.json

curl --fail --silent --show-error https://zenmux.ai/api/v1/images/generations \
  -H "Authorization: Bearer ${ZENMUX_API_KEY:?Set ZENMUX_API_KEY}" \
  -H 'Content-Type: application/json' \
  --data-binary @image-request.json -o image.json &&
jq -jer '.data[0].b64_json | strings | "data:image/png;base64," + .' image.json > first_frame.txt
```

### Video Request with the First Frame

ZenMux treats an image item with the role `first_frame` as the opening shot, while `reference_image` gives visual guidance only. The prompt describes the motion, and the image fixes the product and camera angle.

```bash
jq -n --rawfile frame first_frame.txt '{
  model: "bytedance/doubao-seedance-2.0",
  content: [
    {type: "image_url", role: "first_frame", image_url: {url: $frame}},
    {type: "text", text: "Slowly move the camera toward the kettle. Keep the kettle still."}
  ],
  duration: 5,
  resolution: "720p"
}' > request.json

curl --fail --silent --show-error https://zenmux.ai/api/v1/videos \
  -H "Authorization: Bearer ${ZENMUX_API_KEY:?Set ZENMUX_API_KEY}" \
  -H 'Content-Type: application/json' \
  --data-binary @request.json -o submitted.json
```

A successful submission returns an `id`. Store it on the server with the source image before telling the user the job started. If the browser closes, the app reads the saved ID instead of submitting again, which avoids a second billable render. If the connection drops before the ID arrives, record the submission time and check that attempt before sending another POST.

### Job Status Checks

ZenMux keeps the job record from submission, so a status check works right after the POST and after a worker restart. The native video docs recommend polling every 15 seconds and note that generation usually takes 30 seconds to 3 minutes.

```bash
job_id=$(jq -er '.id | strings | select(length > 0) | @uri' submitted.json) &&
curl --fail --silent --show-error \
  -H "Authorization: Bearer ${ZENMUX_API_KEY:?Set ZENMUX_API_KEY}" \
  "https://zenmux.ai/api/v1/videos/$job_id" -o status.tmp &&
jq -e --slurpfile job submitted.json '.id == $job[0].id' status.tmp >/dev/null &&
mv status.tmp status.json &&
jq -r '.status' status.json
```

For `queued` or `running`, check again later. For `failed`, stop and read the returned `error`. A 404 means the job ID is unknown or expired, so mark that attempt expired instead of polling again.

### Clip Download and Review

A `succeeded` response carries the file link in `content.video_url`. Download it while the link is live, then compare the opening shot with the approved image.

```bash
clip_url=$(jq -er 'select(.status == "succeeded") |
  .content.video_url | strings | select(startswith("https://"))' status.json) &&
curl --fail --silent --show-error --location \
  --proto '=https' --proto-redir '=https' "$clip_url" -o kettle.tmp &&
mv kettle.tmp kettle.mp4
```

A `succeeded` status means generation finished, not that the shop accepted the clip. Count the clip as delivered after the file is saved and the shot passes review.

ZenMux also accepts image-to-video through its [Vertex AI-compatible video endpoint](https://zenmux.ai/docs/guide/advanced/video-generation.html), where the starting frame is sent as image bytes through the Google Gen AI SDK.

## Cost per Finished Clip on ZenMux

ZenMux bills each model in the unit its model page lists. Campaign cost adds up per-token and per-second charges. Seedance models are priced per million tokens, while Kling, Wan, MiniMax, PixVerse and FLUX video models are priced per second.

```text
Cost per delivered clip =
  (every billed still + every billed render + text-planning calls)
  ÷ clips accepted for delivery

Per-second video model:  render cost = billed seconds × per-second rate
Per-token video model:   render cost = billed tokens ÷ 1,000,000 × per-million rate
GPT image model:         still cost  = billed tokens ÷ 1,000,000 × per-million rate
```

Rejected stills and repeat renders belong in the numerator when they were billed. A deliberate replacement render is a new attempt under the same clip, so both attempts count toward that product shot. Compare video rates at the same resolution and audio setting.

## Summary

A GPT app can add image and video generation on ZenMux without a second account. It lists 12 image generation models, including GPT Image 1.5 to 2.6, and 19 video generation models from Seedance, Kling, Wan, MiniMax, PixVerse and FLUX. All usage, from chat calls to video renders, draws from one prepaid balance. Video runs as an asynchronous job, and the saved job ID lets a worker resume after a restart. Cost per clip equals all billed stills and renders divided by the clips accepted for delivery.

## Frequently Asked Questions

### Which GPT API gateways support both image and video generation models?

ZenMux, OpenRouter, Vercel AI Gateway, fal and Replicate each list GPT Image together with video models such as Seedance and Kling. LiteLLM lists image and video providers that a self-run proxy can route to.

### How many image and video generation models does ZenMux list?

ZenMux lists 12 image generation models and 19 video generation models. The full model catalog lists 200+ models across text, image and video. Each model page shows its billing unit and current rates.

### Which API format does ZenMux use for image and video?

ZenMux uses the OpenAI Images format for image generation at `POST /api/v1/images/generations`. Video runs on the native endpoint `POST /api/v1/videos` or on the Vertex AI-compatible video endpoint. Chat requests keep the OpenAI-compatible format.

### What does one ZenMux API key cover for GPT text, image and video?

One Pay As You Go key covers all three. The key defaults to all models, and the app sends each operation to its own endpoint. All usage draws from the same prepaid balance.

### What format do GPT Image models return on ZenMux?

GPT Image models on ZenMux always return base64 images in `b64_json`. Wrapping the value as a `data:image/png;base64,` URI makes it usable as the `first_frame` URL. PNG is the default output format, which matches that URI type.

### How often should a ZenMux video job be polled?

The ZenMux native video docs recommend polling every 15 seconds. Generation usually takes 30 seconds to 3 minutes. A 404 on the status call means the job ID is unknown or expired, so polling stops there.

### When does a generated video count as delivered?

A video counts as delivered after the file is downloaded and the shot passes review. A `succeeded` status means only that generation finished. Rejected clips still count toward cost when they were billed.
