---
title: "Speech-to-Text Models in 2026: How to Compare and Choose"
slug: "speech-to-text-models"
description: "Compare speech-to-text models by WER, latency, languages and price. See the six STT models on ZenMux, with per-minute rates."
category: Models
---

The best speech-to-text model is the one with the lowest word error rate (WER) on your audio, at a latency and price your product can afford. No public ranking can tell you that. A leaderboard narrows the list; a test on your own recordings decides it. This guide covers how to compare speech recognition models, which six STT models are on ZenMux today, and how to run a side-by-side test through one API.

## What speech-to-text models do

Speech-to-text (STT) models, also called speech recognition or ASR models, convert spoken audio into written text. Classic systems split the job in two: an acoustic model maps sound to phonetic units, and a language model turns those units into words. Modern neural models learn both jointly. OpenAI's open-weight Whisper, for example, is a Transformer sequence-to-sequence model trained on multilingual speech recognition, translation and language identification (Radford et al., arXiv:2212.04356).

Production STT usually adds more than raw text: punctuation and casing, number formatting (inverse text normalization), word-level timestamps, speaker labels (diarization) and language detection. Which of these you need shapes which model you pick.

## How to compare speech recognition models

Score every candidate on the same audio. Seven criteria cover most decisions.

| Criterion | What to measure | What to watch for |
|---|---|---|
| Accuracy (WER) | Substitutions, deletions and insertions divided by the number of reference words. Lower is better. | A clean read-speech score says little about phone calls, accents or domain terms. Normalize text the same way for every model before scoring. |
| Latency | Batch: time to the full transcript. Streaming: time to the final transcript after the speaker stops. | Measure from your own network and region, not from a vendor chart. |
| Languages and dialects | The languages and dialects in your real traffic. | Headline language counts hide uneven quality. Test each language you ship. |
| Output features | Timestamps, speaker labels, punctuation, number formatting. | Support differs by model and by API. Confirm what the endpoint actually returns. |
| Price | Cost per audio minute or hour, or per token for token-billed models. | Multiply by your monthly audio volume. Small per-minute gaps compound. |
| Audio limits and formats | Maximum duration, file size, supported containers. | Long recordings may need chunking. |
| Model lifecycle | Deprecation and shutdown dates. | OpenAI has announced that whisper-1, gpt-4o-transcribe, gpt-4o-mini-transcribe and gpt-4o-transcribe-diarize shut down on February 26, 2027, with gpt-transcribe as a recommended replacement (per OpenAI's deprecations page, December 2026). |

## Speech-to-text models on ZenMux

Six STT models are on ZenMux today, all with audio input and transcription output. They are billed per second of audio or per token, and each model page shows uptime and latency. Rates below are from our [model pages](/models), December 2026. Per-minute figures are the per-second rate multiplied by 60. Rates can change, so confirm the current rate on the model page before you budget.

| Model | Model ID | Listed price | Model highlights |
|---|---|---|---|
| [OpenAI GPT Transcribe](/openai/gpt-transcribe) | `openai/gpt-transcribe` | $0.000075/s (about $0.0045/min) | Recorded audio and streamed file transcription. Model-level support for free-form context, keyword hints and multiple language hints. |
| [Qwen3-ASR-Flash](/qwen/qwen3-asr-flash) | `qwen/qwen3-asr-flash` | $0.000035/s (about $0.0021/min) | Multilingual ASR built on a large language model. Recognizes 11 languages and detects the language automatically. |
| xAI Grok Voice STT 1.0 | `x-ai/grok-voice-stt-1.0` | $0.00002778/s (about $0.0017/min) | Model-level support for word-level timestamps, optional speaker diarization and multichannel audio. |
| ByteDance Doubao-Seed-ASR-2.0 | `bytedance/doubao-seed-asr-2.0` | $0.0000327/s (about $0.0020/min) | Recorded files up to 5 hours. Chinese and dialects, plus 13 foreign languages. Automatic punctuation and number normalization. |
| [Xiaomi MiMo-V2.5-ASR](/xiaomi/mimo-v2.5-asr) | `xiaomi/mimo-v2.5-asr` | $0.00002056/s (about $0.0012/min) | Open-source model. Chinese–English recognition, Chinese dialects, code-switching, lyrics, noisy and multi-speaker audio. |
| Qwen-Audio-3.1-ASR-Flash | `qwen/qwen-audio-3.1-asr-flash` | $0.12/M input tokens, $0.41/M output tokens | Short-speech recognition. Dialect support, context enhancement, punctuation prediction and multi-speaker role-based transcription. |

The last column describes the models themselves. What our transcription endpoint accepts and returns is set by the API reference: the request fields are model, `input_audio`, language, `enable_itn` and stream, and the response carries text plus usage. Model-specific options such as timestamps, speaker labels or keyword hints, and per-file duration limits, are not listed there. Test them on your own audio before you depend on them.

At these listed rates, 1,000 hours of audio costs about $270 on GPT Transcribe and about $74 on MiMo-V2.5-ASR. Price is one axis. Run the accuracy test before you let it decide.

The $0.0045 per minute for GPT Transcribe matches OpenAI's own published rate (December 2026). OpenAI also lists Whisper and gpt-4o-transcribe at $0.006 per minute, but those older models are not on ZenMux.

## Open-weight models vs managed APIs

Open-weight models such as Whisper (MIT license, six model sizes, from tiny to large and turbo) have no per-minute fee. You provide the GPUs, scaling, monitoring and model upgrades. Audio stays inside your own infrastructure. That suits high steady volume, strict data-residency rules, or fine-tuning on private audio.

Managed APIs trade a per-use price for no infrastructure work. You pay for the audio you send, and the provider handles capacity and updates. The cost is variable spend that grows with volume, and audio that leaves your perimeter.

Most teams do not have to pick one for good. Prototype on a managed endpoint, measure WER and cost on real audio, then decide whether self-hosting pays for itself.

Specialist speech providers such as Deepgram and AssemblyAI, and cloud services from Google and Amazon, are not on ZenMux today. If one wins your evaluation, weigh it against these models on the same test audio and the same cost math.

## How to read STT leaderboards

Public leaderboards are a good first filter. Artificial Analysis publishes WER, speed and price for speech-to-text providers, and the Hugging Face Open ASR Leaderboard compares open models across languages. Use them with care:

- **Check the dataset.** A score from earnings calls says little about noisy call-center audio.
- **Check the date.** New STT releases shift rankings within weeks.
- **Check the conditions.** Latency and throughput depend on hardware, region and batch size.

Then test your own audio. Leaderboards shortlist. Your recordings decide.

## How to compare STT models through one API

Each provider has its own SDK, authentication and response schema. Evaluating several models directly means several integrations. With ZenMux you get one account and one API. We source models from official providers or authorized cloud partners, so you test the real model.

The [Create transcription](/docs/api/openai/create-audio-transcriptions.html) endpoint is **POST https://zenmux.ai/api/v1/audio/transcriptions**. The steps:

- Create an API key and authenticate once, following the [quick start](/docs/guide/quickstart.html) setup.
- Send your audio in `input_audio`, either as base64 bytes in **data** or as a public **url**. Supported formats are wav, mp3, flac, m4a, ogg, webm and aac.
- Set **model** to a model ID such as `qwen/qwen3-asr-flash`, the example in our docs. The other five listed models share its audio-in, transcription-out type. Optionally set **language** (ISO-639-1) and `enable_itn` for number formatting.
- Read the JSON response: the transcript in **text**, plus token usage, with audio seconds when the provider reports them. Set **stream** to true to receive Server-Sent Events instead.

To compare models, loop over model IDs with the same audio set, score each transcript against your reference text, and compare cost. Switching models means changing the model value, not rebuilding the integration. Defaults such as language detection and number formatting can differ by model, so test each one. Providers without native incremental transcription return the full transcript as a single streamed event.

Our [request logs](/docs/guide/observability/logs.html) record the model, cost and latency of each API call, which gives you usage data to set beside your own test scores. Billing is [pay as you go](/pricing/pay-as-you-go), with one API key and one billing account across providers.

If your task is understanding audio rather than verbatim text, such as summarizing a call, some chat models also accept audio input through [multimodal requests](/docs/guide/advanced/multimodal.html), so confirm support on the model page.

## Frequently asked questions

### Which speech-to-text model is best?

The best and most accurate speech-to-text model is the one with the lowest word error rate on your own audio, languages and latency needs. Shortlist two or three models, then measure WER, latency and cost on a sample of your recordings. ZenMux has six STT models you can test the same way.

### What are the different types of speech recognition methods?

Speech recognition methods fall into two broad groups. Classic systems pair an acoustic model, which maps sound to phonetic units, with a language model that turns those units into words. Modern end-to-end neural models, such as Whisper, learn both jointly in one network.

### Is there an API for speech-to-text?

Several providers offer speech-to-text APIs. On ZenMux, the Create transcription endpoint, **POST https://zenmux.ai/api/v1/audio/transcriptions**, accepts audio as base64 data or a public URL and returns the transcript in a **text** field, with usage data.

### What should I look for in a speech recognition API?

Look for accuracy on your own audio, latency in your region, the languages you need, the output features you rely on (timestamps, speaker labels), price at your volume, audio limits, and the provider's deprecation schedule.

### How much does speech-to-text cost per minute?

Among the per-second-billed models on ZenMux, rates run from about $0.0012 to $0.0045 per audio minute (December 2026), with Xiaomi MiMo-V2.5-ASR at the low end. Qwen-Audio-3.1-ASR-Flash is billed per token instead. Rates can change, so confirm them on the model page.

### What are some free or open-source speech-to-text models?

OpenAI's Whisper is open-weight under the MIT license, so it has no per-minute fee, though you pay for the GPUs and operations. Xiaomi MiMo-V2.5-ASR is also an open-source model, and it is available on ZenMux at a per-second rate.

### Can I still use whisper-1 or gpt-4o-transcribe?

OpenAI has announced that both shut down on February 26, 2027. Neither is on ZenMux, but OpenAI's recommended replacement, GPT Transcribe, is, at about $0.0045 per audio minute.

### How do I switch between STT models without rewriting my code?

Call the same ZenMux transcription endpoint and change the **model** value. The documented request and response format is the same for every model. Defaults such as language detection can differ, so test each model on your audio.

Ready to test? Create a key, send the same audio to each model, and keep the one that wins on your data.
