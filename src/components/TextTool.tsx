"use client";

import { useMemo, useState } from "react";
import { cleanText } from "@/lib/clean-text";
import type { ToolId } from "@/lib/tools";
import {
  cleanAiText,
  locateHiddenCharacters,
  replaceDashes,
  straightenQuotes,
  stripMarkdown,
  type DashStyle,
  type TransformResult
} from "@/lib/transforms";

const previewLimit = 20_000;

function track(event: string, values: Record<string, number | string> = {}) {
  window.gtag?.("event", event, values);
  window.clarity?.("event", event);
}

type Settings = {
  dashStyle: DashStyle;
  enDashes: boolean;
  ellipsis: boolean;
  keepLinkUrls: boolean;
  dotBullets: boolean;
  invisible: boolean;
  markdown: boolean;
  quotes: boolean;
  dashes: boolean;
};

const defaults: Settings = {
  dashStyle: "comma",
  enDashes: true,
  ellipsis: true,
  keepLinkUrls: false,
  dotBullets: false,
  invisible: true,
  markdown: true,
  quotes: true,
  dashes: true
};

function runTool(toolId: ToolId, text: string, s: Settings): TransformResult {
  switch (toolId) {
    case "em-dash-remover":
      return replaceDashes(text, s.dashStyle, s.enDashes);
    case "remove-markdown":
      return stripMarkdown(text, { keepLinkUrls: s.keepLinkUrls, bulletStyle: s.dotBullets ? "dot" : "hyphen" });
    case "smart-quotes":
      return straightenQuotes(text, s.ellipsis);
    case "invisible-character-detector": {
      const result = cleanText(text, { normalizeUnicode: false });
      const spaces = locateHiddenCharacters(text).filter((segment) => segment.kind === "space").length;
      return { output: result.cleaned, changes: result.removedCount + spaces };
    }
    case "ai-text-cleaner":
      return cleanAiText(text, s);
  }
}

const changeNoun: Record<ToolId, [string, string]> = {
  "ai-text-cleaner": ["fix", "fixes"],
  "em-dash-remover": ["dash", "dashes"],
  "remove-markdown": ["Markdown mark", "Markdown marks"],
  "smart-quotes": ["character", "characters"],
  "invisible-character-detector": ["hidden character", "hidden characters"]
};

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="tool-option">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span>{label}</span>
    </label>
  );
}

function DashChoice({ value, onChange }: { value: DashStyle; onChange: (value: DashStyle) => void }) {
  const choices: [DashStyle, string][] = [
    ["comma", "Comma ( , )"],
    ["spaced-hyphen", "Spaced hyphen ( - )"],
    ["hyphen", "Hyphen (-)"]
  ];
  return (
    <fieldset className="tool-choice">
      <legend>Replace with</legend>
      {choices.map(([choice, label]) => (
        <label key={choice}>
          <input type="radio" name="dash-style" checked={value === choice} onChange={() => onChange(choice)} />
          <span>{label}</span>
        </label>
      ))}
    </fieldset>
  );
}

function HiddenPreview({ text }: { text: string }) {
  const segments = useMemo(() => locateHiddenCharacters(text.slice(0, previewLimit)), [text]);
  return (
    <div className="tool-preview" aria-label="Text with hidden characters highlighted">
      {segments.map((segment, index) =>
        segment.kind === "text" ? (
          <span key={index}>{segment.value}</span>
        ) : (
          <mark key={index} className={`hidden-mark hidden-mark--${segment.kind}`} title={`${segment.label} ${segment.codePoint}`}>
            {segment.kind === "space" ? "␣" : "◆"}
            <small>{segment.codePoint.replace("U+", "")}</small>
          </mark>
        )
      )}
      {text.length > previewLimit && <p className="tool-preview__more">Preview shows the first {previewLimit.toLocaleString()} characters. Cleaning covers all of it.</p>}
    </div>
  );
}

