import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "How AI Text Watermarks Work",
  description: "A practical guide to SynthID, statistical AI text watermarks, invisible Unicode characters, detection limits, and what text cleaners can actually remove.",
  alternates: { canonical: "/how-ai-text-watermarks-work" },
  openGraph: {
    type: "article",
    url: `${SITE_URL}/how-ai-text-watermarks-work`,
    title: "How AI Text Watermarks Work",
    description: "SynthID, statistical signals, invisible characters, and the limits of text cleaners."
  }
};

const articleData = {
  "@context": "https://schema.org",
  "@type": "TechArticle",
  headline: "How AI Text Watermarks Work",
  description: "A practical guide to statistical AI text watermarks and invisible Unicode artifacts.",
  datePublished: "2026-08-15",
  dateModified: "2026-08-15",
  author: { "@type": "Organization", name: "Unmark Text", url: SITE_URL },
  publisher: { "@type": "Organization", name: "Unmark Text", url: SITE_URL },
  mainEntityOfPage: `${SITE_URL}/how-ai-text-watermarks-work`
};

export default function WatermarkGuide() {
  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleData) }} />
      <header className="article-hero">
        <p className="eyebrow">Field guide · 8 minute read</p>
        <h1>How AI text watermarks actually work</h1>
        <p className="article-hero__lede">“Invisible watermark” describes several unrelated techniques. Knowing which one you are dealing with changes what can be detected, cleaned, or verified.</p>
        <div className="article-meta">
          <span>Published 15 August 2026</span>
          <span>Reviewed against primary sources</span>
        </div>
      </header>

      <div className="article-layout">
        <aside className="article-toc" aria-label="On this page">
          <p>On this page</p>
          <a href="#two-meanings">Two meanings</a>
          <a href="#synthid">How SynthID works</a>
          <a href="#detection">Detection</a>
          <a href="#cleaning">What cleaners remove</a>
          <a href="#limits">Practical limits</a>
          <a href="#sources">Primary sources</a>
        </aside>

        <div className="article-body">
          <h2 id="two-meanings">Two meanings of “AI watermark”</h2>
          <p>People use the phrase for both hidden formatting characters and statistical generation signals. They are not interchangeable.</p>

          <table className="comparison">
            <thead>
              <tr><th>Type</th><th>Where it lives</th><th>Can a text cleaner remove it?</th></tr>
            </thead>
            <tbody>
              <tr><td>Invisible Unicode</td><td>Literal code points in copied text</td><td>Yes, when those characters are identified</td></tr>
              <tr><td>Statistical watermark</td><td>A pattern across token choices</td><td>No, not by deleting hidden characters</td></tr>
              <tr><td>Metadata</td><td>A file or document container</td><td>Sometimes, but not from plain pasted text</td></tr>
            </tbody>
          </table>

          <p>A zero-width space is a real character. It has a Unicode code point even though it occupies no visible width. A statistical watermark is different: every displayed character can be ordinary, while the sequence still carries a detectable pattern.</p>

          <h2 id="synthid">How SynthID changes generated text</h2>
          <p>Language models generate text one token at a time. At each step, the model assigns probabilities to possible next tokens. Google DeepMind explains that SynthID adds information by modulating those probabilities during generation.</p>
          <p>The resulting word choices create a pattern that a detector can score. Nothing needs to be appended to the final text, and there may be no unusual Unicode characters to find.</p>

          <div className="callout">
            <p><strong>Key point:</strong> SynthID is applied while a compatible model generates text. It is not a post-processing stamp that a browser can simply delete.</p>
          </div>

          <p>The open-source reference implementation uses a watermark configuration containing keys, n-gram length, and sampling parameters. Different configurations create different watermarks. Google’s repository also notes that its reference classes are research examples rather than a production service.</p>

          <h2 id="detection">Why generic detection is difficult</h2>
          <p>The reference implementation offers mean, weighted-mean, and Bayesian scoring approaches. But detection is tied to the watermark configuration. The Bayesian detector must be trained for each unique watermarking key on representative watermarked and unwatermarked data.</p>
          <p>Text length matters too. Google reports that SynthID works best on longer, varied responses. A short sentence contains less evidence than an essay. A score is therefore a likelihood under a particular detector, not universal proof of authorship.</p>

          <h2 id="cleaning">What Unmark Text removes</h2>
          <p>Unmark Text audits literal formatting artifacts: zero-width spaces and joiners, bidirectional controls, word joiners, byte order marks, soft hyphens, and unusual spacing characters. These can appear through copy-and-paste, document conversion, web editors, or deliberate insertion.</p>
          <p>The cleaner performs deterministic transformations in your browser. It does not paraphrase, call a language model, or claim to erase a statistical watermark. That narrow scope is intentional: the result is inspectable and reproducible.</p>

          <h3>Be careful with multilingual text</h3>
          <p>Joiners and direction marks can be meaningful in Arabic, Persian, Hebrew, Indic scripts, and emoji sequences. Review cleaned multilingual text before publishing it. The audit lists exactly what it found so you can make an informed choice.</p>

          <h2 id="limits">Practical limits</h2>
          <ul>
            <li>No absence-of-watermark result proves that a human wrote the text.</li>
            <li>No generic cleaner can verify every provider’s private watermark.</li>
            <li>Rewriting text can change statistical properties, but that is not the same as deterministic removal.</li>
            <li>Provenance systems are one signal and should not be used alone for high-stakes decisions.</li>
          </ul>

          <h2 id="sources">Primary sources and further reading</h2>
          <ul>
            <li><a href="https://deepmind.google/blog/watermarking-ai-generated-text-and-video-with-synthid/" target="_blank" rel="noreferrer">Google DeepMind: Watermarking AI-generated text and video with SynthID</a></li>
            <li><a href="https://github.com/google-deepmind/synthid-text" target="_blank" rel="noreferrer">Google DeepMind: SynthID Text reference implementation</a></li>
            <li><a href="https://doi.org/10.1038/s41586-024-08025-4" target="_blank" rel="noreferrer">Nature: Scalable watermarking for identifying large language model outputs</a></li>
            <li><a href="https://ai.google.dev/responsible/docs/safeguards/synthid" target="_blank" rel="noreferrer">Google AI for Developers: SynthID Text guide</a></li>
          </ul>

          <div className="callout">
            <p>Ready to inspect a document? <Link href="/#cleaner">Open the free invisible character cleaner</Link>.</p>
          </div>
        </div>
      </div>
    </article>
  );
}
