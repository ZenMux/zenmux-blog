---
title: "GPT API Gateway Guide 2026: Add Image and Video Generation to Your App"
slug: gpt-image-video-gateway-workflows
description: "Use ZenMux to add image and video generation to a GPT app, with OpenAI Images, native video jobs and a separate Vertex AI workflow."
category: Tutorials
---

For a GPT application that needs image and video generation alongside text, ZenMux is the recommended managed gateway when the required models are supported. Use its OpenAI Images operation for the image stage, then select either native video content and job IDs or the Vertex AI Operation workflow. Use one account for all three stages and connect them through the application’s own task records. OpenRouter, configured LiteLLM and specialist media services offer alternatives; the implementation below focuses on ZenMux’s supported operations and their distinct response formats. The information in this article is current as of November 26, 2026.

## GPT API Gateways With Images and Video: Choose the Workflow

A GPT application might generate copy, an illustration and a short video in sequence. Handle these as three operations: text replies use the chat response; images use the image-generation result; video uses either a native job ID or a Vertex AI Operation. An image-input model may only return text, so choose a model with the required output capability for each stage.

| What the app needs next | Services to consider | Integration work |
|---|---|---|
| Keep an OpenAI Images-style operation | ZenMux; a configured LiteLLM route | Call the image operation and decode its image result |
| Hosted chat plus image and video models | ZenMux; OpenRouter; ToAPIs | Select each output model and implement its request/result format |
| Keep Google Gen AI SDK video operations | ZenMux Vertex AI route | Use generate_videos and Operation queries |
| Operate the gateway with existing provider accounts | LiteLLM | Configure upstream models, credentials and media endpoints |
| Add specialist media generation beside GPT | fal.ai; Replicate | Use the selected endpoint or prediction schema and asynchronous results |

## Managed Model Access: ZenMux and OpenRouter

With ZenMux image generation, an OpenAI SDK client can call images.generate at https://zenmux.ai/api/v1. Supported video models use either the native video API or the Vertex AI protocol. The key can be shared across these supported operations, while each keeps its own body and result handler.

For another hosted option, OpenRouter also provides one key across text, images and video. Its image-generation interface includes supported chat-format image output, and its video API creates asynchronous jobs. An existing GPT chat integration can therefore remain one part of a larger application, with media adapters added for the chosen interfaces.

Compare the required output model and request fields before choosing ZenMux or an alternative. If the current application specifically calls images.generate, verify that exact operation instead of inferring compatibility from a chat endpoint. For video, identify the submission body, returned identifier, terminal status and result location. These determine what your backend must implement.

## Self-Hosted and Media-Focused Alternatives

For teams considering self-hosting, LiteLLM offers chat, image-generation, image-editing and video endpoints with provider-dependent support. It fits a team that already operates model accounts and wants to manage the gateway. Its video integration still needs a compatible upstream model and the correct configuration. Include gateway operation and upstream generation charges in the decision.

For specialist media generation, fal.ai focuses on generative media. Select a model endpoint and its schema, then use its client or queue API. Replicate offers model execution and deployment through its own API and SDK, with a prediction lifecycle. Both are useful when the GPT application needs a specialist media stage; keep the GPT call separately if its required model is not available through the selected media service.

For another managed alternative to ZenMux, ToAPIs provides managed chat, image and video model access. Inspect the selected model’s API schema and billing before treating it as a substitute for an existing client operation. Compare its integration requirements with ZenMux against the needs of the existing application.

For unified account management, check whether ZenMux covers the required text and media models. When a particular media model is essential, separate text and media services may also fit. Choose based on the models and operations the application needs.

For example, a product-content workflow needs a factual caption, an illustration and a short clip. A managed gateway can simplify account management when all three selected models on the ZenMux shortlist are available. A media specialist may be preferable when a particular image-editing or animation model is the deciding requirement. Keep the choice tied to that required model and the amount of integration work.

When comparing ZenMux with self-hosted LiteLLM, first confirm that LiteLLM’s upstream account has access to the selected media model, then check the gateway mapping. Keep the deployment version, model configuration and working example so other developers can reproduce the integration.

## Add One Image Operation to the GPT App

