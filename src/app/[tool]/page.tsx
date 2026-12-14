import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TextTool } from "@/components/TextTool";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { getTool, tools } from "@/lib/tools";

export const dynamicParams = false;

export function generateStaticParams() {
  return tools.map((tool) => ({ tool: tool.slug }));
}

type Props = { params: Promise<{ tool: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tool = getTool((await params).tool);
  if (!tool) return {};
  return {
    title: { absolute: `${tool.title} | ${SITE_NAME}` },
    description: tool.description,
    alternates: { canonical: `/${tool.slug}` },
    openGraph: { type: "website", url: `${SITE_URL}/${tool.slug}`, title: tool.title, description: tool.description },
    twitter: { card: "summary_large_image", title: tool.title, description: tool.description }
  };
}

export default async function ToolRoute({ params }: Props) {
  const tool = getTool((await params).tool);
  if (!tool) notFound();

  const url = `${SITE_URL}/${tool.slug}`;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: tool.name,
        url,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any",
        description: tool.description,
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }
      },
      {
        "@type": "HowTo",
        name: tool.h1,
        step: tool.steps.map((text, index) => ({ "@type": "HowToStep", position: index + 1, text }))
      },
      {
        "@type": "FAQPage",
        mainEntity: tool.faq.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer }
        }))
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Tools", item: `${SITE_URL}/tools` },
          { "@type": "ListItem", position: 2, name: tool.name, item: url }
        ]
      }
    ]
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />

      <section className="tool-hero">
        <p className="eyebrow"><Link href="/tools">Tools</Link> / {tool.eyebrow}</p>
        <h1>{tool.h1}</h1>
        <p className="hero__lede">{tool.lede}</p>
      </section>

      <TextTool toolId={tool.id} sample={tool.sample} />

      <section className="principles" aria-labelledby="how-title">
        <div className="section-heading">
          <p className="eyebrow">How to use it</p>
          <h2 id="how-title">Three steps.</h2>
        </div>
        <div className="principle-list principle-list--steps">
          {tool.steps.map((step, index) => (
            <article key={step}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <p>{step}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="faq" aria-labelledby="faq-title">
        <div className="section-heading">
          <p className="eyebrow">Straight answers</p>
          <h2 id="faq-title">Frequently asked questions</h2>
        </div>
        <div className="faq__list">
          {tool.faq.map((item) => (
            <details key={item.question}>
              <summary>{item.question}<span aria-hidden="true">+</span></summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="related-tools" aria-labelledby="related-title">
        <p className="eyebrow">More free tools</p>
        <h2 id="related-title">Other text fixes</h2>
        <ul className="tool-grid">
          {tools.filter((other) => other.slug !== tool.slug).map((other) => (
            <li key={other.slug}>
              <Link href={`/${other.slug}`}>
                <strong>{other.name}</strong>
                <span>{other.description}</span>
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
