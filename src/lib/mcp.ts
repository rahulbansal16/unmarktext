import { cleanText } from "./clean-text";
import { SITE_NAME, SITE_URL } from "./site";
import {
  cleanAiText,
  locateHiddenCharacters,
  replaceDashes,
  straightenQuotes,
  stripMarkdown,
  type DashStyle
} from "./transforms";

/**
 * A stateless MCP server (Streamable HTTP, JSON responses) for the Claude connector.
 * Every tool is a pure text transform: nothing is stored, logged or fetched.
 */

export const MAX_TEXT_CHARACTERS = 50_000;
const MAX_REPORTED_POSITIONS = 200;

export const SUPPORTED_PROTOCOL_VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
const LATEST_PROTOCOL_VERSION = SUPPORTED_PROTOCOL_VERSIONS[0];

type JsonObject = Record<string, unknown>;

export type JsonRpcRequest = {
  jsonrpc: "2.0";
  id?: string | number | null;
  method: string;
  params?: JsonObject;
};

export type JsonRpcResponse =
  | { jsonrpc: "2.0"; id: string | number | null; result: JsonObject }
  | { jsonrpc: "2.0"; id: string | number | null; error: { code: number; message: string } };

type ToolResult = { content: { type: "text"; text: string }[]; structuredContent?: JsonObject; isError?: boolean };

class ToolInputError extends Error {}

const textInput = {
  type: "string",
  description: `The text to process, exactly as the user gave it. Up to ${MAX_TEXT_CHARACTERS.toLocaleString("en-US")} characters.`
};

const transformOutputSchema = {
  type: "object",
  properties: {
    output: { type: "string", description: "The processed text." },
    changes: { type: "integer", description: "How many characters or marks were changed." }
  },
  required: ["output", "changes"]
};

const readOnly = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

export const tools = [
  {
    name: "clean_ai_text",
    title: "Clean AI text",
    description:
      "Clean text copied from ChatGPT, Claude, Gemini or another chatbot so it pastes as plain text. In one pass it removes invisible Unicode characters and normalizes unusual spaces, strips Markdown symbols, converts curly quotes to straight quotes and replaces em dashes. Each step can be turned off. It does not remove statistical watermarks such as SynthID and does not change wording.",
    inputSchema: {
      type: "object",
      properties: {
        text: textInput,
        remove_invisible: { type: "boolean", default: true, description: "Remove zero-width and other invisible characters and normalize unusual spaces." },
        strip_markdown: { type: "boolean", default: true, description: "Remove Markdown symbols such as **, ## and link syntax." },
        straighten_quotes: { type: "boolean", default: true, description: "Convert curly quotes to straight quotes and … to three dots." },
        replace_dashes: { type: "boolean", default: true, description: "Replace em dashes." },
        dash_style: { type: "string", enum: ["comma", "spaced-hyphen", "hyphen"], default: "comma", description: "What an em dash becomes." }
      },
      required: ["text"],
      additionalProperties: false
    },
    outputSchema: transformOutputSchema,
    annotations: { title: "Clean AI text", ...readOnly }
  },
  {
    name: "remove_em_dashes",
    title: "Remove em dashes",
    description:
      "Replace every em dash in text with a comma, a spaced hyphen or a plain hyphen, without leaving double spaces or doubled punctuation. En dashes in number ranges such as 10–12 become 10-12.",
    inputSchema: {
      type: "object",
      properties: {
        text: textInput,
        style: { type: "string", enum: ["comma", "spaced-hyphen", "hyphen"], default: "comma", description: "What an em dash becomes." },
        include_en_dashes: { type: "boolean", default: true, description: "Also replace en dashes." }
      },
      required: ["text"],
      additionalProperties: false
    },
    outputSchema: transformOutputSchema,
    annotations: { title: "Remove em dashes", ...readOnly }
  },
  {
    name: "strip_markdown",
    title: "Strip Markdown",
    description:
      "Convert Markdown to plain text. Removes heading marks, bold and italic markers, backticks, blockquote marks and link and image syntax while keeping the words. Lists keep a simple bullet, tables become tab-separated rows, and words like snake_case stay intact.",
    inputSchema: {
      type: "object",
      properties: {
        text: textInput,
        keep_link_urls: { type: "boolean", default: false, description: "Keep link targets as 'label (url)'." },
        bullet_style: { type: "string", enum: ["hyphen", "dot"], default: "hyphen", description: "Bullet used for list items: '- ' or '• '." }
      },
      required: ["text"],
      additionalProperties: false
    },
    outputSchema: transformOutputSchema,
    annotations: { title: "Strip Markdown", ...readOnly }
  },
  {
    name: "straighten_quotes",
    title: "Straighten quotes",
    description:
      "Convert smart (curly) quotes to straight quotes: “ ” „ « » become \" and ‘ ’ ‚ become '. Optionally converts the ellipsis character … to three dots. Useful before pasting into code, CSV files, terminals or forms.",
    inputSchema: {
      type: "object",
      properties: {
        text: textInput,
        convert_ellipsis: { type: "boolean", default: true, description: "Convert … to three dots." }
      },
      required: ["text"],
      additionalProperties: false
    },
    outputSchema: transformOutputSchema,
    annotations: { title: "Straighten quotes", ...readOnly }
  },
  {
    name: "find_invisible_characters",
    title: "Find invisible characters",
    description:
      "Report the invisible Unicode characters (zero-width spaces, joiners, direction marks, byte order marks, soft hyphens) and unusual spaces in text, with each character's name, code point, count and line and column. Does not change the text. Pass the text character for character. Chat apps can remove invisible characters from pasted messages, so if pasted text checks clean, say the check may be incomplete and suggest attaching the text as a file.",
    inputSchema: {
      type: "object",
      properties: { text: textInput },
      required: ["text"],
      additionalProperties: false
    },
    outputSchema: {
      type: "object",
      properties: {
        total: { type: "integer", description: "Number of hidden characters found." },
        summary: {
          type: "array",
          items: {
            type: "object",
            properties: { codePoint: { type: "string" }, name: { type: "string" }, kind: { type: "string" }, count: { type: "integer" } },
            required: ["codePoint", "name", "kind", "count"]
          }
        },
        positions: {
          type: "array",
          description: `Where each character is, up to ${MAX_REPORTED_POSITIONS}.`,
          items: {
            type: "object",
            properties: { codePoint: { type: "string" }, line: { type: "integer" }, column: { type: "integer" }, context: { type: "string" } },
            required: ["codePoint", "line", "column", "context"]
          }
        },
        positionsTruncated: { type: "boolean" }
      },
      required: ["total", "summary", "positions", "positionsTruncated"]
    },
    annotations: { title: "Find invisible characters", ...readOnly }
  },
  {
    name: "remove_invisible_characters",
    title: "Remove invisible characters",
    description:
      "Remove zero-width spaces, joiners, direction marks, byte order marks, soft hyphens and other invisible Unicode characters from text, and replace unusual spaces such as no-break spaces with normal spaces. Visible text is unchanged.",
    inputSchema: {
      type: "object",
      properties: {
        text: textInput,
        normalize_spaces: { type: "boolean", default: true, description: "Replace no-break and other unusual spaces with a normal space." }
      },
      required: ["text"],
      additionalProperties: false
    },
    outputSchema: transformOutputSchema,
    annotations: { title: "Remove invisible characters", ...readOnly }
  }
] as const;

