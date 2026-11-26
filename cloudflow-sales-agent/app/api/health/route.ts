import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const DEFAULT_MODEL = "openai/gpt-oss-120b";

export async function GET() {
  const apiKey = process.env.GROQ_API_KEY;
  const model = process.env.GROQ_MODEL || DEFAULT_MODEL;

  if (!apiKey || apiKey === "PASTE_YOUR_GROQ_API_KEY_HERE") {
    return NextResponse.json({ ok: false, configured: false, model, message: "Add GROQ_API_KEY to the root .env.local file." }, { status: 503 });
  }

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: "Reply with only the word READY." }],
        max_completion_tokens: 8,
      }),
      signal: AbortSignal.timeout(20_000),
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      const detail = String(data?.error?.message || "Groq API request failed.").toLowerCase();
      let message = "Groq API connection failed. Check the model ID and API configuration.";
      if (response.status === 401 || detail.includes("invalid api key")) message = "The Groq API key was rejected. Create a new key at console.groq.com/keys.";
      else if (response.status === 403) message = "Groq denied access. Check your account and model permissions.";
      else if (response.status === 429 || detail.includes("rate limit")) message = "Groq free-tier rate or token limit reached. Check your Groq console limits and try again later.";
      else if (response.status === 404) message = `Groq could not find model ${model}. Check GROQ_MODEL in .env.local.`;
      return NextResponse.json({ ok: false, configured: true, model, message, status: response.status }, { status: response.status });
    }

    return NextResponse.json({ ok: true, configured: true, model, message: "Groq connection successful." });
  } catch {
    return NextResponse.json({ ok: false, configured: true, model, message: "Could not reach Groq. Check your internet connection and try again." }, { status: 502 });
  }
}
