# Nabin Sikdar — Portfolio + AI Assistant

Personal portfolio of **Nabin Sikdar**, a 1st-semester BCA (Data Science & Computer Science)
student at Inspiria Knowledge Campus.

**Live site:** https://nabin5506.github.io/

## What's inside

- A single-file portfolio (`index.html`) — dark/light theme, mobile-first, accessible
- A floating **Ask about Nabin** assistant powered by Gemini 3.1 Flash Lite
- A serverless proxy (`api/chat.js`) that keeps the API key private and enforces guardrails
- No frameworks, no build step for the site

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

### Deploy

1. Import this repository into Vercel.
2. Add `GEMINI_API_KEY` and `GEMINI_MODEL=gemini-3.1-flash-lite-preview`.
3. Copy the Vercel URL into `CHAT_ENDPOINT` inside `index.html`.
4. Push to `main` — GitHub Pages serves `index.html` at the root.

Full instructions: **[DEPLOY.md](DEPLOY.md)**

## Security

- `.env.local` is gitignored and must never be committed.
- If a key has ever been shared publicly, revoke it in
  [Google AI Studio](https://aistudio.google.com/apikey) and create a new one.
- The chat endpoint is rate-limited, origin-restricted, and capped per message.

## Structure

```
index.html            Portfolio + chat UI
api/chat.js           Vercel Edge Function (Gemini proxy)
scripts/dev-server.mjs  Local dev server
DEPLOY.md             Deployment guide
.env.example          Environment template
```
