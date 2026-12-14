import Link from "next/link";
import { GITHUB_URL } from "@/lib/site";

export function Header() {
  return (
    <header className="site-header">
      <Link className="wordmark" href="/" aria-label="Unmark Text home">
        <span className="wordmark__symbol" aria-hidden="true">U</span>
        <span>Unmark Text</span>
      </Link>
      <nav className="site-nav" aria-label="Primary navigation">
        <Link href="/#cleaner">Cleaner</Link>
        <Link href="/tools">Tools</Link>
        <Link href="/how-ai-text-watermarks-work">How watermarks work</Link>
        <a href={GITHUB_URL} target="_blank" rel="noreferrer">GitHub ↗</a>
      </nav>
    </header>
  );
}
