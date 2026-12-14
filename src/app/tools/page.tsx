import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "@/lib/site";
import { tools } from "@/lib/tools";

export const metadata: Metadata = {
  title: "Free Text Cleaning Tools",
  description: "Free, private text tools: remove em dashes, strip Markdown, convert smart quotes, find invisible characters and clean text copied from ChatGPT.",
  alternates: { canonical: "/tools" },
  openGraph: { type: "website", url: `${SITE_URL}/tools`, title: "Free Text Cleaning Tools" }
};

export default function ToolsIndex() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: tools.map((tool, index) => ({ "@type": "ListItem", position: index + 1, name: tool.name, url: `${SITE_URL}/${tool.slug}` }))
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <section className="tool-hero">
        <p className="eyebrow">Free · private · open source</p>
        <h1>Text tools</h1>
        <p className="hero__lede">Small, single-purpose fixes for text you copy from chatbots, documents and the web. Each one runs in your browser.</p>
      </section>
      <section className="related-tools related-tools--index">
        <ul className="tool-grid">
          {tools.map((tool) => (
            <li key={tool.slug}>
              <Link href={`/${tool.slug}`}>
                <strong>{tool.name}</strong>
                <span>{tool.description}</span>
              </Link>
            </li>
          ))}
          <li>
            <Link href="/">
              <strong>Invisible character remover</strong>
              <span>The main Unmark Text cleaner: find and remove every non-printing Unicode character.</span>
            </Link>
          </li>
        </ul>
      </section>
    </>
  );
}
