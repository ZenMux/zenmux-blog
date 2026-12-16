---
title: "How to Get a Free Gemini API Key in 2026"
slug: gemini-api-key-free-tier-beginner-platforms-2026
description: "How beginners get a free Gemini API key in Google AI Studio, which models are free, how to fix key errors, and when to use ZenMux or OpenRouter."
category: Tutorials
---

To get a free Gemini API key, start in Google AI Studio. Sign in, create a key, and you can call several Gemini models without paying. If you only need Gemini, that is all you need. If your app will also use GPT, Claude or DeepSeek, a ZenMux key is the better choice: one key works for all of them, you can sign in with the same Google account, and Gemini 3.8 Flash currently costs the same there as on Google's paid tier. The two keys use different addresses and billing, so the steps for each are shown separately below.

Platform documentation was checked on December 3 and 4, 2026.

## Where to get a Gemini API key

| Platform | Free to start | Models with the key | Best for |
|---|---|---|---|
| Google AI Studio | Yes, on models with a free tier | Gemini | Learning and first projects |
| Google Cloud | Paid, with Google Cloud billing | Gemini and other Google Cloud services | Companies already on Google Cloud |
| ZenMux | Free web chat; API access from a $5 top-up | Gemini, GPT, Claude, DeepSeek and others, more than 200 models in total | Apps that will use Gemini alongside other models |
| OpenRouter | Yes, on more than 25 free models | Gemini and more than 700 others on paid use | Trying many models |
| Vercel AI Gateway | $5 of free credit a month, for a limited set of models | Gemini, GPT, Claude and more on paid use | Apps built with the Vercel AI SDK |

## Get a free Gemini API key in Google AI Studio

1. Go to Google AI Studio at `aistudio.google.com` and sign in with a Google account.
2. Accept the terms. New users get a default Google Cloud project and an API key automatically.
3. Open the **API Keys** page and copy the key. If you already use Google Cloud, import your project first, then create a key in it.
4. Save it as an environment variable named `GEMINI_API_KEY`. Do not paste it into your code.
5. Send a short test request.

```python
# pip install google-genai
from google import genai

client = genai.Client()  # reads GEMINI_API_KEY
response = client.models.generate_content(
    model="gemini-3.8-flash",
    contents="Explain what an API key is in one sentence.",
)
print(response.text)
```

