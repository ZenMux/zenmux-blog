---
title: "Text-to-Speech Models in 2026: How to Compare and Choose"
slug: "text-to-speech-models"
description: "Compare text-to-speech models by naturalness, latency, languages and price. See the nine TTS models on ZenMux and how to test them."
category: Models
---

The best text-to-speech model is the one that sounds right on your own scripts, in your languages, at a latency and price your product can afford. No public ranking can tell you that. A ranking shortlists; a listening test on your own text decides. This guide covers how to compare TTS models, which nine text-to-speech models are on ZenMux today, and how to test them side by side through one API.

## Key takeaways

- A TTS model turns text into audio. It runs either as open-weight checkpoints on your own hardware or as a hosted API.
- Judge models on six things: naturalness, latency, languages, controls, price and lifecycle. Naturalness is only settled by listening.
- Prices on ZenMux use different units: tokens for most models, characters for Seed-TTS 3.0. Convert to cost per 1,000 characters of your own text before you compare.
- ZenMux lists nine TTS models from Google, xAI, Alibaba and ByteDance, all with speech output.
- Swapping models in our Create speech endpoint means changing the **model** value. Voice IDs are provider-specific.

## What a text-to-speech model does

A text-to-speech (TTS) model converts written text into spoken audio. Older systems either joined recorded speech segments (concatenative synthesis) or drove a vocoder with statistical parameters (parametric synthesis). Neural TTS replaced both. DeepMind’s WaveNet (arXiv:1609.03499, 2016) showed that a network could model raw audio samples directly, and current models descend from that approach.

Today “TTS model” covers two deployment forms. Open-weight models are checkpoints you download and run on your own infrastructure. API models are hosted: the provider runs the model and returns audio over HTTP. Both do the same job, text in and audio out. They differ in latency control, cost structure and where your text goes.

## How to compare text-to-speech models

Score every candidate on the same text. Six criteria cover most decisions.

| Criterion | What to check | What to watch for |
|---|---|---|
| Naturalness | Prosody, pacing, pronunciation of names and numbers, absence of robotic artifacts. | Judge by listening to your own scripts, in each language you ship. Short demo sentences hide long-form drift. |
| Latency | Time to the first audio chunk when streaming. Time to the full file in batch mode. | Measure from your own network and region. A model that sounds best but starts slowly does not fit a live voice agent. |
| Languages and voices | Supported languages, accents, available voices. | Headline language counts hide uneven quality. Test every language in your real traffic. |
| Controls | Voice selection, speaking speed, style or emotion instructions, inline tags, output formats. | Support differs by model. Confirm what the endpoint actually accepts. |
| Price | Billing unit (tokens, characters or seconds) and the rate for text input and audio output. | Convert every model to the same unit, then multiply by your monthly volume. |
| Lifecycle | Preview status, deprecation and shutdown dates. | OpenAI has announced that tts-1, tts-1-hd and gpt-4o-mini-tts shut down on January 6, 2027 (per OpenAI’s deprecations page). Preview models can change or be retired. |

## Text-to-speech models on ZenMux

Nine TTS models are on ZenMux today, all with speech output. All take text input, and Qwen-Audio-3.1-TTS-Next also accepts audio. Rates below come from our [model pages](/models) and the `/api/v1/models` list. Each page shows the provider, rates and, for some models, live uptime and latency. Rates can change, so confirm the current rate on the model page before you budget.

| Model | Model ID | Listed price | Model highlights |
|---|---|---|---|
| Gemini 3.1 Flash TTS Preview | `google/gemini-3.1-flash-tts-preview` | $1/M text input tokens, $20/M audio output tokens | Preview model. Text in, audio out across 70+ languages. The model used in our Create speech example. |
| [Gemini 3.8 Flash TTS](/google/gemini-3.8-flash-tts) | `google/gemini-3.8-flash-tts` | $0.5/M input, $9/M audio output (page shows 50% off the $1 and $18 rates) | Creative tier for narration, character work and multi-speaker dialogue, where voice fidelity and regional dialect coverage matter more than latency. |
| Gemini 3.8 Flash Lite TTS | `google/gemini-3.8-flash-lite-tts` | $0.5/M input, $6/M audio output (page shows 50% off the $1 and $12 rates) | Fast, high-throughput tier for conversational voice-agent pipelines, high-volume read-aloud and voice replication workloads. |
| [xAI Grok Voice TTS 1.0](/x-ai/grok-voice-tts-1.0) | `x-ai/grok-voice-tts-1.0` | $15/M tokens | Expressive voices, inline speech tags for delivery control, output formats from MP3 to telephony-oriented μ-law. 15K context. |
| Qwen-Audio-3.0-TTS-Plus | `qwen/qwen-audio-3.0-tts-plus` | $20/M characters | Alibaba’s higher-quality TTS model, served through the DashScope Speech Synthesizer API. |
| Qwen-Audio-3.1-TTS-Plus | `qwen/qwen-audio-3.1-tts-plus` | $30/M characters | High-fidelity TTS across multiple languages and Chinese dialects. Instructions and tags control emotion, tone, persona, speaking rate and volume. Its page mentions voice cloning and lists audiobooks, dubbing and brand voices as uses. |
| Qwen-Audio-3.1-TTS-Flash | `qwen/qwen-audio-3.1-tts-flash` | $0.23/M input, $1.87/M output tokens | Real-time speech synthesis with streaming and a range of system voices, aimed at voice assistants and customer service. |
| Qwen-Audio-3.1-TTS-Next | `qwen/qwen-audio-3.1-tts-next` | $0.93/M input, $1.87/M output tokens | Unified audio generation: speech, sound effects and ambient sound from text, timestamps and reference audio. Multi-speaker dialogue and podcasts. |
| [ByteDance Doubao-Seed-TTS-3.0](/bytedance/doubao-seed-tts-3.0) | `bytedance/doubao-seed-tts-3.0` | $22.6/M characters (Han characters count as 2) | Streaming TTS with inline audio tags, delivery instructions and speed control. MP3, PCM and WAV output. |

