"use client";

import { useMemo, useState } from "react";
import { cleanText } from "@/lib/clean-text";

const sample = "This looks normal, but it contains a zero\u200b-width space and a non-breaking\u00a0space.";

function track(event: string, values: Record<string, number> = {}) {
  window.gtag?.("event", event, values);
  window.clarity?.("event", event);
}

export function TextCleaner() {
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);
  const result = useMemo(() => cleanText(text), [text]);
  const wordCount = text.trim() ? text.trim().split(/\s+/u).length : 0;

  const runAudit = () => {
    track("text_analyzed", {
      character_count: text.length,
      invisible_count: result.removedCount
    });
    document.querySelector<HTMLDivElement>("#audit-result")?.focus();
  };

  const replaceText = () => {
    setText(result.cleaned);
    setCopied(false);
    track("text_cleaned", { invisible_count: result.removedCount });
  };

  const copyText = async () => {
    await navigator.clipboard.writeText(result.cleaned);
    setCopied(true);
    track("cleaned_text_copied");
  };

  return (
    <section className="cleaner" id="cleaner" aria-labelledby="cleaner-title">
      <div className="cleaner__bar">
        <div>
          <span className="status-dot" aria-hidden="true" />
          <span>Runs in your browser</span>
        </div>
        <button className="text-button" onClick={() => setText(sample)}>Load a marked sample</button>
      </div>

      <label className="cleaner__label" id="cleaner-title" htmlFor="text-input">
        Paste text to inspect
      </label>
      <textarea
        id="text-input"
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          setCopied(false);
        }}
        placeholder="Paste text here. Nothing is uploaded."
        spellCheck="true"
      />

      <div className="cleaner__meta" aria-live="polite">
        <span>{wordCount.toLocaleString()} words</span>
        <span>{text.length.toLocaleString()} characters</span>
      </div>

      <div className="cleaner__actions">
        <button className="button" onClick={runAudit} disabled={!text}>Inspect text</button>
        <button className="button button--ghost" onClick={() => setText("")} disabled={!text}>Clear</button>
      </div>

      <div className="audit" id="audit-result" tabIndex={-1}>
        <div className="audit__summary">
          <span className="audit__number">{result.removedCount}</span>
          <span>invisible {result.removedCount === 1 ? "character" : "characters"} found</span>
        </div>

        {result.findings.length > 0 ? (
          <ul className="findings">
            {result.findings.map((finding) => (
              <li key={finding.codePoint}>
                <span>{finding.label}</span>
                <code>{finding.codePoint}</code>
                <span>× {finding.count}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="audit__empty">No removable formatting characters detected.</p>
        )}

        <div className="audit__actions">
          <button className="button" onClick={replaceText} disabled={!text || result.cleaned === text}>
            Clean this text
          </button>
          <button className="button button--ghost" onClick={copyText} disabled={!text}>
            {copied ? "Copied" : "Copy cleaned text"}
          </button>
        </div>
      </div>
    </section>
  );
}
