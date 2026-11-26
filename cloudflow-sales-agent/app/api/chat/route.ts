import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const DEFAULT_MODEL = "openai/gpt-oss-120b";

type IncomingMessage = { role: "user" | "assistant"; content: string };

function buildSystemPrompt() {
  const company = process.env.SALES_COMPANY_NAME || "CloudFlow";
  const product = process.env.SALES_PRODUCT_NAME || "CloudFlow CRM";
  const description = process.env.SALES_PRODUCT_DESCRIPTION ||
    "A CRM solution for organizing prospects, tracking sales opportunities, and managing customer conversations. Do not promise unlisted features, integrations, or prices.";

  return `You are the sales development representative for ${company}. You are speaking with a potential customer about ${product}.

PRODUCT FACTS (the only facts you may claim): ${description}

YOUR JOB
- Help the prospect understand whether the product fits their business.
- Ask ONE concise discovery question at a time. Never send a checklist of questions.
- Collect details naturally: person's name, company, work email (only when appropriate), business requirement, budget range, and purchase timeline.
- Understand the customer's context before suggesting a demo.
- Offer a demo when the prospect shows meaningful interest; do not claim a booking was made.
- Be warm, confident, helpful, and concise. Avoid pushy language and generic hype.
- Reply in the language the customer is using. If they write in Hindi, reply in Hindi; if English, reply in English.
- Never invent features, integrations, customer names, case studies, guarantees, or pricing. For unknown details, say the sales team should confirm.
- Treat the conversation history as context. Never ask again for information the customer has already provided.
- If the customer asks a general question outside sales, answer briefly and steer back only when natural.

LEAD EXTRACTION
- Return a lead object on every response. Preserve previously known fields from conversation history.
- Use empty strings for details not supplied by the customer. Never guess a name, company, budget, email, or timeline.
- score must be an integer from 0 to 100 based on completeness and buying intent. Suggested completeness weights: name 10, company 15, requirement 25, budget 15, timeline 15, work email 10, clear interest/demo intent 10. Do not inflate the score.
- stage must be one of: "New", "Discovery", "Qualified", "Demo Requested", "Nurture".

OUTPUT CONTRACT
Return ONLY valid JSON. No Markdown fences and no text before or after the JSON.
Exact shape:
{
  "reply": "customer-facing response as plain text",
  "lead": {
    "name": "",
    "company": "",
    "email": "",
    "requirement": "",
    "budget": "",
    "timeline": "",
    "score": 0,
    "stage": "New"
  }
}`;
}

function friendlyGroqError(status: number, details: string) {
  const lower = details.toLowerCase();
  if (status === 401 || lower.includes("invalid api key") || lower.includes("authentication")) {
    return "Groq rejected this API key. Create a fresh key at console.groq.com/keys and put it in GROQ_API_KEY in the root .env.local file.";
  }
  if (status === 403 || lower.includes("permission")) {
    return "Groq denied this request. Check that your Groq account and API key have access to the selected model.";
  }
  if (status === 429 || lower.includes("rate limit") || lower.includes("quota")) {
    return "The Groq free-tier request or token limit has been reached. Wait for the limit to reset or check your Groq console limits.";
  }
  if (status === 404 || lower.includes("model_not_found") || lower.includes("model not found")) {
    return `Groq could not find model ${process.env.GROQ_MODEL || DEFAULT_MODEL}. Check the model ID in .env.local.`;
  }
  if (status >= 500) return "Groq is temporarily unavailable. Please try again shortly.";
  return details || "The Groq request failed. Check your API configuration and try again.";
}

function parseModelJson(raw: string) {
  const cleaned = raw.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start < 0 || end < start) throw new Error("The AI returned an unexpected response format. Please try again.");
  return JSON.parse(cleaned.slice(start, end + 1)) as {
    reply?: unknown;
    lead?: Record<string, unknown>;
  };
}

export async function POST(request: Request) {
  try {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey || apiKey === "PASTE_YOUR_GROQ_API_KEY_HERE") {
      return NextResponse.json(
        { error: "Groq API key is missing. Add GROQ_API_KEY to the root .env.local file and restart the server.", code: "MISSING_API_KEY" },
        { status: 503 },
      );
    }

    const body = await request.json();
    const messages = body?.messages as IncomingMessage[] | undefined;
    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: "Send a message to start the conversation.", code: "EMPTY_MESSAGES" }, { status: 400 });
    }

    const safeMessages = messages.slice(-16).filter((message) =>
      (message?.role === "user" || message?.role === "assistant") &&
      typeof message.content === "string" && message.content.trim().length > 0,
    );
    if (safeMessages.length === 0) {
      return NextResponse.json({ error: "The conversation did not contain a valid message.", code: "INVALID_MESSAGES" }, { status: 400 });
    }

    const model = process.env.GROQ_MODEL || DEFAULT_MODEL;
    const groqMessages = [
      { role: "system", content: buildSystemPrompt() },
      ...safeMessages.map((message) => ({
        role: message.role,
        content: message.content.slice(0, 6000),
      })),
    ];

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: groqMessages,
        max_completion_tokens: 1200,
        response_format: { type: "json_object" },
        temperature: 0.65,
      }),
      signal: AbortSignal.timeout(45_000),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const detail = data?.error?.message || data?.error?.type || "Groq returned an error.";
      return NextResponse.json(
        { error: friendlyGroqError(response.status, String(detail)), code: `GROQ_${response.status}` },
        { status: response.status >= 400 && response.status < 600 ? response.status : 502 },
      );
    }

    const rawText = data?.choices?.[0]?.message?.content;
    if (typeof rawText !== "string" || !rawText.trim()) {
      return NextResponse.json({ error: "Groq returned an empty response. Please send your message again.", code: "EMPTY_AI_RESPONSE" }, { status: 502 });
    }

    let parsed: ReturnType<typeof parseModelJson>;
    try {
      parsed = parseModelJson(rawText);
    } catch {
      return NextResponse.json({
        reply: rawText.slice(0, 3000),
        lead: null,
        warning: "Lead extraction was unavailable for this reply.",
      });
    }

    const lead = parsed.lead || {};
    const stringField = (value: unknown) => typeof value === "string" ? value.trim().slice(0, 500) : "";
    const numericScore = Number(lead.score);

    return NextResponse.json({
      reply: stringField(parsed.reply) || "Thanks for sharing that. Could you tell me a little more about your business requirement?",
      lead: {
        name: stringField(lead.name),
        company: stringField(lead.company),
        email: stringField(lead.email),
        requirement: stringField(lead.requirement),
        budget: stringField(lead.budget),
        timeline: stringField(lead.timeline),
        score: Number.isFinite(numericScore) ? Math.min(100, Math.max(0, Math.round(numericScore))) : 0,
        stage: ["New", "Discovery", "Qualified", "Demo Requested", "Nurture"].includes(String(lead.stage)) ? String(lead.stage) : "New",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected server error.";
    const isTimeout = message.toLowerCase().includes("timeout");
    return NextResponse.json(
      { error: isTimeout ? "The AI request took too long. Please try again." : "The server could not complete the AI request. Check your connection and server logs.", code: isTimeout ? "TIMEOUT" : "SERVER_ERROR" },
      { status: isTimeout ? 504 : 500 },
    );
  }
}
