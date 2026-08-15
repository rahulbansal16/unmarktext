import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms",
  description: "Terms for using the Unmark Text web cleaner and API.",
  alternates: { canonical: "/terms" }
};

export default function TermsPage() {
  return (
    <article className="legal-page">
      <p className="eyebrow">Last updated · 15 August 2026</p>
      <h1>Terms</h1>
      <p>Unmark Text is provided as an informational text-hygiene utility. Use it only with content you are authorized to process and in accordance with applicable laws, policies, and disclosure requirements.</p>
      <h2>No guarantee</h2>
      <p>The tool identifies specific Unicode formatting characters. It does not guarantee removal or detection of statistical watermarks, establish human authorship, or provide a definitive AI-content determination.</p>
      <h2>Acceptable use</h2>
      <p>Do not use the service to misrepresent authorship, evade required provenance disclosures, interfere with safety systems, or process unlawful content.</p>
      <h2>Open-source software</h2>
      <p>The source code is available under the MIT License. The hosted service is offered as-is and may change or be withdrawn.</p>
    </article>
  );
}
