'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';

export function DevNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`dev-navbar ${scrolled ? 'dev-navbar--scrolled' : ''}`}>
      <div className="dev-navbar__inner">
        {/* Logo */}
        <Link href="/" className="dev-navbar__logo" id="nav-logo">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true" className="dev-navbar__logo-icon">
            <path d="M9 2L2 6v6l7 4 7-4V6L9 2z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" fill="rgba(255,255,255,0.08)"/>
            <path d="M2 6l7 4 7-4M9 10v8" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round"/>
          </svg>
          <span className="dev-navbar__logo-name">loyal<span className="dev-navbar__logo-dot">.ai</span></span>
        </Link>

        {/* Center Nav */}
        <nav className="dev-navbar__nav" aria-label="Main navigation">
          <Link href="#features" className="dev-navbar__link">Features</Link>
          <Link href="#architecture" className="dev-navbar__link">Architecture</Link>
          <Link href="/docs" className="dev-navbar__link">Docs</Link>
          <Link href="#pricing" className="dev-navbar__link">Pricing</Link>
          <a
            href="https://github.com/loyal-ai/loyal.ai"
            target="_blank"
            rel="noopener noreferrer"
            className="dev-navbar__link"
          >
            GitHub
          </a>
        </nav>

        {/* Right CTA */}
        <div className="dev-navbar__actions">
          <span className="dev-navbar__badge" aria-label="MIT License">MIT License</span>
          <Link href="/sign-in" className="dev-navbar__btn-ghost" id="nav-signin">Sign In</Link>
          <Link href="/sign-up" className="dev-navbar__btn-primary" id="nav-get-started">
            Get Started
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none" aria-hidden="true">
              <path d="M2.5 6.5h8M6.5 2.5l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </Link>

          {/* Mobile hamburger */}
          <button
            className="dev-navbar__hamburger"
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <nav className="dev-navbar__mobile-menu" aria-label="Mobile navigation">
          <Link href="#features" className="dev-navbar__mobile-link" onClick={() => setMenuOpen(false)}>Features</Link>
          <Link href="#architecture" className="dev-navbar__mobile-link" onClick={() => setMenuOpen(false)}>Architecture</Link>
          <Link href="/docs" className="dev-navbar__mobile-link" onClick={() => setMenuOpen(false)}>Docs</Link>
          <Link href="#pricing" className="dev-navbar__mobile-link" onClick={() => setMenuOpen(false)}>Pricing</Link>
          <a href="https://github.com/loyal-ai/loyal.ai" target="_blank" rel="noopener noreferrer" className="dev-navbar__mobile-link">GitHub</a>
          <div className="dev-navbar__mobile-actions">
            <Link href="/sign-in" className="dev-navbar__btn-ghost" onClick={() => setMenuOpen(false)}>Sign In</Link>
            <Link href="/sign-up" className="dev-navbar__btn-primary" onClick={() => setMenuOpen(false)}>Get Started →</Link>
          </div>
        </nav>
      )}
    </header>
  );
}
