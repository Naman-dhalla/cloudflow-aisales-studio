# CloudFlow AI Sales Studio - Deployment checklist

## Local setup

- [ ] Install Node.js 22 LTS (20.9 or newer).
- [ ] Open the project root in VS Code.
- [ ] Put a valid Groq API key in the root `.env.local` as `GROQ_API_KEY`.
- [ ] Set `GROQ_MODEL=openai/gpt-oss-120b`.
- [ ] Run `npm install` and `npm run dev`.
- [ ] Open `http://localhost:3000`.
- [ ] Settings → Test Groq connection returns success.
- [ ] Send a chat message and check the lead panel.
- [ ] Test microphone permission and automatic reply audio in Chrome/Edge.

## Vercel setup

1. Push the project to a private GitHub repository. `.env.local` is ignored by Git; do not force-add it.
2. Import the repository into Vercel.
3. Add these Project → Settings → Environment Variables:

| Name | Value |
|---|---|
| `GROQ_API_KEY` | Your private Groq API key |
| `GROQ_MODEL` | `openai/gpt-oss-120b` |
| `SALES_COMPANY_NAME` | `CloudFlow` |
| `SALES_PRODUCT_NAME` | `CloudFlow CRM` |
| `SALES_PRODUCT_DESCRIPTION` | `CloudFlow CRM helps teams organize prospects, track sales opportunities, and manage customer conversations. Do not promise unlisted integrations, features, or prices.` |

4. Apply variables to Production (and Preview if needed).
5. Redeploy after saving environment variables.
6. Open the deployed app → Settings → Test Groq connection.

## Security and production notes

- Never create a `NEXT_PUBLIC_GROQ_API_KEY` variable. The key must remain server-side.
- Rotate a key immediately if it is exposed in source control, chat, screenshots, or browser code.
- The demo stores chat and lead data in browser localStorage. Add authenticated server-side database storage before using as a shared CRM or collecting actual customer information.
- Review your Groq account's live limits and terms. Free-plan limits may change.
