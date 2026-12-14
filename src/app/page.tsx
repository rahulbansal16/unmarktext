import Link from "next/link";
import { TextCleaner } from "@/components/TextCleaner";
import { GITHUB_URL, SITE_URL } from "@/lib/site";
import { tools } from "@/lib/tools";

const faq = [
  {
    question: "What is an AI text watermark?",
    answer: "The phrase can mean two different things: hidden Unicode formatting added to copied text, or a statistical signal embedded in an AI model’s token choices. Unmark Text finds the first kind."
  },
  {
    question: "Can Unmark Text remove SynthID?",
    answer: "No generic text cleaner can honestly guarantee that. SynthID changes token probabilities while a model generates text; it is not a layer of invisible characters. Unmark removes inspectable Unicode artifacts and explains the difference."
  },
  {
    question: "Does my text leave my device?",
    answer: "No. The web cleaner runs locally in your browser. Analytics records feature usage and character counts only, never the text you paste."
  },
  {
    question: "Which invisible characters are removed?",
    answer: "The cleaner identifies zero-width spaces and joiners, bidirectional formatting marks, word joiners, soft hyphens, byte order marks, and related non-printing code points."
  }
];

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: "Unmark Text",
      url: SITE_URL,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any",
      description: "A private, browser-based invisible character inspector and text cleaner.",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }
    },
    {
      "@type": "FAQPage",
      mainEntity: faq.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer }
      }))
    }
  ]
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />

      <section className="hero">
        <div className="hero__copy">
          <p className="eyebrow">Free · private · open source</p>
          <h1>Clean the marks you <em>cannot see.</em></h1>
          <p className="hero__lede">
            Inspect AI-generated text for invisible Unicode characters, remove formatting artifacts, and copy a clean version. Everything happens on your device.
          </p>
          <div className="hero__links">
            <a className="button" href="#cleaner">Clean text now</a>
            <a className="inline-link" href={GITHUB_URL} target="_blank" rel="noreferrer">View source on GitHub ↗</a>
          </div>
        </div>
        <div className="hero__note">
          <span className="hero__note-index">01</span>
          <p><strong>An honest distinction.</strong> Invisible characters can be removed directly. Statistical watermarks such as SynthID are patterns in token selection, not hidden symbols.</p>
        </div>
      </section>

      <TextCleaner />

      <section className="principles" aria-labelledby="principles-title">
        <div className="section-heading">
          <p className="eyebrow">What this tool does</p>
          <h2 id="principles-title">Text hygiene without the theatre.</h2>
        </div>
        <div className="principle-list">
          <article>
            <span>01</span>
            <h3>Find the invisible</h3>
            <p>See the Unicode name, code point, and count for every non-printing formatting character we detect.</p>
          </article>
          <article>
            <span>02</span>
            <h3>Clean locally</h3>
            <p>Your text stays inside the browser. No account, upload, model call, or server-side retention.</p>
          </article>
          <article>
            <span>03</span>
            <h3>Keep the meaning</h3>
            <p>Ordinary words and punctuation remain untouched. The tool does not “humanize” or rewrite your ideas.</p>
          </article>
        </div>
      </section>

      <section className="related-tools" aria-labelledby="tools-title">
        <p className="eyebrow">More free tools</p>
        <h2 id="tools-title">Other text fixes</h2>
        <ul className="tool-grid">
          {tools.map((tool) => (
            <li key={tool.slug}>
              <Link href={`/${tool.slug}`}>
                <strong>{tool.name}</strong>
                <span>{tool.description}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="explain-preview">
        <div>
          <p className="eyebrow">SynthID, explained plainly</p>
          <h2>A watermark can live in the choice of words.</h2>
        </div>
        <div>
          <p>Google DeepMind’s SynthID adjusts token probabilities during generation. Detection compares the resulting pattern with what a configured detector expects. That is fundamentally different from stripping a zero-width space.</p>
          <Link className="inline-link" href="/how-ai-text-watermarks-work">Read how AI text watermarks work →</Link>
        </div>
      </section>

      <section className="faq" aria-labelledby="faq-title">
        <div className="section-heading">
          <p className="eyebrow">Straight answers</p>
          <h2 id="faq-title">Frequently asked questions</h2>
        </div>
        <div className="faq__list">
          {faq.map((item) => (
            <details key={item.question}>
              <summary>{item.question}<span aria-hidden="true">+</span></summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="closing">
        <p className="eyebrow">No black box</p>
        <h2>Use it. Inspect it. Improve it.</h2>
        <p>Unmark Text is MIT-licensed. The cleaner, API, tests, and technical notes are public.</p>
        <a className="button button--inverse" href={GITHUB_URL} target="_blank" rel="noreferrer">Explore the repository ↗</a>
      </section>
    </>
  );
}
