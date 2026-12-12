import { NextResponse } from "next/server";
import { explainWithAI } from "@/lib/ai/provider";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Send a valid JSON request." }, { status: 400 }); }
  const code = body && typeof body === "object" ? (body as { code?: unknown }).code : undefined;
  const language = body && typeof body === "object" ? (body as { language?: unknown }).language : undefined;
  if (typeof code !== "string" || !code.trim()) return NextResponse.json({ error: "Paste a code snippet first." }, { status: 400 });
  if (code.length > 20_000) return NextResponse.json({ error: "This first AI walkthrough is limited to 20,000 characters. Try a smaller snippet." }, { status: 413 });
  if (typeof language !== "string" || language.length > 80) return NextResponse.json({ error: "Choose a language or framework before asking AI to explain the snippet." }, { status: 400 });

  try {
    return NextResponse.json(await explainWithAI(code, language));
  } catch (error) {
    const message = error instanceof Error ? error.message : "The AI explanation failed. Try again.";
    const status = message.startsWith("AI is not configured") ? 503 : message.startsWith("AI request failed") ? 502 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