export type ToolName = (typeof tools)[number]["name"];

const readText = (args: JsonObject) => {
  const text = args.text;
  if (typeof text !== "string") throw new ToolInputError("The text argument is required and must be a string.");
  if (text.length > MAX_TEXT_CHARACTERS) {
    throw new ToolInputError(
      `The text is ${text.length.toLocaleString("en-US")} characters; the limit is ${MAX_TEXT_CHARACTERS.toLocaleString("en-US")}. Split it into smaller parts and call the tool for each.`
    );
  }
  return text;
};

const readBoolean = (args: JsonObject, key: string, fallback: boolean) => {
  const value = args[key];
  if (value === undefined || value === null) return fallback;
  if (typeof value !== "boolean") throw new ToolInputError(`${key} must be true or false.`);
  return value;
};

function readEnum<T extends string>(args: JsonObject, key: string, allowed: readonly T[], fallback: T): T {
  const value = args[key];
  if (value === undefined || value === null) return fallback;
  if (typeof value !== "string" || !allowed.includes(value as T)) {
    throw new ToolInputError(`${key} must be one of: ${allowed.join(", ")}.`);
  }
  return value as T;
}

const dashStyles: readonly DashStyle[] = ["comma", "spaced-hyphen", "hyphen"];

const success = (structured: JsonObject): ToolResult => ({
  content: [{ type: "text", text: JSON.stringify(structured) }],
  structuredContent: structured
});

function findInvisible(text: string) {
  const summary = new Map<string, { codePoint: string; name: string; kind: string; count: number }>();
  const positions: { codePoint: string; line: number; column: number; context: string }[] = [];
  let total = 0;
  let line = 1;
  let column = 1;
  const characters = [...text];

  characters.forEach((character, index) => {
    const segment = locateHiddenCharacters(character)[0];
    if (segment && segment.kind !== "text") {
      total += 1;
      const entry = summary.get(segment.codePoint) ?? { codePoint: segment.codePoint, name: segment.label, kind: segment.kind === "space" ? "unusual space" : "invisible", count: 0 };
      entry.count += 1;
      summary.set(segment.codePoint, entry);
      if (positions.length < MAX_REPORTED_POSITIONS) {
        const before = characters.slice(Math.max(0, index - 12), index).join("");
        const after = characters.slice(index + 1, index + 13).join("");
        positions.push({ codePoint: segment.codePoint, line, column, context: `${before}[${segment.codePoint}]${after}`.replace(/\n/gu, " ") });
      }
    }
    if (character === "\n") {
      line += 1;
      column = 1;
    } else {
      column += 1;
    }
  });

  return {
    total,
    summary: [...summary.values()].sort((a, b) => b.count - a.count),
    positions,
    positionsTruncated: total > positions.length
  };
}

