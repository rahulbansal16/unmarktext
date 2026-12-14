import type { Metadata } from "next";
import Link from "next/link";
import { GITHUB_URL, SITE_NAME, SITE_URL } from "@/lib/site";
import { MAX_TEXT_CHARACTERS, tools } from "@/lib/mcp";

const MCP_URL = `${SITE_URL}/mcp`;

export const metadata: Metadata = {
  title: "Unmark Text for Claude: Connector Setup and Tools",
  description: "Use Unmark Text inside Claude. Remove invisible characters, strip Markdown, straighten quotes and replace em dashes with a free connector that needs no account.",
  alternates: { canonical: "/claude-connector" },
  openGraph: { type: "website", url: `${SITE_URL}/claude-connector`, title: `${SITE_NAME} for Claude` }
};

const examples = [
  "Remove the em dashes from this paragraph and use commas instead: …",
  "Check the attached file for invisible characters and show me where they are.",
  "Turn this Markdown into plain text I can paste into an email: …",
  "Clean this ChatGPT answer so it pastes cleanly into Google Docs: …"
];

export default function ClaudeConnectorPage() {
  return (
    <article className="legal-page connector-page">
      <p className="eyebrow">Claude connector · free · no account</p>
      <h1>Unmark Text for Claude</h1>
      <p>
        The Unmark Text connector gives Claude the same text tools that run on this site. Claude can remove invisible Unicode characters, strip
        Markdown, straighten curly quotes and replace em dashes for you. The connector is free and needs no sign-in.
      </p>

      <h2>Set it up</h2>
      <ol>
        <li>In Claude, open <strong>Settings → Connectors</strong>, find <strong>Unmark Text</strong> in the directory and select <strong>Connect</strong>.</li>
        <li>
          Or add it yourself: select <strong>Add custom connector</strong>, name it Unmark Text and paste this URL:
          <code className="connector-url">{MCP_URL}</code>
        </li>
        <li>In a chat, turn the connector on from the tools menu, then ask Claude to clean or check some text.</li>
      </ol>

      <h2>Tools</h2>
      <table className="comparison">
        <thead>
          <tr>
            <th>Tool</th>
            <th>What it does</th>
          </tr>
        </thead>
        <tbody>
          {tools.map((tool) => (
            <tr key={tool.name}>
              <td>
                <strong>{tool.title}</strong>
                <br />
                <code>{tool.name}</code>
              </td>
              <td>{tool.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        All tools are read-only. They return new text and never change anything in your accounts. Each call takes up to{" "}
        {MAX_TEXT_CHARACTERS.toLocaleString("en-US")} characters.
      </p>

      <h2>Things to ask</h2>
      <ul>
        {examples.map((example) => (
          <li key={example}>{example}</li>
        ))}
      </ul>

      <h2>Limits</h2>
      <div className="callout">
        <p>
          These tools change characters, not wording. They cannot remove statistical watermarks such as Google SynthID, and cleaning text does not make it
          undetectable as AI writing. <Link href="/how-ai-text-watermarks-work">How AI text watermarks work</Link> explains the difference.
        </p>
      </div>
      <h2>Checking for hidden characters</h2>
      <p>
        Claude passes text to the tools by copying it into the tool call. Two things follow from that:
      </p>
      <ul>
        <li>
          The Claude app removes invisible characters from text you type or paste into a chat message before Claude reads it, so a pasted message will always check
          clean. To check text for hidden characters, attach it as a file (.txt, .md or similar) instead.
        </li>
        <li>
          Zero-width characters in an attached file reach the tools. Unusual spaces, such as a no-break space, can turn into ordinary spaces when Claude
          copies the text.
        </li>
      </ul>
      <p>
        For an exact check of every character, use the <Link href="/invisible-character-detector">invisible character detector</Link> on this site, which
        reads the text directly in your browser. Cleaning em dashes, Markdown and curly quotes works the same either way.
      </p>

      <h2>Privacy</h2>
      <p>
        The connector processes the text Claude sends in memory and returns the result. It does not log, store or train on that text, and it does not ask
        for or receive your Claude conversation, files or account details. See the <Link href="/privacy">privacy policy</Link>.
      </p>

      <h2>Support</h2>
      <p>
        Report a problem or ask a question in the <a href={`${GITHUB_URL}/issues`}>GitHub issues</a> for this open-source project. Please don&apos;t include
        private text.
      </p>
    </article>
  );
}