Units differ, so the listed prices are not directly comparable. Seed-TTS 3.0 bills per input character, with Han characters counted as 2: 1,000 English characters cost about $0.023, and 1,000 Chinese characters about $0.045. The two Qwen-Audio TTS Plus models also bill per character. The others bill per token, so run a sample of your own text and read the token counts in the response’s **usage** object before you project cost.

Where a model page shows live latency, the P50 time to first token on ZenMux traffic is 0.91 s for Gemini 3.8 Flash TTS, 0.98 s for Gemini 3.8 Flash Lite TTS, 0.96 s for Seed-TTS 3.0 and 1.25 s for Grok Voice TTS 1.0. The other pages show no latency figure. These are traffic samples, not controlled benchmarks, so measure with your own text and region.

## Which TTS model for which job

- **Narration, audiobooks and character voices.** Start with Gemini 3.8 Flash TTS, which its model page describes as the creative tier for narration, character work and multi-speaker dialogue. Qwen-Audio-3.1-TTS-Next adds sound effects and ambient audio for podcasts and video.
- **Real-time voice agents.** Latency leads. Test Gemini 3.8 Flash Lite TTS and Qwen-Audio-3.1-TTS-Flash, both described as built for conversational or real-time use, and compare time to first audio with **stream** set to true.
- **Delivery control.** Grok Voice TTS 1.0 supports inline speech tags and Seed-TTS 3.0 supports inline audio tags, delivery instructions and speed control. The Create speech endpoint documents a **speed** parameter for select models only.
- **Many languages.** Gemini 3.1 Flash TTS Preview lists 70+ languages. For the others, test each language you ship; the pages do not give a language count.
- **Voice cloning.** Only three pages touch it: Gemini 3.8 Flash Lite TTS mentions voice replication workloads, Qwen-Audio-3.1-TTS-Plus mentions voice cloning, and Qwen-Audio-3.1-TTS-Next accepts audio input. The Create speech endpoint documents text input and a provider-specific **voice** ID, not reference audio, so confirm cloning works end to end before you build on it.

## Open-weight models vs hosted TTS APIs

Open-weight models have no per-character fee. You provide the GPUs, scaling and upgrades, and your text stays on your infrastructure. Kokoro is a compact open-weight model with 82M parameters and Apache-2.0 weights. Bark is MIT-licensed. Piper is built to run fast and locally. Check licenses before you ship: Coqui’s XTTS-v2 weights are released under the Coqui Public Model License, which restricts commercial use.

Hosted APIs trade a usage price for no infrastructure work, and the provider handles capacity and updates. Cost grows with volume, and text leaves your perimeter. Most teams prototype on a hosted endpoint, measure naturalness and cost on real scripts, then decide whether self-hosting pays off.

Dedicated voice services such as ElevenLabs, Cartesia and Deepgram, and cloud speech services from Amazon and Microsoft, are not on ZenMux today. If one wins your listening test, price it with the same cost math as the models above.

## How to read TTS leaderboards

Public leaderboards and listening arenas are a fair first filter. Use them with care. Check the text: a score on short English sentences says little about long-form narration or other languages. Check the date, since new releases shift rankings within weeks. Check the conditions: latency depends on hardware, region and streaming mode. Public tools that [compare AI model performance](/blog/free-tools-compare-ai-model-performance) answer different questions, from which voice people prefer to which provider channel serves a model faster. Leaderboards shortlist. Your scripts decide.

## How to test TTS models through one API

