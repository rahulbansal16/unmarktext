import Link from "next/link";
import { GITHUB_URL } from "@/lib/site";

export function Footer() {
  return (
    <footer className="site-footer">
      <div>
        <span className="wordmark wordmark--footer">Unmark Text</span>
        <p>Open-source text hygiene, with honest limits.</p>
      </div>
      <nav aria-label="Footer navigation">
        <Link href="/tools">Tools</Link>
        <Link href="/chatgpt-text-cleaner">ChatGPT text cleaner</Link>
        <Link href="/em-dash-remover">Em dash remover</Link>
        <Link href="/claude-connector">Claude connector</Link>
        <Link href="/how-ai-text-watermarks-work">Watermark guide</Link>
        <Link href="/privacy">Privacy</Link>
        <Link href="/terms">Terms</Link>
        <a href={GITHUB_URL} target="_blank" rel="noreferrer">Source code ↗</a>
      </nav>
    </footer>
  );
}
