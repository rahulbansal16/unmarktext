import { NextRequest, NextResponse } from "next/server";
import { handleMessage, type JsonRpcResponse } from "@/lib/mcp";

// Stateless MCP endpoint (Streamable HTTP transport, JSON responses only).
// Request bodies are processed in memory and never logged or stored.

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Authorization, Mcp-Session-Id, Mcp-Protocol-Version, Last-Event-ID",
  "Access-Control-Expose-Headers": "Mcp-Session-Id, Mcp-Protocol-Version"
};

const maxBodyBytes = 1_000_000;

const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: corsHeaders });

export async function POST(request: NextRequest) {
  const raw = await request.text();
  if (raw.length > maxBodyBytes) {
    return json({ jsonrpc: "2.0", id: null, error: { code: -32600, message: "Request body is too large. Send at most 50,000 characters of text per call." } }, 413);
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error: the request body must be valid JSON." } }, 400);
  }

  if (Array.isArray(body)) {
    const responses = body.map(handleMessage).filter((response): response is JsonRpcResponse => response !== null);
    return responses.length ? json(responses) : new NextResponse(null, { status: 202, headers: corsHeaders });
  }

  const response = handleMessage(body);
  return response ? json(response) : new NextResponse(null, { status: 202, headers: corsHeaders });
}

// This server sends no server-initiated messages, so there is no SSE stream to open.
export function GET() {
  return new NextResponse("This is the Unmark Text MCP endpoint. Add https://unmarktext.com/mcp as a connector in Claude. Setup: https://unmarktext.com/claude-connector", {
    status: 405,
    headers: { ...corsHeaders, Allow: "POST, OPTIONS", "Content-Type": "text/plain; charset=utf-8" }
  });
}

export function DELETE() {
  return new NextResponse(null, { status: 405, headers: { ...corsHeaders, Allow: "POST, OPTIONS" } });
}

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}
