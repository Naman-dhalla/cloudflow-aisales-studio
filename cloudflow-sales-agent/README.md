# CloudFlow AI Sales Studio

A Vercel-ready sales workspace built with Next.js 16, React, and TypeScript. It combines an AI sales assistant, lead qualification, lead tracking, browser voice input, and spoken AI replies.

## What is included

- AI sales conversations with recent conversation context.
- Lead detail extraction: contact, company, requirement, budget, timeline, email, score, and stage.
- Lead pipeline, workspace insights, and CSV export.
- Speech-to-text through the browser Web Speech API (Chrome / Edge recommended).
- Text-to-speech through browser speech synthesis. Auto-read is enabled by default, with replay controls on assistant replies.
- Server-side Groq integration. The API key is never exposed to browser JavaScript.
- A live connection test in Settings.
- Browser localStorage for the demo conversation and captured leads.

## AI and voice services

**Framework:** Next.js 16.4.6, React 19.3.1, and TypeScript. Configured for Vercel.

**Text AI:** GroqCloud Chat Completions API using `openai/gpt-oss-120b`. Groq documents OpenAI-compatible API access and publishes free-plan rate limits. The currently listed free-plan limit for this model is 30 requests/minute, 1,000 requests/day, 8,000 tokens/minute, and 200,000 tokens/day. Limits and account eligibility can change; check your Groq console before relying on them. Model reference: https://console.groq.com/docs/models and rate limits: https://console.groq.com/docs/rate-limits

Create a Groq API key at https://console.groq.com/keys

**Speech-to-text:** Browser Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`). It requires microphone permission and is best supported in Chrome and Edge. Recognition support varies by browser and may use a browser-managed speech service; it should not be assumed to work offline.

**Text-to-speech:** Browser speech synthesis (`speechSynthesis`). Uses voices available on the visitor's device/browser and does not require another API key.

## Run locally on Windows

1. Install Node.js 22 LTS (20.9 or newer) from https://nodejs.org/.
2. Extract the ZIP and open the `cloudflow-sales-agent` folder in VS Code.
3. Open the root `.env.local` file. Replace `PASTE_YOUR_GROQ_API_KEY_HERE` with your Groq key.
4. Keep `GROQ_MODEL=openai/gpt-oss-120b` unless you intentionally select another active Groq model.
5. Save `.env.local`.
6. Double-click `START_HERE_WINDOWS.bat`, or run in the VS Code terminal:

   ```powershell
   npm install
   npm run dev
   ```

7. Open http://localhost:3000.
8. In the website, open **Settings → Test Groq connection**. Then return to **Workspace** and send a test message.

If you edit `.env.local` while the dev server is running, stop it with Ctrl+C and restart `npm run dev`.

## Deploy to Vercel

1. Create a private GitHub repository and upload this project folder. Do not upload `.env.local` or any real API key.
2. Import the repository at https://vercel.com/new. Vercel should detect Next.js automatically.
3. In Vercel, open **Settings → Environment Variables** and add:
   - `GROQ_API_KEY` = your Groq API key
   - `GROQ_MODEL` = `openai/gpt-oss-120b`
   - `SALES_COMPANY_NAME` = `CloudFlow`
   - `SALES_PRODUCT_NAME` = `CloudFlow CRM`
   - `SALES_PRODUCT_DESCRIPTION` = `CloudFlow CRM helps teams organize prospects, track sales opportunities, and manage customer conversations. Do not promise unlisted integrations, features, or prices.`
4. Select Production (and Preview if needed), save, and redeploy.
5. Open **Settings → Test Groq connection** on the deployed website. Allow microphone permission for voice input.

**Never prefix `GROQ_API_KEY` with `NEXT_PUBLIC_`.** The key is read only by server route handlers.

## Project structure

```text
cloudflow-sales-agent/
├── app/
│   ├── api/
│   │   ├── chat/route.ts       # Secure Groq chat and lead extraction
│   │   └── health/route.ts     # Live Groq connection test
│   ├── globals.css             # Responsive visual design system
│   ├── layout.tsx              # App metadata and root layout
│   └── page.tsx                # Workspace, chat, leads, insights, settings, voice
├── docs/
│   ├── system-architecture.svg
│   ├── system-architecture.pdf
│   └── project-report.pdf
├── public/favicon.svg
├── .env.local                  # Local-only API key configuration (ignored by Git)
├── .env.local.example
├── START_HERE_WINDOWS.bat
├── package.json
└── README.md
```

## Important implementation notes

- Captured leads and chat history are kept in the visitor's browser `localStorage`; they are not shared across devices/users. This demo does not create a central CRM database.
- Before handling real customer data, add authentication, a managed database, server-side access controls, retention/deletion controls, privacy disclosures, and request/rate limiting.
- Groq free-plan availability and rate limits can change. Review the current provider terms and account limits before production use.
- Browser speech recognition is not uniformly supported. Typed chat remains available if microphone recognition is unavailable.
- The app does not make calendar bookings, send emails, or claim that a demo has been scheduled. It can suggest a demo and capture interest only.

## Troubleshooting

- **Missing API key:** put `GROQ_API_KEY` in the root `.env.local`, not a nested folder. Restart `npm run dev`.
- **Invalid key (401):** create a new key at https://console.groq.com/keys and replace the local/Vercel secret.
- **Access denied (403):** check account status and model access in the Groq console.
- **Model not found (404):** confirm `GROQ_MODEL=openai/gpt-oss-120b` or choose an active model from https://console.groq.com/docs/models.
- **Rate limit (429):** check https://console.groq.com/docs/rate-limits and wait for the relevant window to reset.
- **Voice input unavailable:** use Chrome or Edge on `localhost` or the deployed HTTPS site; allow microphone permission.
- **No audio:** check the device output/volume, ensure Auto-read AI replies is enabled, or use Listen beside a response.
