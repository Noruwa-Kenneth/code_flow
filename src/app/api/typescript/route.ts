import { NextResponse } from "next/server";
import { explainTypeScript } from "@/engines/typescript/typescript-analyzer";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Send a valid JSON request." }, { status: 400 }); }
  const code = body && typeof body === "object" ? (body as { code?: unknown }).code : undefined;
  if (typeof code !== "string" || !code.trim()) return NextResponse.json({ error: "Paste a TypeScript snippet first." }, { status: 400 });
  if (code.length > 30_000) return NextResponse.json({ error: "The standalone TypeScript reader is limited to 30,000 characters per snippet." }, { status: 413 });
  try { return NextResponse.json({ steps: explainTypeScript(code) }); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "The TypeScript snippet could not be read." }, { status: 422 }); }
}