export function TextTool({ toolId, sample }: { toolId: ToolId; sample: string }) {
  const [text, setText] = useState("");
  const [settings, setSettings] = useState<Settings>(defaults);
  const [copied, setCopied] = useState(false);
  const result = useMemo(() => runTool(toolId, text, settings), [toolId, text, settings]);
  const set = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    setSettings((current) => ({ ...current, [key]: value }));
    setCopied(false);
  };
  const [one, many] = changeNoun[toolId];

  const copyOutput = async () => {
    await navigator.clipboard.writeText(result.output);
    setCopied(true);
    track("tool_output_copied", { tool: toolId, input_chars: text.length, output_chars: result.output.length, changes: result.changes });
  };

  return (
    <section className="cleaner tool" id="tool" aria-labelledby="tool-input-label">
      <div className="cleaner__bar">
        <div>
          <span className="status-dot" aria-hidden="true" />
          <span>Runs in your browser. Nothing is uploaded.</span>
        </div>
        <button
          className="text-button"
          onClick={() => {
            setText(sample);
            setCopied(false);
            track("tool_sample_loaded", { tool: toolId });
          }}
        >
          Load a sample
        </button>
      </div>

      <div className="tool-options">
        {toolId === "em-dash-remover" && (
          <>
            <DashChoice value={settings.dashStyle} onChange={(value) => set("dashStyle", value)} />
            <Check label="Also replace en dashes (–)" checked={settings.enDashes} onChange={(value) => set("enDashes", value)} />
          </>
        )}
        {toolId === "remove-markdown" && (
          <>
            <Check label="Keep link URLs" checked={settings.keepLinkUrls} onChange={(value) => set("keepLinkUrls", value)} />
            <Check label="Use • for bullets" checked={settings.dotBullets} onChange={(value) => set("dotBullets", value)} />
          </>
        )}
        {toolId === "smart-quotes" && (
          <Check label="Convert … to ..." checked={settings.ellipsis} onChange={(value) => set("ellipsis", value)} />
        )}
        {toolId === "ai-text-cleaner" && (
          <>
            <Check label="Hidden characters" checked={settings.invisible} onChange={(value) => set("invisible", value)} />
            <Check label="Markdown symbols" checked={settings.markdown} onChange={(value) => set("markdown", value)} />
            <Check label="Curly quotes" checked={settings.quotes} onChange={(value) => set("quotes", value)} />
            <Check label="Em dashes to commas" checked={settings.dashes} onChange={(value) => set("dashes", value)} />
          </>
        )}
        {toolId === "invisible-character-detector" && (
          <p className="tool-legend">
            <mark className="hidden-mark hidden-mark--invisible">◆</mark> invisible character
            <mark className="hidden-mark hidden-mark--space">␣</mark> unusual space
          </p>
        )}
      </div>

      <div className="tool-panes">
        <div className="tool-pane">
          <label className="cleaner__label" id="tool-input-label" htmlFor="tool-input">Your text</label>
          <textarea
            id="tool-input"
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              setCopied(false);
            }}
            placeholder="Paste text here."
            spellCheck="false"
          />
        </div>
        <div className="tool-pane tool-pane--output">
          <p className="cleaner__label">{toolId === "invisible-character-detector" ? "Where they are" : "Result"}</p>
          {toolId === "invisible-character-detector" ? (
            text ? <HiddenPreview text={text} /> : <p className="tool-placeholder">Highlighted text appears here.</p>
          ) : (
            <textarea value={result.output} readOnly aria-label="Result" placeholder="The result appears here." />
          )}
        </div>
      </div>

      <div className="tool-footer" aria-live="polite">
        <span>
          <strong>{result.changes.toLocaleString()}</strong> {result.changes === 1 ? one : many} found
        </span>
        <div className="tool-footer__actions">
          <button className="button button--ghost" onClick={() => setText("")} disabled={!text}>Clear</button>
          <button className="button" onClick={copyOutput} disabled={!text}>
            {copied ? "Copied" : toolId === "invisible-character-detector" ? "Copy without them" : "Copy result"}
          </button>
        </div>
      </div>
    </section>
  );
}
