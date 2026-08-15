import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How Unmark Text processes pasted text and uses optional analytics.",
  alternates: { canonical: "/privacy" }
};

export default function PrivacyPage() {
  return (
    <article className="legal-page">
      <p className="eyebrow">Last updated · 15 August 2026</p>
      <h1>Privacy</h1>
      <p>Unmark Text is designed so the text you paste into the web cleaner stays on your device. Cleaning and inspection happen in browser memory. We do not transmit, store, or train on that text.</p>

      <h2>Optional analytics</h2>
      <p>If you allow analytics, we use Google Analytics and Microsoft Clarity to understand visits, feature usage, and interface problems. Events may include the page viewed, the button used, total character count, and number of invisible characters found. They never include your pasted or cleaned text.</p>

      <h2>Your choice</h2>
      <p>Analytics storage is denied by default. The consent banner lets you allow or decline analytics. Google Consent Mode v2 and Microsoft Clarity ConsentV2 receive that choice. You can clear this site’s local storage to reset your preference.</p>

      <h2>Server API</h2>
      <p>The optional open API processes request text in memory and returns the result. The application does not intentionally log request bodies or retain submitted text. Hosting infrastructure may retain standard request metadata such as time, route, status, and IP-derived security signals.</p>

      <h2>Contact</h2>
      <p>For privacy questions, open an issue in the public GitHub repository without including private text.</p>
    </article>
  );
}