Each provider has its own SDK, authentication and audio defaults, so evaluating several models directly means several integrations. With ZenMux you get one account and one API, and we source models exclusively from official providers or authorized cloud partners. After you create an API key and authenticate as in the [quick start](/docs/guide/quickstart.html), the [Create speech](/docs/api/openai/create-audio-speech.html) endpoint is **POST https://zenmux.ai/api/v1/audio/speech**. It is compatible with OpenAI’s Create speech API.

- The **model** field takes an ID in **\<provider>/\<model-name>** format, such as `google/gemini-3.1-flash-tts-preview`.
- **input** is the text to synthesize and cannot be empty. **voice** is optional and provider-specific. **speed** is optional and supported by select models only.
- `response_format` is optional and provider-specific. It defaults to **pcm**: raw signed 16-bit little-endian mono audio at 24 kHz, with no container. An unsupported value returns a 400 error.
- By default the response is JSON with base64-encoded **audio**, a `mime_type` and token **usage**. With **stream** set to true you receive Server-Sent Events: **speech.audio.delta** chunks, a **speech.audio.done** event with usage, then **\[DONE\]**.

To compare models, loop over model IDs with the same text, save each result and listen. Voice IDs are provider-specific, so set a voice per model when you need a particular one.

```
import base64
import os
import requests

URL = "https://zenmux.ai/api/v1/audio/speech"
HEADERS = {
    "Content-Type": "application/json",
    "Authorization": "Bearer " + os.environ["ZENMUX_API_KEY"],
}
TEXT = "Your order has shipped and will arrive on Tuesday."
MODELS = [
    "google/gemini-3.1-flash-tts-preview",
    "google/gemini-3.8-flash-tts",
    "x-ai/grok-voice-tts-1.0",
    "qwen/qwen-audio-3.1-tts-flash",
]
# Voice IDs are provider-specific. Add an entry per model to pick a voice.
VOICES = {"google/gemini-3.1-flash-tts-preview": "Kore"}

for model in MODELS:
    payload = {"model": model, "input": TEXT}
    if model in VOICES:
        payload["voice"] = VOICES[model]
    data = requests.post(URL, headers=HEADERS, json=payload, timeout=120).json()
    if "audio" not in data:
        print(model, "error:", data.get("error"))
        continue
    with open(model.replace("/", "_") + ".audio", "wb") as f:
        f.write(base64.b64decode(data["audio"]))
    print(model, data["mime_type"], data["usage"])
```

Switching models means changing the **model** value, not rebuilding the integration. Check the `mime_type` returned for each model before you play or convert the file. Our [request logs](/docs/guide/observability/logs.html) record the model, cost and latency of each call, which gives you usage data to set beside your listening notes. Billing is [pay as you go](/pricing/pay-as-you-go), with one API key and one billing account across providers.

## Frequently asked questions

### What are TTS models?

TTS models are machine-learning systems that convert written text into spoken audio. Modern neural models generate speech directly from text, controlling pronunciation, pacing and tone. They run either as downloadable open-weight checkpoints on your own hardware or as hosted API endpoints that return audio.

### Which text-to-speech model is best?

The best text-to-speech model is the one that sounds right on your own scripts, in your languages, at a latency and price your product can afford. Shortlist two or three, run the same text through each, and compare the audio and the cost.

### What is the most realistic TTS model?

Realism is a listening judgment, and it varies by voice, language and script type. Models built for expressive output, such as Gemini 3.8 Flash TTS on ZenMux, are worth testing first for narration and dialogue. Compare them against your real text before you decide.

### What is OpenAI's TTS model?

OpenAI's speech models have been tts-1, tts-1-hd and gpt-4o-mini-tts. Per OpenAI's deprecations page, all three shut down on January 6, 2027, and OpenAI recommends gpt-realtime-2.1-mini as the replacement. None of them is on ZenMux.

### What is the TTS method?

Text-to-speech has moved through three generations. Concatenative systems join recorded speech segments, parametric systems generate audio from statistical parameters, and neural systems learn speech directly from data. Neural methods, starting with WaveNet in 2016, are the basis of current TTS models.

### Which TTS models are available on ZenMux?

ZenMux lists nine text-to-speech models: three Gemini TTS models from Google, Grok Voice TTS 1.0 from xAI, four Qwen-Audio TTS models from Alibaba, and Seed-TTS 3.0 from ByteDance. Rates and availability are on each model page.

### How do I call a text-to-speech model through an API?

Send a POST request to the Create speech endpoint, https://zenmux.ai/api/v1/audio/speech, with your API key as a Bearer token, a model ID and the input text. The response returns base64-encoded audio as JSON, or streams it as Server-Sent Events when you set stream to true.

### Are there open-source text-to-speech models?

Open-weight TTS models exist, including Kokoro (82M parameters, Apache-2.0), Bark (MIT) and Piper. You provide the hardware and operations, and some weights carry restrictions: Coqui's XTTS-v2 is licensed for non-commercial use only. Check each model's license before shipping.
