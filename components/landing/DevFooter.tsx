'use client';
import Link from 'next/link';

export function DevFooter() {
  return (
    <footer className="dev-footer">
      <div className="dev-footer__inner">
        {/* Top row */}
        <div className="dev-footer__top">
          <div className="dev-footer__brand">
            <Link href="/" className="dev-footer__logo">
              <span className="dev-footer__logo-mark">▲</span>
              loyal<span className="dev-footer__logo-dot">.ai</span>
            </Link>
            <p className="dev-footer__tagline">
              Open-source loyalty infrastructure for the edge era.
            </p>
            <div className="dev-footer__badges">
              <span className="dev-footer__badge">MIT License</span>
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="dev-footer__badge dev-footer__badge--link"
              >
                <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/>
                </svg>
                GitHub
              </a>
            </div>
          </div>

          <div className="dev-footer__links">
            <div className="dev-footer__col">
              <span className="dev-footer__col-title">Product</span>
              <Link href="#features" className="dev-footer__link">Features</Link>
              <Link href="#architecture" className="dev-footer__link">Architecture</Link>
              <Link href="#pricing" className="dev-footer__link">Pricing</Link>
              <Link href="/changelog" className="dev-footer__link">Changelog</Link>
            </div>
            <div className="dev-footer__col">
              <span className="dev-footer__col-title">Developers</span>
              <Link href="/docs" className="dev-footer__link">Documentation</Link>
              <Link href="/docs/api" className="dev-footer__link">API Reference</Link>
              <Link href="/docs/sdk" className="dev-footer__link">SDK</Link>
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="dev-footer__link">GitHub</a>
            </div>
            <div className="dev-footer__col">
              <span className="dev-footer__col-title">Company</span>
              <Link href="/about" className="dev-footer__link">About</Link>
              <Link href="/blog" className="dev-footer__link">Blog</Link>
              <Link href="/privacy" className="dev-footer__link">Privacy</Link>
              <Link href="/terms" className="dev-footer__link">Terms</Link>
            </div>
          </div>
        </div>

        {/* Bottom row */}
        <div className="dev-footer__bottom">
          <span className="dev-footer__copy">
            © {new Date().getFullYear()} Loyal.ai · Built with ♥ on Cloudflare Edge
          </span>
          <div className="dev-footer__social">
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="dev-footer__social-link" aria-label="Twitter">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path d="M12.6 1h2.4L9.6 7.4 16 15h-4.5L8 10.5 3.8 15H1.4l5.7-6.8L0 1h4.6L7.8 5.2zm-1 12.4h1.3L4.5 2.3H3.1z"/>
              </svg>
            </a>
            <a href="https://discord.com" target="_blank" rel="noopener noreferrer" className="dev-footer__social-link" aria-label="Discord">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path d="M13.5 2.5A12 12 0 0010.2 1.5a.06.06 0 00-.06.03c-.14.25-.3.58-.4.83a11.1 11.1 0 00-3.5 0 8.5 8.5 0 00-.41-.83.06.06 0 00-.06-.03A12 12 0 002.5 2.5a.06.06 0 00-.03.02C.5 5.5-.3 8.38.09 11.22a.07.07 0 00.03.04c1.27.94 2.5 1.5 3.72 1.88a.06.06 0 00.07-.03c.28-.4.54-.82.76-1.27a.06.06 0 00-.03-.09 7.8 7.8 0 01-1.12-.54.06.06 0 010-.1c.07-.06.15-.12.22-.18a.06.06 0 01.06 0c2.35 1.07 4.9 1.07 7.22 0a.06.06 0 01.06.01c.07.06.15.12.23.18a.06.06 0 010 .1 7.4 7.4 0 01-1.12.54.06.06 0 00-.04.09c.22.45.48.87.76 1.27a.06.06 0 00.07.03c1.22-.38 2.46-.94 3.72-1.88a.06.06 0 00.03-.04c.44-3.39-.73-6.24-2.38-8.7a.05.05 0 00-.03-.02zM5.5 9.38c-.76 0-1.37-.7-1.37-1.56s.6-1.56 1.37-1.56c.77 0 1.38.7 1.37 1.56 0 .86-.6 1.56-1.37 1.56zm5 0c-.76 0-1.37-.7-1.37-1.56s.6-1.56 1.37-1.56c.77 0 1.38.7 1.37 1.56 0 .86-.6 1.56-1.37 1.56z"/>
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
