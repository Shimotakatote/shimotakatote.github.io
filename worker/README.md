# Ask about Roland: chatbot Worker

A small Cloudflare Worker that answers visitors' questions about Roland. The site's chat box sends the question here. The Worker reads [`../about-me.md`](../about-me.md) from the live site and asks a Workers AI model to answer from those facts only.

It runs on the **Workers Free plan**, so it costs nothing. If the free daily allowance runs out, answers stop until 00:00 UTC (8 am Philippine time) and the chat box shows a "resting, email Roland" message. Nothing is ever billed.

## How it works

- `POST /chat` with `{"messages":[{"role":"user","content":"..."}]}` returns `{"reply":"..."}`.
- Only `https://shimotakatote.github.io` may call it (the `Origin` header is checked, so scripts and other sites get 403).
- Limits: 500 characters per question, the last 6 turns of chat, 300 tokens per answer, 10 questions a minute per visitor.
- A `system` message sent by a browser is dropped. The Worker writes its own rules and sends visitor text only as questions.
- `about-me.md` is cached for 10 minutes. Edit it, push, and the bot knows within about 10 minutes, with no redeploy. HTML comments in it (`<!-- ... -->`) are notes for you and are never shown to the AI.
- Errors: `400 too_long` / `bad_request`, `403` wrong site, `429 rate_limited`, `503 resting` (daily allowance used up, AI down, or `about-me.md` unreachable).

## Model and capacity

- Model: `@cf/meta/llama-3.1-8b-instruct-fp8-fast`, with `@cf/meta/llama-3.2-3b-instruct` as the fallback. Both are on the Free plan (Cloudflare's paid-only list, checked 2026-12-13).
- Estimate (2026-12-13 prices, not yet measured on live traffic): about 3,100 input and 250 output tokens per answer, so about 21 of the 10,000 free daily neurons each, or about **460 answers a day**. Check the real figure in the Cloudflare dashboard (Workers AI, Usage) after the first week.

## Deploy (one time, about 10 minutes)

1. Create a free account at [dash.cloudflare.com](https://dash.cloudflare.com/sign-up). No card is needed. Stay on the Free plan.
2. In this folder, sign in once: `npx wrangler login` (it opens your browser).
3. Deploy: `npm run deploy`. Wrangler prints the Worker's address, like `https://ask-roland.<your-subdomain>.workers.dev`.
4. Put that address in the site's chat script (`assets/js/chat.js`, `ENDPOINT`), then merge the site branch.

If the `[[ratelimits]]` block is refused on deploy, delete it from `wrangler.toml`. The Worker then uses its own in-memory limit.

## Test

- `npm test` runs the unit tests (Node 20 or later, no install needed).
- `npm run dev` runs it locally at `http://localhost:8787` and allows `http://localhost:8000` as an extra origin for a local copy of the site.
