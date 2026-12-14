import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How Unmark Text processes pasted text and uses optional analytics.",
  alternates: { canonical: "/privacy" }
};

export default function PrivacyPage() {
  return (
    <article className="legal-page">
      <p className="eyebrow">Last updated · 14 December 2026</p>
      <h1>Privacy</h1>
      <p>Unmark Text is designed so the text you paste into the web cleaner stays on your device. Cleaning and inspection happen in browser memory. We do not transmit, store, or train on that text.</p>

      <h2>Optional analytics</h2>
      <p>If you allow analytics, we use Google Analytics and Microsoft Clarity to understand visits, feature usage, and interface problems. Events may include the page viewed, the button used, total character count, and number of invisible characters found. They never include your pasted or cleaned text.</p>

      <h2>Your choice</h2>
      <p>Analytics storage is denied by default. The consent banner lets you allow or decline analytics. Google Consent Mode v2 and Microsoft Clarity ConsentV2 receive that choice. You can clear this site’s local storage to reset your preference.</p>

      <h2>Server API</h2>
      <p>The optional open API processes request text in memory and returns the result. The application does not intentionally log request bodies or retain submitted text. Hosting infrastructure may retain standard request metadata such as time, route, status, and IP-derived security signals.</p>

      <h2>Claude connector</h2>
      <p>The Unmark Text connector for Claude (the MCP server at unmarktext.com/mcp) receives only the text and options Claude sends in each tool call. It processes that text in memory and returns the result. It does not log, store, share or train on submitted text, and it does not request or receive your Claude conversation history, files, memory or account details. There is no account, cookie or tracking in the connector. Hosting infrastructure may retain standard request metadata such as time, route, status and IP-derived security signals for a short period.</p>

      <h2>Contact</h2>
      <p>For privacy questions, open an issue in the public GitHub repository without including private text.</p>
    </article>
  );
}
