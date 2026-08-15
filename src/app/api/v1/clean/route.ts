import { NextRequest, NextResponse } from "next/server";
import { cleanText } from "@/lib/clean-text";

const maxCharacters = 50_000;

export async function POST(request: NextRequest) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const text = typeof body === "object" && body !== null && "text" in body
    ? (body as { text?: unknown }).text
    : undefined;

  if (typeof text !== "string") {
    return NextResponse.json({ error: "The text field must be a string." }, { status: 400 });
  }

  if (text.length > maxCharacters) {
    return NextResponse.json({ error: `Text must be ${maxCharacters.toLocaleString()} characters or fewer.` }, { status: 413 });
  }

  const result = cleanText(text);
  return NextResponse.json({
    ...result,
    originalLength: text.length,
    cleanedLength: result.cleaned.length
  });
}
