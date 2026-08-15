import { describe, expect, it } from "vitest";
import { analyzeText, cleanText } from "../src/lib/clean-text";

describe("cleanText", () => {
  it("removes invisible formatting characters", () => {
    const result = cleanText("hello\u200b world\ufeff");
    expect(result.cleaned).toBe("hello world");
    expect(result.removedCount).toBe(2);
  });

  it("normalizes unusual spaces", () => {
    expect(cleanText("hello\u00a0world").cleaned).toBe("hello world");
  });

  it("preserves ordinary text", () => {
    const input = "A normal paragraph — including punctuation.";
    expect(cleanText(input).cleaned).toBe(input);
  });

  it("reports character names and counts", () => {
    expect(analyzeText("a\u200bb\u200bc")).toEqual([
      { codePoint: "U+200B", count: 2, label: "Zero-width space" }
    ]);
  });
});
