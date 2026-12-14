import { cleanText, invisibleCodePoints, invisibleLabel, unusualSpacePattern } from "./clean-text";

export type DashStyle = "comma" | "spaced-hyphen" | "hyphen";

export type TransformResult = {
  output: string;
  changes: number;
};

const count = (text: string, pattern: RegExp) => text.match(pattern)?.length ?? 0;

/**
 * Replace em dashes (and optionally en dashes) the way an editor would.
 * "word—word" and "word — word" both become "word, word" in comma mode.
 * En dashes between numbers ("1–3") always become a plain hyphen ("1-3").
 */
export function replaceDashes(text: string, style: DashStyle = "comma", includeEnDashes = true): TransformResult {
  const emPattern = /[ \t]*[—―][ \t]*/gu;
  const numericEnPattern = /(\d)[ \t]*–[ \t]*(\d)/gu;
  const enPattern = /[ \t]*–[ \t]*/gu;

  const replacement = style === "comma" ? ", " : style === "spaced-hyphen" ? " - " : "-";
  let changes = count(text, /[—―]/gu);
  let output = text;

  if (includeEnDashes) {
    changes += count(text, /–/gu);
    output = output.replace(numericEnPattern, "$1-$2");
  }

  output = output.replace(emPattern, (match, offset: number, whole: string) => {
    const before = whole.slice(0, offset);
    const after = whole.slice(offset + match.length);
    // A dash at the start of a line, or before a line break, has no sentence to join.
    if (!before || /\n$/u.test(before)) return "";
    if (!after || /^\n/u.test(after)) return style === "comma" ? "." : "";
    if (style === "comma" && /[,.;:!?]$/u.test(before)) return " ";
    return replacement;
  });

  if (includeEnDashes) {
    output = output.replace(enPattern, (match, offset: number, whole: string) => {
      const before = whole.slice(0, offset);
      if (!before || /\n$/u.test(before)) return "";
      return style === "hyphen" ? "-" : " - ";
    });
  }

  // "word, , word" or ",." can appear when a dash sat next to punctuation.
  output = output.replace(/,\s*([,.;:!?])/gu, "$1");

  return { output, changes };
}

/** Convert typographic quotes, apostrophes, primes and ellipses to plain ASCII. */
export function straightenQuotes(text: string, convertEllipsis = true): TransformResult {
  const doubles = /[“”„‟″«»]/gu;
  const singles = /[‘’‚‛′]/gu;
  let changes = count(text, doubles) + count(text, singles);
  let output = text.replace(doubles, '"').replace(singles, "'");

  if (convertEllipsis) {
    changes += count(text, /…/gu);
    output = output.replace(/…/gu, "...");
  }

  return { output, changes };
}

export type MarkdownOptions = {
  keepLinkUrls?: boolean;
  bulletStyle?: "hyphen" | "dot";
};

