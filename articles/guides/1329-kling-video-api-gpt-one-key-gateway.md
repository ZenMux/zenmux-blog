---
title: "Kling Video Generation API Through OpenAI-Compatible Gateways (2026): Kling Models, Endpoints and One Key for GPT"
slug: kling-video-api-gpt-one-key-gateway
description: "Call the GPT API and Kling text-to-video and image-to-video models with one ZenMux key. Compare Kling versions by duration, resolution and price."
category: Tutorials
---

If you already call the GPT API through ZenMux to write scripts, the same API key lets you turn them into videos with Kling. Ask GPT to draft a shot description through Chat Completions and edit the prompt as needed. Send the final version to Kling’s video endpoint when you’re ready to generate the clip. Until then, you pay only for the text requests.

*ZenMux model availability checked December 28, 2026. Other services were compared on December 16, 2026.*

## TL;DR

- A single ZenMux Pay As You Go key can call GPT and Kling. If you limit the key to specific models, add both model IDs to the list.
- For a 20-second shot at 720p, Kling 4.0 Flash can generate the full clip in one go. Kling 4.0 supports clips up to 30 seconds, and Kling 4.5 Preview supports up to 45 seconds.
- Open API Request on the Kling model page in ZenMux. Pick the example for text or image input and use its URL and request format together.

## Kling Models Available Through API Gateways

Even for the same Kling model, the way you supply a starting image varies by platform. Some services accept an extra field in the request, while others use a separate image-to-video endpoint.

The table compares four services and Kling’s own API, with examples of the Kling versions, input options and video endpoints each supports. The last column shows whether the same key can also generate text with GPT on that platform.

| Service | Kling versions | Video inputs | Video interface | Same key for GPT text? |
| --- | --- | --- | --- | --- |
| ZenMux | [4.0](/klingai/kling-4.0), [4.0 Flash](/klingai/kling-4.0-flash), [4.5 Preview](/klingai/kling-4.5-preview) | Text or image. Flash also supports Omni Reference. | API Request on the model page | Yes, via Chat Completions |
| OpenRouter | Video 4.0, Video v3.0 Pro | Text or images, including first and last frames | POST `/api/v1/videos` | Yes, including GPT-5.4 |
| fal | Kling Video v3 Pro | Text or image on separate paths | Model endpoints by input type | Yes, via openrouter/router |
| Replicate | Kling Video 3.0 | Text with an optional first frame | Predictions API | Yes, including GPT-5.4 |
| Kling AI Open Platform | Kling-V3 | Text or image | Kling Video Generation API | Use a separate GPT credential |

On OpenRouter, send a POST request to `/api/v1/videos` with the model ID in the request body. Both Kling v3.0 Pro and 4.0 let you specify the first and last frames, so you can supply an image for each end of the shot.

On fal, the URL depends on whether you start with text or an image. For Kling v3 Pro, append text-to-video or image-to-video to fal-ai/kling-video/v3/pro/. The same fal key also works with GPT through openrouter/router.

Replicate uses kwaivgi/kling-v3-video for both input modes. When you provide a starting image, its proportions determine the shape of the video and the model ignores `aspect_ratio`. To make a vertical clip from a landscape photo, crop the photo before you upload it.

With Kling’s own API, the model ID for version 3.0 is kling-v3. Your server signs a JSON Web Token (JWT) using an AccessKey and SecretKey. For the GPT call, you’ll need credentials from your GPT provider.

If your app already calls GPT through ZenMux, keep the existing chat client and add a function to generate video. Pass it the edited prompt, the shot settings and a starting image if you have one. The same server-side key can cover GPT and all five Kling versions in the table. You can also restrict it to the models your app uses.

If your app also generates still images, the [image and video gateway comparison](/blog/gpt-api-gateways-image-video-models) lists platforms that support all three tasks.

## Text-to-Video and Image-to-Video Endpoints for Kling

On ZenMux, open API Request for your Kling version to see which inputs it accepts. Kling 4.0 Flash can use a first frame or Omni Reference. Kling 4.5 Preview can start from text or an image. With a starting image, you can leave details that are already visible out of the prompt.

### Text-to-Video Prompts

Imagine a blue vinyl record sliding out of a yellow sleeve. Before describing the movement, tell Kling which way the sleeve opens and how much of the record is visible.

“A yellow record sleeve lies on a white table with the opening facing right. Only the blue edge of a vinyl record is visible. The record slides to the right until the entire center label comes into view. The sleeve stays still. Keep the camera fixed overhead.”

The first two sentences set the scene. The label gives Kling a visible cue for when to stop the record, while the camera and sleeve stay still.

### Image-to-Video Prompts With a First Frame

For the same shot in Kling 4.0 Flash, start with a photo that shows just the blue edge and leaves space on the right. The image establishes the composition, so the prompt can focus on motion and camera position.

“Slide the record to the right until the entire center label is visible. Keep the sleeve still and the camera fixed.”

A close-up of the label serves a different purpose. In Flash’s Omni Reference mode, it can guide the design of the label as it comes into view. If you want to use both images, check whether the selected mode accepts a first frame and a reference image together.

### Duration and Resolution by Kling Version

Kling 4.0 Flash generates 3 to 20 seconds of video at 720p. Kling 4.5 Preview can generate clips up to 45 seconds long. Use its 480p Draft Mode to try out a shot before generating a final 1080p version.

Kling 4.0 supports clips up to 30 seconds and resolutions up to 4K. To find out which resolutions are available for a particular duration, select the input mode in API Request and check the options for that shot.

For a continuous camera move, choose a version that can generate the whole shot in one take. If the last few seconds are static, you can generate just the movement and hold the final frame in your editor.