Not every Gemini model has a free tier. On December 3, 2026, Google's pricing page listed free input and output for Gemini 3.8 Flash, Gemini 3.6 Flash and Gemini 3.5 Flash-Lite. Gemini 4 Neon, Gemini 4 Carbon and Gemini 4 Argon were paid only. See Google's [API key guide](https://ai.google.dev/gemini-api/docs/api-key) if the screens have changed.

## What the Gemini free tier includes

The free tier has limits on requests per minute, tokens per minute and requests per day. The numbers depend on the model. Two details surprise many beginners:

- **Limits belong to the project, not the key.** A second key in the same project does not give you more requests.
- **Daily limits reset at midnight Pacific time,** which is 5 p.m. in Tokyo and Seoul and 4 p.m. in Singapore during US winter time.

## Fix the most common Gemini API key errors

| Problem | Likely cause | What to do |
|---|---|---|
| The key is rejected | It is an older standard key with no restrictions | Create a new key, or restrict the old one to the Gemini API |
| 429 error | You reached a per-minute or daily limit | Wait, send fewer requests, or set up billing |
| You cannot create a project | Your work or school account blocks it | Ask the administrator, or use a personal account |
| Your project is missing | It has not been imported | Import it from the Projects page |
| It works on your computer but not on the server | The server does not have the key | Add `GEMINI_API_KEY` to the server's settings and restart it |

Keys created in Google AI Studio since May 28, 2026 are the newer authorization keys, which are limited to the Gemini API by default.

## Move from the free tier to paid use

Stay on the free tier while you learn. Set up billing when real users depend on your project, when you reach the daily limit often, or when you need a model without a free tier.

After you add billing, Google places the project in a usage tier. Besides request and token limits, Google applies a monthly billing-account cap: $250 for Tier 1, $2,000 for Tier 2, and a higher cap for Tier 3. You can also set a project spending cap. Check both your [billing tier](https://ai.google.dev/gemini-api/docs/billing#tier-spend-caps) and active rate limits in Google AI Studio before launch.

## Google AI Studio, Google Cloud or a gateway?

**Google AI Studio** is for learning, testing prompts and small projects. You can have a key in a few minutes.

**Google Cloud** is for companies that need its contracts, regions and access controls. It takes longer to set up, and a beginner rarely needs it for a first project.

**OpenRouter** lets you try more than 25 free models with one account. Paid use covers more than 700 models, with a 5.5% fee on credit purchases.

**Vercel AI Gateway** suits developers who already use the Vercel AI SDK. It adds no markup to token prices.

**ZenMux** is for a project that will use Gemini beside other models. Its catalog includes Gemini 4 Neon, Hydrogen, Carbon and Argon as well as Gemini 3.8 Flash, and you can call them in the OpenAI format or Google's Vertex AI format. On December 4, 2026, [Gemini 3.8 Flash](https://zenmux.ai/google/gemini-3.8-flash) was listed at $0.75 input and $3.75 output per million tokens, half its regular $1.50 / $7.50 and the same as Google's paid rate through December 31, 2026. You see the price of each model and the cost of each request, and you can put a limit on every key.

## When to use ZenMux for Gemini

Switch to ZenMux when your project starts to use other models, or when you want one bill and one set of logs. It also helps as traffic grows. Pay As You Go has no platform limit on requests per minute, and you can set a [fallback model](https://zenmux.ai/docs/guide/advanced/fallback.html) that answers when your first choice times out or hits a rate limit. Gemini could be the main model, for example, with GPT behind it.

The setup takes three steps:

1. Create an account with Google, GitHub or an email address. For an app that real users will use, choose [Pay As You Go](https://zenmux.ai/docs/guide/pay-as-you-go.html), which starts at $5. For a personal learning project, there is also the Builder Plan, a monthly subscription.
2. Create a key and set a credit limit on it.
3. Use the key with the OpenAI SDK.

```python
from openai import OpenAI

client = OpenAI(api_key="<ZENMUX_API_KEY>", base_url="https://zenmux.ai/api/v1")
response = client.chat.completions.create(
    model="google/gemini-3.8-flash",
    messages=[{"role": "user", "content": "Explain what an API key is in one sentence."}],
)
print(response.choices[0].message.content)
```

To try Claude or GPT later, change the model ID and keep the rest. If you already have code written for Google's Vertex AI format, ZenMux accepts that too, at `https://zenmux.ai/api/vertex-ai`. Use each key only with the service that issued it: a ZenMux key with ZenMux, and a Google key with Google. You can find current model IDs on the [models page](https://zenmux.ai/models).

## How far the free tier goes

Suppose your project's limit is 20 requests a minute. Twenty short questions fit in that minute. Twenty long documents may not, because the tokens-per-minute limit can run out first. If you build a tool that reads documents, check both limits in Google AI Studio and send long files one at a time.

Before you let other people use your project, try four requests: a normal one, an empty one, a very long one, and one from a user who is not signed in. Each should give a clear answer or a clear error, and the last should never reach the model.

## Keep your key safe

- Never put a key in a web page, a mobile app or a public GitHub repository. Anyone can copy it and spend your balance.
- Call the API from your own server, and let the browser talk to that server.
- Use separate keys for testing and for real users.
- If a key leaks, turn it off first, then create a new one.

## FAQ

### Is the Gemini API key free?

Yes. Creating a key in Google AI Studio is free, and some models can be used free within their limits. Other models need billing.

### Do I need a credit card to get a Gemini API key?

You can create a key and use the free tier without setting up billing. Google may ask some projects to complete verification first.

### Can I use one API key for Gemini and ChatGPT models?

Not with a Google key, but a gateway key can call both. With a ZenMux key, you switch from Gemini to GPT by changing the model ID in the same code. OpenRouter keys also work for both.

### Which Gemini model should a beginner use first?

Use Gemini 3.8 Flash. It has a free tier, and Google describes it as its most intelligent Flash model. For simple jobs in large numbers, try Gemini 3.5 Flash-Lite, which also has a free tier.

## Related guides

- [Gemini API key for beginners: Google AI Studio, free tier and other platforms](https://zenmux.ai/blog/gemini-api-key-for-beginners)
- [Connect Gemini to your app with the OpenAI SDK](https://zenmux.ai/blog/gemini-openai-sdk-setup)

## Sources

Checked December 3 and 4, 2026: [Google API key guide](https://ai.google.dev/gemini-api/docs/api-key); [Google Gemini pricing](https://ai.google.dev/gemini-api/docs/pricing); [Google rate limits](https://ai.google.dev/gemini-api/docs/rate-limits); [Google billing tiers](https://ai.google.dev/gemini-api/docs/billing); [ZenMux Pay As You Go](https://zenmux.ai/docs/guide/pay-as-you-go.html); [ZenMux Gemini 3.8 Flash](https://zenmux.ai/google/gemini-3.8-flash); [ZenMux model list](https://zenmux.ai/models); [ZenMux fallback](https://zenmux.ai/docs/guide/advanced/fallback.html); [ZenMux quick start](https://zenmux.ai/docs/guide/quickstart.html); [OpenRouter pricing](https://openrouter.ai/pricing); [Vercel AI Gateway](https://vercel.com/ai-gateway).