/** Strip Markdown syntax and keep readable plain text, the way it should paste into an email or a doc. */
export function stripMarkdown(text: string, options: MarkdownOptions = {}): TransformResult {
  const { keepLinkUrls = false, bulletStyle = "hyphen" } = options;
  const bullet = bulletStyle === "dot" ? "• " : "- ";
  let changes = 0;

  const lines = text.replace(/\r\n?/gu, "\n").split("\n");
  const out: string[] = [];
  let inFence = false;

  for (const rawLine of lines) {
    let line = rawLine;

    if (/^\s*(```|~~~)/u.test(line)) {
      inFence = !inFence;
      changes += 1;
      continue;
    }

    if (inFence) {
      out.push(line);
      continue;
    }

    // Horizontal rules and table separator rows carry no words.
    if (/^\s{0,3}([-*_])(\s*\1){2,}\s*$/u.test(line) || /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/u.test(line)) {
      changes += 1;
      continue;
    }

    const replaceLine = (pattern: RegExp, replacement: string | ((...args: string[]) => string)) => {
      const next = line.replace(pattern, replacement as never);
      if (next !== line) changes += 1;
      line = next;
    };

    replaceLine(/^(\s{0,3})#{1,6}\s+(.*?)\s*#*\s*$/u, "$1$2");
    replaceLine(/^(\s*)>\s?/u, "$1");
    replaceLine(/^(\s*)[-*+]\s+\[[ xX]\]\s+/u, `$1${bullet}`);
    replaceLine(/^(\s*)[-*+]\s+/u, `$1${bullet}`);

    if (/^\s*\|.*\|\s*$/u.test(line)) {
      line = line.trim().replace(/^\||\|$/gu, "").split("|").map((cell) => cell.trim()).join("\t");
      changes += 1;
    }

    replaceLine(/!\[([^\]]*)\]\([^)]*\)/gu, "$1");
    replaceLine(/\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/gu, (_match, label: string, url: string) =>
      keepLinkUrls && label !== url ? `${label} (${url})` : label
    );
    replaceLine(/`([^`]+)`/gu, "$1");
    replaceLine(/(\*\*|__)(?=\S)(.+?)(?<=\S)\1/gu, "$2");
    replaceLine(/(^|[^\w*])\*(?=\S)([^*\n]+?)(?<=\S)\*(?!\w)/gu, "$1$2");
    replaceLine(/(^|[^\w_])_(?=\S)([^_\n]+?)(?<=\S)_(?!\w)/gu, "$1$2");
    replaceLine(/~~(?=\S)(.+?)(?<=\S)~~/gu, "$1");

    out.push(line);
  }

  const output = out.join("\n").replace(/\n{3,}/gu, "\n\n");
  return { output, changes };
}

export type CharacterSegment =
  | { kind: "text"; value: string }
  | { kind: "invisible"; value: string; codePoint: string; label: string }
  | { kind: "space"; value: string; codePoint: string; label: string };

const spaceLabels = new Map<number, string>([
  [0x00a0, "No-break space"],
  [0x1680, "Ogham space mark"],
  [0x2000, "En quad"],
  [0x2001, "Em quad"],
  [0x2002, "En space"],
  [0x2003, "Em space"],
  [0x2004, "Three-per-em space"],
  [0x2005, "Four-per-em space"],
  [0x2006, "Six-per-em space"],
  [0x2007, "Figure space"],
  [0x2008, "Punctuation space"],
  [0x2009, "Thin space"],
  [0x200a, "Hair space"],
  [0x202f, "Narrow no-break space"],
  [0x205f, "Medium mathematical space"],
  [0x3000, "Ideographic space"]
]);

const formatCodePoint = (value: number) => `U+${value.toString(16).toUpperCase().padStart(4, "0")}`;

/** Split text into plain runs and individually marked hidden characters, for an inline highlight view. */
export function locateHiddenCharacters(text: string): CharacterSegment[] {
  const segments: CharacterSegment[] = [];
  let buffer = "";

  const flush = () => {
    if (buffer) segments.push({ kind: "text", value: buffer });
    buffer = "";
  };

  for (const character of text) {
    const codePoint = character.codePointAt(0) ?? 0;
    if (invisibleCodePoints.has(codePoint)) {
      flush();
      segments.push({ kind: "invisible", value: character, codePoint: formatCodePoint(codePoint), label: invisibleLabel(codePoint) });
    } else if (spaceLabels.has(codePoint)) {
      flush();
      segments.push({ kind: "space", value: character, codePoint: formatCodePoint(codePoint), label: spaceLabels.get(codePoint) ?? "Unusual space" });
    } else {
      buffer += character;
    }
  }

  flush();
  return segments;
}

export type AiCleanOptions = {
  invisible: boolean;
  markdown: boolean;
  quotes: boolean;
  dashes: boolean;
  dashStyle: DashStyle;
};

/** One pass that makes chatbot output paste cleanly: hidden characters, Markdown, curly quotes and dashes. */
export function cleanAiText(text: string, options: AiCleanOptions): TransformResult {
  let output = text;
  let changes = 0;

  if (options.invisible) {
    const result = cleanText(output);
    changes += result.removedCount + count(output, unusualSpacePattern);
    output = result.cleaned;
  }
  if (options.markdown) {
    const result = stripMarkdown(output);
    changes += result.changes;
    output = result.output;
  }
  if (options.quotes) {
    const result = straightenQuotes(output);
    changes += result.changes;
    output = result.output;
  }
  if (options.dashes) {
    const result = replaceDashes(output, options.dashStyle);
    changes += result.changes;
    output = result.output;
  }

  return { output, changes };
}