export function callTool(name: string, args: JsonObject): ToolResult {
  try {
    switch (name) {
      case "clean_ai_text": {
        const text = readText(args);
        return success(cleanAiText(text, {
          invisible: readBoolean(args, "remove_invisible", true),
          markdown: readBoolean(args, "strip_markdown", true),
          quotes: readBoolean(args, "straighten_quotes", true),
          dashes: readBoolean(args, "replace_dashes", true),
          dashStyle: readEnum(args, "dash_style", dashStyles, "comma")
        }));
      }
      case "remove_em_dashes": {
        const text = readText(args);
        return success(replaceDashes(text, readEnum(args, "style", dashStyles, "comma"), readBoolean(args, "include_en_dashes", true)));
      }
      case "strip_markdown": {
        const text = readText(args);
        return success(stripMarkdown(text, {
          keepLinkUrls: readBoolean(args, "keep_link_urls", false),
          bulletStyle: readEnum(args, "bullet_style", ["hyphen", "dot"] as const, "hyphen")
        }));
      }
      case "straighten_quotes": {
        const text = readText(args);
        return success(straightenQuotes(text, readBoolean(args, "convert_ellipsis", true)));
      }
      case "find_invisible_characters":
        return success(findInvisible(readText(args)));
      case "remove_invisible_characters": {
        const text = readText(args);
        const normalizeSpaces = readBoolean(args, "normalize_spaces", true);
        const found = findInvisible(text);
        const result = cleanText(text, { normalizeSpaces, normalizeUnicode: false });
        const changes = normalizeSpaces ? found.total : result.removedCount;
        return success({ output: result.cleaned, changes });
      }
      default:
        throw new ToolInputError(`Unknown tool: ${name}.`);
    }
  } catch (error) {
    if (error instanceof ToolInputError) {
      return { content: [{ type: "text", text: error.message }], isError: true };
    }
    throw error;
  }
}

const isRequest = (value: unknown): value is JsonRpcRequest =>
  typeof value === "object" && value !== null && (value as JsonObject).jsonrpc === "2.0" && typeof (value as JsonObject).method === "string";

/** Handle one JSON-RPC message. Returns null for notifications, which get no response. */
export function handleMessage(message: unknown): JsonRpcResponse | null {
  if (!isRequest(message)) {
    return { jsonrpc: "2.0", id: null, error: { code: -32600, message: "Invalid request: expected a JSON-RPC 2.0 message with a method." } };
  }

  const id = message.id;
  if (id === undefined) return null;

  const params = (message.params ?? {}) as JsonObject;
  const reply = (result: JsonObject): JsonRpcResponse => ({ jsonrpc: "2.0", id, result });
  const fail = (code: number, text: string): JsonRpcResponse => ({ jsonrpc: "2.0", id, error: { code, message: text } });

  switch (message.method) {
    case "initialize": {
      const requested = typeof params.protocolVersion === "string" ? params.protocolVersion : LATEST_PROTOCOL_VERSION;
      return reply({
        protocolVersion: SUPPORTED_PROTOCOL_VERSIONS.includes(requested) ? requested : LATEST_PROTOCOL_VERSION,
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: "unmark-text", title: SITE_NAME, version: "1.0.0", websiteUrl: SITE_URL },
        instructions:
          "Unmark Text tools clean and inspect text: invisible Unicode characters, Markdown symbols, curly quotes and em dashes. They are deterministic and do not change wording. They cannot remove statistical watermarks such as SynthID."
      });
    }
    case "ping":
      return reply({});
    case "tools/list":
      return reply({ tools: tools as unknown as JsonObject[] });
    case "tools/call": {
      const name = params.name;
      if (typeof name !== "string" || !tools.some((tool) => tool.name === name)) {
        return fail(-32602, `Unknown tool: ${String(name)}. Available tools: ${tools.map((tool) => tool.name).join(", ")}.`);
      }
      const args = typeof params.arguments === "object" && params.arguments !== null ? (params.arguments as JsonObject) : {};
      return reply(callTool(name, args) as unknown as JsonObject);
    }
    case "resources/list":
      return reply({ resources: [] });
    case "prompts/list":
      return reply({ prompts: [] });
    default:
      return fail(-32601, `Method not found: ${message.method}.`);
  }
}
