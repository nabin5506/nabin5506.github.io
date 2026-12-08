# Nabin's Portfolio + AI Assistant — Deploy Guide

## What's in here

| File | Purpose |
| --- | --- |
| `index.html` | The entire portfolio + chat UI (HTML/CSS/JS, no build step) |
| `api/chat.js` | Vercel Edge Function — talks to Gemini, holds the secret key, enforces guardrails + rate limits |
| `scripts/dev-server.mjs` | Local server for testing the site and the real API |
| `.env.example` | Copy to `.env.local` for local development |
| `DEPLOY.md` | This file |

> **Important:** the API keys you pasted in chat are exposed. Revoke both in
> [Google AI Studio](https://aistudio.google.com/apikey) and create a fresh key.
> Only put the new key in Vercel's environment variables and your local `.env.local`.

---

## 1. Test locally

```bash
cp .env.example .env.local
# put your fresh GEMINI_API_KEY in .env.local
npm run dev
```

Open <http://localhost:8787/>. The chat already points at `/api/chat` when the site
is served from `localhost`; no config change needed.

If you open `index.html` directly as a file (or via VS Code Live Server on another
port), add the dev override to the URL:

```
http://localhost:5500/index.html?chat=http://localhost:8787/api/chat
```

---

## 2. Deploy the chat API to Vercel

### Option A — dashboard (no CLI)

1. Push this folder to a GitHub repository.
2. Go to <https://vercel.com/new> and import that repository.
3. Framework preset: **Other**. Root directory: **./**. Build command: leave empty.
4. Add environment variables:

   | Name | Value |
   | --- | --- |
   | `GEMINI_API_KEY` | your new Google AI Studio key |
   | `GEMINI_MODEL` | `gemini-3.1-flash-lite-preview` |
   | `ALLOWED_ORIGINS` | `https://nabin5506.github.io` (add your custom domain later, comma separated) |

5. Deploy. Your endpoint is:

   ```
   https://YOUR-PROJECT.vercel.app/api/chat
   ```

   Check it in a browser — a `GET` should return `{"ok":true,"configured":true,...}`.

### Option B — CLI

```bash
npm i -g vercel
vercel
vercel env add GEMINI_API_KEY
vercel env add GEMINI_MODEL
vercel --prod
```

`GEMINI_MODEL` value: `gemini-3.1-flash-lite-preview`

---

## 3. Point the site at the API

Open `index.html` and find this line near the bottom (search for `CHAT_ENDPOINT`):

```js
const CHAT_ENDPOINT = "https://YOUR-PROJECT.vercel.app/api/chat";
```

Replace it with your real Vercel URL. That is the only edit required.

The site automatically uses `/api/chat` when it is running on localhost or on a
`vercel.app` domain, so Vercel previews work without changes.

---

## 4. Host the portfolio on GitHub Pages (free)

1. `index.html` is already the entry point at the repo root.
2. Push it to the `main` branch of `nabin5506/nabin5506.github.io`
   **or** any repo, then enable **Settings → Pages → Deploy from a branch → main / (root)**.
3. Your site: `https://nabin5506.github.io/` (or `https://nabin5506.github.io/REPO/`).
4. Make sure that exact origin is in `ALLOWED_ORIGINS` on Vercel. Both
   `https://nabin5506.github.io` and localhost are allowed by default.

> Keep `api/`, `package.json`, `.env.example` and `scripts/` in the repo — GitHub Pages
> ignores them, but Vercel needs them. **Never commit `.env.local`.**

---

## 5. Chat guardrails (already built in)

- Facts-only answers about Nabin; unknown details → contact info.
- Off-topic questions are politely redirected.
- Prompt-injection attempts are refused.
- Harmful / adult / medical / legal / financial advice blocked.
- Max 12 messages of context, 800 chars per message, ~360 output tokens.
- 20 requests per 10 minutes per IP.
- No chat messages are stored or logged.
- The model is told it is an AI assistant, not Nabin.

### Optional: durable rate limiting

Vercel functions are stateless, so the default limiter is per instance. For solid
limits, create a free [Upstash Redis](https://upstash.com) database and add:

```
UPSTASH_REDIS_REST_URL=...
UPSTASH_REDIS_REST_TOKEN=...
```

The function uses it automatically and falls back to in-memory if it is missing.

### Optional: Turnstile

If the endpoint is ever abused, add Cloudflare Turnstile to the chat form and verify
the token inside `api/chat.js` before calling Gemini.

---

## 6. Troubleshooting

| Symptom | Fix |
| --- | --- |
| `Chat is not configured` | `GEMINI_API_KEY` missing in Vercel; redeploy after adding it |
| CORS error in console | Add your exact site origin to `ALLOWED_ORIGINS`, redeploy |
| 429 | Rate limit hit; wait 10 minutes |
| 502 | Gemini error/quota; check Vercel logs |
| Site works but chat says "offline" | `CHAT_ENDPOINT` still has the placeholder or the wrong URL |
| 404 from `/api/chat` | The file must be at `api/chat.js` in the project root |

---

## 7. Files to edit later

- **Text / facts:** `index.html` (marked `EDIT`) and `SYSTEM_PROMPT` in `api/chat.js`.
  Keep both in sync.
- **Skills:** copy the `ADD A SKILL` card in `index.html`.
- **Projects:** copy the commented project template in the Projects section.
- **Theme:** CSS variables at the top of `index.html`.
