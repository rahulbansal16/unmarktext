import { describe, expect, it } from "vitest";
import { handleMessage, MAX_TEXT_CHARACTERS, tools } from "../src/lib/mcp";

const call = (name: string, args: Record<string, unknown>) => {
  const response = handleMessage({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } });
  if (!response || !("result" in response)) throw new Error(`Expected a result, got ${JSON.stringify(response)}`);
  return response.result as { content: { text: string }[]; structuredContent?: Record<string, unknown>; isError?: boolean };
};

describe("MCP server", () => {
  it("negotiates the protocol version", () => {
    const known = handleMessage({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "t", version: "1" } } });
    expect(known && "result" in known && known.result.protocolVersion).toBe("2025-06-18");
    const future = handleMessage({ jsonrpc: "2.0", id: 2, method: "initialize", params: { protocolVersion: "2099-01-01" } });
    expect(future && "result" in future && future.result.protocolVersion).toBe("2025-11-25");
  });

  it("returns nothing for notifications", () => {
    expect(handleMessage({ jsonrpc: "2.0", method: "notifications/initialized" })).toBeNull();
  });

  it("lists tools with titles, read-only annotations and short names", () => {
    const response = handleMessage({ jsonrpc: "2.0", id: 1, method: "tools/list" });
    const listed = response && "result" in response ? (response.result.tools as typeof tools) : [];
    expect(listed).toHaveLength(6);
    for (const tool of listed) {
      expect(tool.name.length).toBeLessThanOrEqual(64);
      expect(tool.title).toBeTruthy();
      expect(tool.annotations.readOnlyHint).toBe(true);
      expect(tool.annotations.destructiveHint).toBe(false);
    }
  });

  it("removes em dashes", () => {
    const result = call("remove_em_dashes", { text: "Ready — finally — today. Pages 10–12." });
    expect(result.structuredContent).toEqual({ output: "Ready, finally, today. Pages 10-12.", changes: 3 });
  });

  it("finds invisible characters with positions", () => {
    const result = call("find_invisible_characters", { text: "Look\u200b here\nand\u00a0there" });
    const data = result.structuredContent as { total: number; positions: { codePoint: string; line: number; column: number }[] };
    expect(data.total).toBe(2);
    expect(data.positions[0]).toMatchObject({ codePoint: "U+200B", line: 1, column: 5 });
    expect(data.positions[1]).toMatchObject({ codePoint: "U+00A0", line: 2, column: 4 });
  });

  it("removes invisible characters", () => {
    const result = call("remove_invisible_characters", { text: "a\u200bb\u00a0c" });
    expect(result.structuredContent).toEqual({ output: "ab c", changes: 2 });
  });

  it("cleans AI text in one pass", () => {
    const result = call("clean_ai_text", { text: "## Title\n\n“Done” — **now**\u200b." });
    expect((result.structuredContent as { output: string }).output).toBe("Title\n\n\"Done\", now.");
  });

  it("returns actionable tool errors", () => {
    expect(call("strip_markdown", {}).isError).toBe(true);
    const tooLong = call("straighten_quotes", { text: "a".repeat(MAX_TEXT_CHARACTERS + 1) });
    expect(tooLong.isError).toBe(true);
    expect(tooLong.content[0].text).toContain("Split it");
    expect(call("remove_em_dashes", { text: "x", style: "semicolon" }).content[0].text).toContain("comma, spaced-hyphen, hyphen");
  });

  it("rejects unknown tools and methods", () => {
    const tool = handleMessage({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "nope" } });
    expect(tool && "error" in tool && tool.error.code).toBe(-32602);
    const method = handleMessage({ jsonrpc: "2.0", id: 1, method: "sampling/createMessage" });
    expect(method && "error" in method && method.error.code).toBe(-32601);
  });
});