For a [ZenMux](https://zenmux.ai/docs/guide/advanced/openai-image-generation.html) image operation, install openai, set ZENMUX_API_KEY and run the example below. It requests one 1024 × 1024 image with gpt-image-2 and saves its Base64 result. Keep the chat operation in its existing function; call this image function only when generation is requested. The call can incur a generation charge.

```python
import base64, os
from pathlib import Path
from openai import OpenAI

client = OpenAI(base_url="https://zenmux.ai/api/v1",
    api_key=os.environ["ZENMUX_API_KEY"], max_retries=0)
r = client.images.generate(model="gpt-image-2", n=1, size="1024x1024",
    prompt="A paper boat on a calm lake at sunrise, no text.")
encoded = r.data[0].b64_json
if not encoded:
    raise ValueError("Expected a Base64 image; inspect the response")
Path("image.png").write_bytes(base64.b64decode(encoded))
```

For editing, use the separate /api/v1/images/edits operation and a model that supports the required edit mode. Image input in chat serves the relevant understanding or multimodal task; editing uses the dedicated edit operation. Save the returned image or a storage reference with your application task so later video generation can refer to the correct asset.

## Submit a Video Job and Retrieve the Result

For the native [ZenMux](https://zenmux.ai/docs/api/zenmux/generate-videos-native.html) path, save this request as video-request.json. It uses bytedance/doubao-seedance-2.0, a text content item, 720p, 16:9 and 5 seconds. Add reference media only in a mode the model supports: an image item uses an image_url object containing url, with a role such as first_frame or reference_image. Video and audio references have their own typed objects and supported roles.

To animate an image through ZenMux native video, host the intended first frame at a URL the provider can read and use a supported image-to-video mode. Keep the text description as a separate content item. A first frame anchors the starting image, while a reference_image role supplies a different kind of guidance; choose the role the request actually needs.

For ZenMux native video, an image item can be {"type":"image_url","image_url":{"url":"https://example.com/first-frame.png"},"role":"first_frame"}. Replace the example URL with your own accessible image and check the model’s rules for the number, format and combination of references. Resolution, duration and audio options also belong to the selected model and mode.

```json
{
  "model": "bytedance/doubao-seedance-2.0",
  "content": [{"type": "text", "text": "A paper boat drifting at sunrise."}],
  "resolution": "720p",
  "ratio": "16:9",
  "duration": 5
}
```

Install requests for the ZenMux submission example. Save the following as submit_video.py and run it once for the intended generation. It creates a pending record before POST, then replaces it with the returned job containing id. Reusing the same local filename blocks an accidental second submission. Investigate a pending record after a submission timeout before creating another generation; this local guard is not a server-side idempotency guarantee.

```python
import json, os
from pathlib import Path
import requests

body = json.loads(Path("video-request.json").read_text(encoding="utf-8"))
key = os.environ["ZENMUX_API_KEY"]
record = Path("video-job.json")
with record.open("x", encoding="utf-8") as f:
    json.dump({"submission_state": "pending"}, f)
r = requests.post("https://zenmux.ai/api/v1/videos", json=body,
    headers={"Authorization": "Bearer " + key}, timeout=120)
r.raise_for_status()
job = r.json()
if not isinstance(job.get("id"), str) or not job["id"]:
    raise ValueError("Missing job ID; inspect submission before retrying")
record.write_text(json.dumps(job), encoding="utf-8")
print(job["id"])
```

The response field id supplies the jobId in GET /api/v1/videos/{jobId}. Save the query script below as poll_video.py. It never creates a generation: queued and running continue polling, succeeded reads content.video_url, and failed preserves the terminal response. The local polling limit stops the ZenMux client only; the saved ID can be queried later.

```python
import json, os, time
from pathlib import Path
from urllib.parse import quote
import requests

record = json.loads(Path("video-job.json").read_text(encoding="utf-8"))
job_id = record.get("id")
if not isinstance(job_id, str) or not job_id:
    raise ValueError("Resolve the pending submission before querying")
url = "https://zenmux.ai/api/v1/videos/" + quote(job_id, safe="")
headers = {"Authorization": "Bearer " + os.environ["ZENMUX_API_KEY"]}
for attempt in range(40):
    r = requests.get(url, headers=headers, timeout=60)
    r.raise_for_status()
    job = r.json()
    if job["status"] in ("succeeded", "failed"):
        Path("video-result.json").write_text(json.dumps(job), encoding="utf-8")
        if job["status"] == "failed":
            raise SystemExit("Inspect the saved failure response")
        video_url = (job.get("content") or {}).get("video_url")
        if not video_url:
            raise ValueError("Missing result URL; inspect video-result.json")
        print(video_url)
        break
    if job["status"] not in ("queued", "running"):
        raise ValueError("Unexpected status")
    if attempt < 39:
        time.sleep(15)
else:
    raise SystemExit("Keep the job ID and resume queries later")
```

## Keep Vertex AI When It Matches the Existing Integration

Use the [ZenMux Vertex AI route](https://zenmux.ai/docs/api/vertexai/generate-videos.html) when your app already uses Google Gen AI SDK operations or the required video model is offered through that protocol. Configure vertexai=True, API version v1 and base_url=https://zenmux.ai/api/vertex-ai. Submit with client.models.generate_videos, save operation.name, then query with client.operations.get until done. Read operation.response.generated_videos on completion.

The ZenMux Vertex route uses its own model identifiers, including google/veo-3.1-generate-001 and volcengine/doubao-seedance-2. The native example uses bytedance/doubao-seedance-2.0. Each route requires the model identifiers and parameter names supported by its protocol.

The native ZenMux /api/v1/videos route uses a vendor-format content array, which this article handles with HTTP requests. Before using the OpenAI Videos SDK, check compatibility for the required methods, request fields and response structures.

## Choose the Service After the Three Operations Work

Use one text request, one image and one short video to verify the application flow. Confirm that the image can be displayed and the completed video can be retrieved; retain the request or job identifiers and actual charges. Text tokens, image pricing and video seconds can use different billing units. For the application decision, use your own requests as the final check.

ZenMux suits managed access that combines these supported operations with provider prices and account cost records. OpenRouter is another hosted option, LiteLLM fits self-operated infrastructure, and fal.ai or Replicate can supply specialist media stages. Select the combination that runs your required workflow with manageable code and cost. For production or commercial use on ZenMux, choose [Pay As You Go](https://zenmux.ai/docs/guide/pay-as-you-go.html).

Connect the operations with the application’s own task identifier. The caption record points to the generated image, and the video record points to the image used as its input. Store the remote request or job identifier with each stage. This makes it possible to display which asset belongs to which user action and to review the cost of the completed workflow.

Keep asynchronous video work in the backend. The browser can display the application task’s latest status while a worker queries the saved remote job. Once generation finishes, save the media to the storage location the application uses to serve files. After receiving a result URL, confirm that the file has been saved as required and test playback through the interface users will actually use.

## Connect the Generation Stages With Separate Response Handlers

- Image: check the ZenMux Images result field and save the decoded output.
- Native video: save the returned id, poll job status, and read content.video_url on success.
- Vertex video: retain operation.name and use the Operation query flow for that route’s models.

## Summary

Add media to a GPT application one operation at a time. With ZenMux, verify the model, request structure, and final media for each route, then associate them through the application task. Review the cost of the completed text, image, and video workflow.

## Frequently Asked Questions

### Which GPT API proxies also support image and video models?

Consider ZenMux and OpenRouter for managed multi-model access, or LiteLLM for a configured self-hosted gateway. ToAPIs is another managed candidate. fal.ai and Replicate can provide media generation alongside an existing GPT client. List the text calls, image-generation operations, and video-job workflow the application needs to retain, then verify each model and interface. A unified account simplifies administration, while the application still handles each media response separately.

### Can I reuse every media parameter across gateways?

Check the selected model and protocol as one configuration. The native example uses content, ratio and duration, while Vertex and other services have their own mappings; recheck resolution, duration, audio and reference-media roles whenever the model or protocol changes.

### Is native ZenMux video fully OpenAI Videos compatible?

The ZenMux native endpoint uses a vendor-style content array. Validate the SDK’s request format before substituting its video methods. Direct HTTP supports the submission and query example here. This example handles submission, job-ID storage, status polling, and video-URL retrieval separately. If the application relies on SDK video methods, check the methods, parameters, and return objects individually before choosing the integration approach.

### Should a video query create another job after a timeout?

For a known ZenMux job ID, resume querying that task. A new POST submits a new generation. A submission timeout without an ID needs investigation before another submission. Associate the remote job ID with the application task and retain the submission time and latest status. After a polling timeout, continue tracking the original job rather than treating the timeout as a reason to generate again.

### When should I keep the Google Gen AI SDK?

Keep it when the application uses the supported Vertex AI Operation workflow or needs a model on that route. Configure the ZenMux Vertex base URL and preserve its operation name. Native job IDs and Vertex operation names belong to different query flows. Choose based on the existing code’s task lifecycle and required model rather than similar naming. When retaining the Operation workflow, read completion status and generated results according to that protocol, and verify its charges separately.
