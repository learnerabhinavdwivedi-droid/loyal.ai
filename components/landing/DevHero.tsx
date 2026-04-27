'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';

const TERMINAL_LINES = [
  { type: 'cmd', content: 'npx create-loyal-app@latest ./my-loyalty' },
  { type: 'out', content: '✓ Cloning template...' },
  { type: 'out', content: '✓ Installing dependencies...' },
  { type: 'out', content: '✓ Configuring Cloudflare D1...' },
  { type: 'out', content: '✓ Setting up Clerk Auth...' },
  { type: 'success', content: '✓ Ready to deploy in 12s' },
  { type: 'cmd', content: 'wrangler deploy' },
  { type: 'success', content: '🚀 Deployed to edge in 3.2s' },
];

const TECH_STACK = [
  { name: 'Cloudflare', abbr: 'CF' },
  { name: 'Next.js', abbr: 'Next' },
  { name: 'TypeScript', abbr: 'TS' },
  { name: 'SQLite / D1', abbr: 'D1' },
  { name: 'Clerk', abbr: 'Auth' },
  { name: 'Python SDK', abbr: 'Py' },
  { name: 'Wrangler', abbr: 'WR' },
  { name: 'MIT License', abbr: 'MIT' },
];

export function DevHero() {
  const [mounted, setMounted] = useState(false);
  const [visibleLines, setVisibleLines] = useState(0);

  useEffect(() => {
    setMounted(true);
    // Stagger terminal lines appearing
    let i = 0;
    const interval = setInterval(() => {
      i++;
      setVisibleLines(i);
      if (i >= TERMINAL_LINES.length) clearInterval(interval);
    }, 380);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="hero-section" aria-label="Hero">
      {/* Background */}
      <div className="hero-bg" aria-hidden="true">
        <img src="/hero-bg.png" alt="" className="hero-bg__img" />
        <div className="hero-bg__overlay" />
        <div className="hero-bg__grid" />
      </div>

      {/* Glow orbs */}
      <div className="hero-glow hero-glow--1" aria-hidden="true" />
      <div className="hero-glow hero-glow--2" aria-hidden="true" />
      <div className="hero-glow hero-glow--3" aria-hidden="true" />

      <div className="hero-content">
        {/* Eyebrow */}
        <div className={`hero-eyebrow ${mounted ? 'hero-eyebrow--visible' : ''}`}>
          <span className="hero-eyebrow__dot" aria-hidden="true" />
          <span>Open Source · Self-Hostable · Edge Native</span>
          <span className="hero-eyebrow__sep" aria-hidden="true">·</span>
          <a
            href="https://github.com/loyal-ai/loyal.ai"
            target="_blank"
            rel="noopener noreferrer"
            className="hero-eyebrow__star"
            id="hero-github-star"
          >
            <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M8 .25a.75.75 0 01.673.418l1.882 3.815 4.21.612a.75.75 0 01.416 1.279l-3.046 2.97.719 4.192a.75.75 0 01-1.088.791L8 12.347l-3.766 1.98a.75.75 0 01-1.088-.79l.72-4.194L.818 6.374a.75.75 0 01.416-1.28l4.21-.611L7.327.668A.75.75 0 018 .25z"/>
            </svg>
            2.4k
          </a>
        </div>

        {/* Headline */}
        <h1 className={`hero-headline ${mounted ? 'hero-headline--visible' : ''}`}>
          Your own loyalty.
          <br />
          Your own{' '}
          <span className="hero-headline__accent">infrastructure.</span>
        </h1>

        {/* Subtitle */}
        <p className={`hero-subtitle ${mounted ? 'hero-subtitle--visible' : ''}`}>
          The open-source loyalty platform built on Cloudflare Edge.{' '}
          <br className="hero-subtitle__break" />
          Deploy in minutes. Own your data. Zero vendor lock-in.
        </p>

        {/* CTAs */}
        <div className={`hero-ctas ${mounted ? 'hero-ctas--visible' : ''}`}>
          <Link href="/sign-up" className="hero-btn-primary" id="hero-deploy-now">
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true">
              <path d="M7.5 1v13M1.5 7.5l6 6 6-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Deploy Now
          </Link>
          <Link href="/docs" className="hero-btn-secondary" id="hero-read-docs">
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true">
              <path d="M3.5 1.5h8a1 1 0 011 1v10a1 1 0 01-1 1h-8a1 1 0 01-1-1v-10a1 1 0 011-1zm0 4h8m-8 3h5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round"/>
            </svg>
            Read Documentation
          </Link>
          <a
            href="https://github.com/loyal-ai/loyal.ai"
            target="_blank"
            rel="noopener noreferrer"
            className="hero-btn-ghost"
            id="hero-github"
          >
            <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/>
            </svg>
            Star on GitHub
          </a>
        </div>

        {/* Terminal */}
        <div className={`hero-terminal ${mounted ? 'hero-terminal--visible' : ''}`} aria-label="Deployment terminal">
          <div className="hero-terminal__header">
            <span className="hero-terminal__dot hero-terminal__dot--red" />
            <span className="hero-terminal__dot hero-terminal__dot--yellow" />
            <span className="hero-terminal__dot hero-terminal__dot--green" />
            <span className="hero-terminal__title">Terminal — loyal.ai</span>
            <span className="hero-terminal__badge">bash</span>
          </div>
          <div className="hero-terminal__body">
            {TERMINAL_LINES.slice(0, visibleLines).map((line, i) => (
              <div
                key={i}
                className={`hero-terminal__line ${
                  line.type === 'out' ? 'hero-terminal__line--muted' : ''
                } hero-terminal__line--appear`}
              >
                {line.type === 'cmd' && (
                  <span className="hero-terminal__prompt">$</span>
                )}
                {line.type === 'out' && (
                  <span className="hero-terminal__indent" />
                )}
                <span
                  className={
                    line.type === 'success'
                      ? 'hero-terminal__success'
                      : line.type === 'cmd'
                      ? `hero-terminal__cmd${i === TERMINAL_LINES.length - 1 && visibleLines === TERMINAL_LINES.length ? ' hero-terminal__cursor' : ''}`
                      : 'hero-terminal__output'
                  }
                >
                  {line.content}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Stats bar */}
        <div className={`hero-stats ${mounted ? 'hero-stats--visible' : ''}`} aria-label="Platform statistics">
          <div className="hero-stat">
            <span className="hero-stat__value">2.4k</span>
            <span className="hero-stat__label">GitHub Stars</span>
          </div>
          <div className="hero-stat__divider" />
          <div className="hero-stat">
            <span className="hero-stat__value">MIT</span>
            <span className="hero-stat__label">License</span>
          </div>
          <div className="hero-stat__divider" />
          <div className="hero-stat">
            <span className="hero-stat__value">99.9%</span>
            <span className="hero-stat__label">Uptime SLA</span>
          </div>
          <div className="hero-stat__divider" />
          <div className="hero-stat">
            <span className="hero-stat__value">&lt;10ms</span>
            <span className="hero-stat__label">Edge Latency</span>
          </div>
          <div className="hero-stat__divider" />
          <div className="hero-stat">
            <span className="hero-stat__value">300+</span>
            <span className="hero-stat__label">Edge Locations</span>
          </div>
        </div>
      </div>

      {/* Tech Stack Banner */}
      <div className={`hero-stack ${mounted ? 'hero-stack--visible' : ''}`} aria-label="Technology stack">
        <p className="hero-stack__label">Built on</p>
        <div className="hero-stack__items">
          {TECH_STACK.map((t) => (
            <div key={t.name} className="hero-stack__item" title={t.name}>
              <span className="hero-stack__item-abbr">{t.abbr}</span>
              <span className="hero-stack__item-name">{t.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