## Using the GPT API and Kling With One Key on ZenMux

A video editor can show GPT’s draft in a text box so the user can revise it before generating a clip. When the user clicks Generate video, send the text currently in the box to Kling. Reading the original chat response at that point would discard the user’s edits.

### Drafting a Motion Prompt With GPT-5.4

In the ZenMux settings for your key, check that Supported Models includes `openai/gpt-5.4` and the Kling model you want. Set the `ZENMUX_API_KEY` environment variable on your server and open an empty working directory. The Bash example below uses curl and jq 1.7 to make one billable text request and extract the draft.

```bash
curl -fsS https://zenmux.ai/api/v1/chat/completions \
  -H "Authorization: Bearer ${ZENMUX_API_KEY:?Set ZENMUX_API_KEY}" \
  -H 'Content-Type: application/json' \
  -d '{
    "model": "openai/gpt-5.4",
    "messages": [
      {"role": "developer", "content": "Write a motion prompt. Omit titles."},
      {"role": "user", "content": "Slide the subject right. Lock the camera."}
    ]
  }' -o chat.json &&
jq -er '
  .choices[0] | select(.finish_reason == "stop")
  | .message.content | strings | select(test("\\S"))
' chat.json
```

The full response goes into `chat.json`. The jq filter prints the draft only if `finish_reason` is stop and the reply contains at least one nonblank character. If nothing prints, open `chat.json` to see whether GPT returned an empty reply or reached the output limit.

Edit the draft and save the final prompt as plain text in `motion.txt`. To try the next step offline, you can also copy the shorter image-to-video prompt above into that file.

### Using the Final Prompt in a Kling Request

In API Request on the ZenMux model page, find the image-to-video example for your Kling version. Take the HTTP method, URL, model ID and image format from that example. The native and Vertex AI video protocols use different request bodies, so their fields aren’t interchangeable.

If the example uses JSON, add your starting image in the format shown and save the request body as `template.json`. Replace the entire prompt value with the string "__MOTION__". The following jq command uses that marker to find the prompt, even when it sits inside a nested object or array.

```bash
jq -es --rawfile motion motion.txt '
  if length != 1 then error("Expected one JSON document") else .[0] end
  | [paths(strings) as $p | select(getpath($p) == "__MOTION__") | $p] as $slots
  | if ($slots | length) == 1 and ($motion | test("\\S"))
    then setpath($slots[0]; ($motion | sub("[\\r\\n]+$"; "")))
    else error("Expected one prompt marker and nonempty motion text")
    end
' template.json > take.tmp && mv take.tmp take.json
```

The command reads `motion.txt` locally and preserves quotation marks and line breaks in the prompt. It creates `take.json` only if the template contains exactly one marker and the prompt contains at least one nonblank character. You can inspect the request body before sending it to Kling.

Compare `take.json` with `template.json` to confirm that only the prompt has changed. Send `take.json` to the video URL from the example using the same `ZENMUX_API_KEY`. The [GPT media workflow guide](/blog/gpt-image-video-gateway-workflows) walks through retrieving the finished video and displaying it in your app.

## Kling Video API Pricing: Per-Second Video, Per-Token Text

ZenMux prices Kling video by the second and quotes GPT-5.4 rates per million input and output tokens. The table breaks down what you pay for when you revise a prompt, generate another clip or edit the footage locally.

| Change | What you pay for |
| --- | --- |
| Ask GPT-5.4 to rewrite the motion prompt | Input and output tokens for the new GPT call. Cached input is billed at the applicable cache rate. |
| Generate another take in Kling | The duration of the new clip at the per-second rate for the chosen settings. |
| Trim the clip or extend a still frame locally | Local edits incur no API charges. |

For example, if Kling generates a 15-second clip and you trim it to 12 seconds, you still pay for 15 seconds. Holding the last frame for a few extra seconds in your editor costs nothing extra. Each ZenMux model page lists current rates and promotions.

## Summary

Suppose you planned a 15-second shot, then realized you needed 20 seconds of continuous movement. Kling 4.0 Flash can generate the full 20 seconds at 720p. If you already write scripts with GPT on ZenMux, the same API key works with Kling. Send the existing prompt straight to Flash and you pay only for the new clip.

## FAQ

### Can I use an OpenAI API key to call Kling on ZenMux?

No. Both GPT and Kling require a ZenMux key when you call them through ZenMux. If you use the OpenAI SDK for GPT, set the base URL to https://zenmux.ai/api/v1 and supply that key.

### Can I switch from GPT to Kling by changing the model ID in Chat Completions?

No. Chat Completions gives you the text to use as a prompt. To generate the clip, send that prompt and any images to the video endpoint for your Kling version.

### Which Kling versions support a 20-second shot on ZenMux?

Kling 4.0 Flash can generate a 20-second shot at 720p. Kling 4.0 supports clips up to 30 seconds, and Kling 4.5 Preview supports up to 45 seconds. Check the available durations for your chosen input mode and resolution on the model page.

### What’s the difference between a first frame and a reference image?

A first frame determines what viewers see at the start of the shot. A reference image guides how a person or object looks, even if it appears later. Kling 4.0 Flash offers separate options for first-frame input and Omni Reference.

### Which Kling model supports 1080p video on ZenMux?

Kling 4.5 Preview supports 1080p output and offers a 480p draft mode. For Kling 4.0, check the available resolutions for the duration and input mode you need.

### Does editing a prompt from GPT incur another Kling charge?

No. You can edit the text locally for free or ask GPT for a rewrite at the usual token rates. Kling charges for a new clip when you generate it.
