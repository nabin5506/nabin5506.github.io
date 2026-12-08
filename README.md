# Nabin Sikdar — Portfolio + AI Assistant

Personal portfolio of **Nabin Sikdar**, a 1st-semester BCA (Data Science & Computer Science)
student at Inspiria Knowledge Campus.

- **Site:** https://nabin5506.github.io/
- **Repo:** https://github.com/nabin5506/nabin5506.github.io

## What's inside

- A single-file portfolio (`index.html`) — dark/light theme, mobile-first, accessible
- A floating **Ask about Nabin** assistant powered by Gemini 3.1 Flash Lite
- A serverless proxy (`api/chat.js`) that keeps the API key private and enforces guardrails
- No frameworks, no build step for the site

> **New to this project, or need to explain it in a viva?**
> Read **[GUIDE.md](GUIDE.md)** — a plain-English, end-to-end explanation of how
> every part works, what each technical term means, the full system prompt with
> the reasoning behind every rule, and 50+ practice questions with answers.

## The chatbot

The browser never sees the Gemini API key. Requests go through the Vercel Edge Function:

```
Browser → /api/chat (Vercel) → Gemini
```

The proxy adds a strict system prompt (facts only), CORS allowlisting, input limits,
rate limiting, and safety filters.

### Local development

```bash
cp .env.example .env.local   # add your GEMINI_API_KEY
npm run dev                  # http://localhost:8787
```

### Go live (two parts)

**1. Host the page on GitHub Pages**

Settings → Pages → *Deploy from a branch* → Branch `main`, folder `/ (root)` → **Save**.

**2. Deploy the API on Vercel**

1. Import this repository into Vercel — no build settings needed, `api/chat.js` is
   picked up automatically as an Edge Function.
2. Add environment variables:
   - `GEMINI_API_KEY` = your key from https://aistudio.google.com/apikey
   - `GEMINI_MODEL` = `gemini-3.1-flash-lite-preview`
3. Deploy, then open `index.html`, find `CHAT_ENDPOINT`, and replace
   `https://YOUR-PROJECT.vercel.app/api/chat` with your real Vercel URL.
4. Commit and push — GitHub Pages republishes in about a minute.

Full instructions: **[DEPLOY.md](DEPLOY.md)**

## Security

- `.env.local` is gitignored and must never be committed.
- If a key has ever been shared publicly, revoke it in
  [Google AI Studio](https://aistudio.google.com/apikey) and create a new one.
- The chat endpoint is rate-limited, origin-restricted, and capped per message.

## Structure

```
index.html              Portfolio + chat UI
api/chat.js             Vercel Edge Function (Gemini proxy)
scripts/dev-server.mjs  Local dev server
GUIDE.md                Complete plain-English explainer + viva Q&A
DEPLOY.md               Deployment guide
.env.example            Environment template
```
