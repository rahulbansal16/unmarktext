import { describe, expect, it } from "vitest";
import { cleanAiText, locateHiddenCharacters, replaceDashes, straightenQuotes, stripMarkdown } from "../src/lib/transforms";

describe("replaceDashes", () => {
  it("turns em dashes into commas, with or without spaces", () => {
    expect(replaceDashes("The plan—simple as it is—works.").output).toBe("The plan, simple as it is, works.");
    expect(replaceDashes("The plan — simple as it is — works.").output).toBe("The plan, simple as it is, works.");
  });

  it("supports hyphen styles", () => {
    expect(replaceDashes("a—b", "spaced-hyphen").output).toBe("a - b");
    expect(replaceDashes("a — b", "hyphen").output).toBe("a-b");
  });

  it("keeps number ranges as hyphens", () => {
    expect(replaceDashes("Pages 10–12").output).toBe("Pages 10-12");
  });

  it("does not leave stray punctuation", () => {
    expect(replaceDashes("Done.— Next").output).toBe("Done. Next");
    expect(replaceDashes("It ends —\nNew line").output).toBe("It ends.\nNew line");
    expect(replaceDashes("— Quote author").output).toBe("Quote author");
  });

  it("counts dashes", () => {
    expect(replaceDashes("a—b–c").changes).toBe(2);
    expect(replaceDashes("a—b–c", "comma", false).changes).toBe(1);
  });
});

describe("straightenQuotes", () => {
  it("converts curly quotes and ellipses", () => {
    const result = straightenQuotes("“It’s fine,” she said…");
    expect(result.output).toBe("\"It's fine,\" she said...");
    expect(result.changes).toBe(4);
  });

  it("can keep ellipses", () => {
    expect(straightenQuotes("wait…", false).output).toBe("wait…");
  });
});

describe("stripMarkdown", () => {
  it("removes headings, emphasis, code and links", () => {
    const input = "## Summary\n\nThis is **bold**, *italic* and `code`. See [the docs](https://example.com).";
    expect(stripMarkdown(input).output).toBe("Summary\n\nThis is bold, italic and code. See the docs.");
  });

  it("can keep link URLs", () => {
    expect(stripMarkdown("[docs](https://example.com)", { keepLinkUrls: true }).output).toBe("docs (https://example.com)");
  });

  it("normalises bullets and drops rules", () => {
    expect(stripMarkdown("* one\n+ two\n---\n- [x] three").output).toBe("- one\n- two\n- three");
    expect(stripMarkdown("* one", { bulletStyle: "dot" }).output).toBe("• one");
  });

  it("keeps code block contents and snake_case words", () => {
    expect(stripMarkdown("```js\nconst a_b = 1;\n```\nuse my_var_name").output).toBe("const a_b = 1;\nuse my_var_name");
  });

  it("flattens tables to tab-separated rows", () => {
    expect(stripMarkdown("| a | b |\n|---|---|\n| 1 | 2 |").output).toBe("a\tb\n1\t2");
  });

  it("leaves plain text alone", () => {
    const input = "Price is 2 * 3 = 6, and that's it.";
    expect(stripMarkdown(input)).toEqual({ output: input, changes: 0 });
  });
});

describe("locateHiddenCharacters", () => {
  it("marks invisible characters and unusual spaces in place", () => {
    expect(locateHiddenCharacters("a\u200bb\u00a0c")).toEqual([
      { kind: "text", value: "a" },
      { kind: "invisible", value: "\u200b", codePoint: "U+200B", label: "Zero-width space" },
      { kind: "text", value: "b" },
      { kind: "space", value: "\u00a0", codePoint: "U+00A0", label: "No-break space" },
      { kind: "text", value: "c" }
    ]);
  });
});

describe("cleanAiText", () => {
  it("applies every selected step", () => {
    const input = "**Note:** it’s ready\u200b—ship it.";
    const result = cleanAiText(input, { invisible: true, markdown: true, quotes: true, dashes: true, dashStyle: "comma" });
    expect(result.output).toBe("Note: it's ready, ship it.");
  });

  it("skips steps that are off", () => {
    const input = "**a**—b";
    expect(cleanAiText(input, { invisible: true, markdown: false, quotes: false, dashes: false, dashStyle: "comma" }).output).toBe(input);
  });
});
