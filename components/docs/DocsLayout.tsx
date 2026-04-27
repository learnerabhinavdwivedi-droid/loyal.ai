'use client';
import { useState } from 'react';
import Link from 'next/link';

/* ─── Nav data ─── */
const NAV_SECTIONS = [
  {
    label: 'Getting Started',
    items: [
      { id: 'introduction', label: 'Introduction' },
      { id: 'quickstart', label: 'Quickstart' },
      { id: 'installation', label: 'Installation' },
      { id: 'configuration', label: 'Configuration' },
    ],
  },
  {
    label: 'Core Concepts',
    items: [
      { id: 'loyalty-streaks', label: 'Loyalty Streaks' },
      { id: 'verification', label: '3-Way Verification' },
      { id: 'edge-architecture', label: 'Edge Architecture' },
      { id: 'multi-tenancy', label: 'Multi-tenancy' },
    ],
  },
  {
    label: 'API Reference',
    items: [
      { id: 'api-auth', label: 'Authentication' },
      { id: 'api-streaks', label: 'Streaks' },
      { id: 'api-firms', label: 'Firms' },
      { id: 'api-rewards', label: 'Rewards' },
    ],
  },
  {
    label: 'SDK',
    items: [
      { id: 'sdk-python', label: 'Python SDK' },
      { id: 'sdk-typescript', label: 'TypeScript SDK' },
    ],
  },
  {
    label: 'Deployment',
    items: [
      { id: 'deploy-cloudflare', label: 'Cloudflare (Recommended)' },
      { id: 'deploy-self', label: 'Self-Hosted' },
    ],
  },
];

/* ─── TOC data ─── */
const TOC = [
  { id: 'overview', label: 'Overview', level: 1 },
  { id: 'installation', label: 'Installation', level: 1 },
  { id: 'setup-env', label: 'Environment Variables', level: 2 },
  { id: 'first-firm', label: 'Create your first Firm', level: 1 },
  { id: 'verify-visit', label: 'Verify a Visit', level: 1 },
  { id: 'response-schema', label: 'Response Schema', level: 2 },
  { id: 'next-steps', label: 'Next Steps', level: 1 },
];

/* ─── Code snippet component ─── */
function DocCodeBlock({ code, language = 'bash', filename }: { code: string; language?: string; filename?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="doc-code">
      <div className="doc-code__header">
        {filename && <span className="doc-code__filename">{filename}</span>}
        <span className="doc-code__lang">{language}</span>
        <button className="doc-code__copy" onClick={handleCopy} aria-label="Copy code">
          {copied ? (
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M2 7l3 3 7-7" stroke="#4ade80" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <rect x="5" y="1" width="8" height="9" rx="1.5" stroke="currentColor" strokeWidth="1"/>
              <rect x="1" y="4" width="8" height="9" rx="1.5" stroke="currentColor" strokeWidth="1"/>
            </svg>
          )}
          <span>{copied ? 'Copied!' : 'Copy'}</span>
        </button>
      </div>
      <pre className="doc-code__pre"><code className="doc-code__code">{code}</code></pre>
    </div>
  );
}

/* ─── Main Docs Content ─── */
function DocsContent({ activeId }: { activeId: string }) {
  return (
    <article className="docs-content" aria-label="Documentation content">
      {/* Page header */}
      <div className="docs-content__header">
        <div className="docs-content__breadcrumb">
          <Link href="/" className="docs-content__breadcrumb-link">Docs</Link>
          <span className="docs-content__breadcrumb-sep">/</span>
          <span>Getting Started</span>
          <span className="docs-content__breadcrumb-sep">/</span>
          <span className="docs-content__breadcrumb-current">Quickstart</span>
        </div>
        <div className="docs-content__badges">
          <span className="docs-badge docs-badge--green">MIT License</span>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="docs-badge docs-badge--outline"
          >
            <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/>
            </svg>
            View on GitHub
          </a>
        </div>
      </div>

      <h1 className="docs-h1" id="overview">Quickstart</h1>
      <p className="docs-p docs-p--lead">
        Get your loyalty platform running in under 5 minutes on Cloudflare&apos;s global edge network.
        No servers to manage. No cold starts. Just pure edge performance.
      </p>

      {/* Callout */}
      <div className="docs-callout docs-callout--info">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="docs-callout__icon" aria-hidden="true">
          <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5"/>
          <path d="M8 5v4M8 11v.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
        <div>
          <strong>Prerequisites:</strong> You&apos;ll need a Cloudflare account and{' '}
          <code className="docs-inline-code">Node.js 20+</code> installed. A{' '}
          <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="docs-link">Clerk account</a>{' '}
          is required for authentication.
        </div>
      </div>

      {/* Installation */}
      <h2 className="docs-h2" id="installation">Installation</h2>
      <p className="docs-p">Use the official CLI to scaffold a new Loyal.ai project:</p>

      <DocCodeBlock
        language="bash"
        code={`# Create a new project
npx create-loyal-app@latest ./my-loyalty-app

# Navigate to your project
cd my-loyalty-app

# Install dependencies
npm install`}
      />

      <p className="docs-p">
        Alternatively, clone the repository directly from GitHub:
      </p>

      <DocCodeBlock
        language="bash"
        code={`git clone https://github.com/loyal-ai/loyal.ai.git
cd loyal.ai && npm install`}
      />

      {/* Env vars */}
      <h3 className="docs-h3" id="setup-env">Environment Variables</h3>
      <p className="docs-p">
        Copy the example environment file and fill in your credentials:
      </p>

      <DocCodeBlock
        language="bash"
        code="cp .env.example .env.local"
      />

      <DocCodeBlock
        filename=".env.local"
        language="bash"
        code={`# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_...
CLERK_SECRET_KEY=sk_live_...

# Cloudflare
CLOUDFLARE_ACCOUNT_ID=your_account_id
CLOUDFLARE_API_TOKEN=your_api_token

# JWT Secret (generate with: openssl rand -hex 32)
JWT_SECRET=your_super_secret_key_here

# App URL
NEXT_PUBLIC_APP_URL=https://your-domain.com`}
      />

      {/* First firm */}
      <h2 className="docs-h2" id="first-firm">Create your first Firm</h2>
      <p className="docs-p">
        A <strong>Firm</strong> represents a business that uses Loyal.ai. After signing up, create your first firm via the API:
      </p>

      <DocCodeBlock
        language="typescript"
        filename="create-firm.ts"
        code={`const response = await fetch('/api/firms', {
  method: 'POST',
  headers: {
    'Authorization': \`Bearer \${clerkToken}\`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    name: 'Mumbai Coffee Co.',
    streakTarget: 7,          // visits before reward
    rewardDescription: 'Free coffee after 7 visits',
    geofenceRadiusMeters: 100, // GPS accuracy
  }),
});

const firm = await response.json();
// → { id: 'firm_xyz123', name: 'Mumbai Coffee Co.', ... }`}
      />

      {/* Verify a visit */}
      <h2 className="docs-h2" id="verify-visit">Verify a Visit</h2>
      <p className="docs-p">
        The core of Loyal.ai is the 3-way verification endpoint. It checks the cryptographic QR,
        GPS location, and device fingerprint simultaneously:
      </p>

      <DocCodeBlock
        language="typescript"
        code={`const result = await fetch('/api/loyalty/verify', {
  method: 'POST',
  headers: { 'Authorization': \`Bearer \${token}\` },
  body: JSON.stringify({
    firmId: 'firm_xyz123',
    qrPayload: scannedQrData,      // signed JWT from QR code
    gpsCoords: {
      lat: 28.6139, lng: 77.2090  // customer's GPS
    },
    deviceFingerprint: fp.visitorId // e.g. from @fingerprintjs/fingerprintjs
  }),
});`}
      />

      {/* Response schema */}
      <h3 className="docs-h3" id="response-schema">Response Schema</h3>
      <p className="docs-p">A successful verification returns:</p>

      <DocCodeBlock
        language="json"
        code={`{
  "ok": true,
  "streak": 4,
  "streakTarget": 7,
  "rewardUnlocked": false,
  "message": "Visit verified! 3 more visits for your reward.",
  "nextVisitAfter": "2026-04-27T00:00:00.000Z"
}`}
      />

      <div className="docs-callout docs-callout--tip">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="docs-callout__icon" aria-hidden="true">
          <path d="M8 2l1.5 3 3.5.5-2.5 2.5.6 3.5L8 10l-3.1 1.5.6-3.5L3 5.5l3.5-.5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
        </svg>
        <div>
          <strong>Pro tip:</strong> Use <code className="docs-inline-code">streakTarget</code> to dynamically
          configure reward thresholds per firm. Each firm can have a different loyalty scheme.
        </div>
      </div>

      {/* Next steps */}
      <h2 className="docs-h2" id="next-steps">Next Steps</h2>
      <div className="docs-cards">
        <Link href="/docs/api" className="docs-card">
          <div className="docs-card__icon">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M4 6h12M4 10h8M4 14h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </div>
          <div>
            <div className="docs-card__title">API Reference →</div>
            <div className="docs-card__desc">Full endpoint documentation with request/response schemas.</div>
          </div>
        </Link>
        <Link href="/docs/sdk" className="docs-card">
          <div className="docs-card__icon">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M7 8L3 10l4 2M13 8l4 2-4 2M11 6l-2 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div>
            <div className="docs-card__title">Python & TypeScript SDK →</div>
            <div className="docs-card__desc">Official SDKs with async support and full type safety.</div>
          </div>
        </Link>
        <Link href="/docs/deploy-cloudflare" className="docs-card">
          <div className="docs-card__icon">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M10 3v14M3 10l7-7 7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div>
            <div className="docs-card__title">Deploy to Cloudflare →</div>
            <div className="docs-card__desc">Step-by-step guide to deploy your loyalty platform globally.</div>
          </div>
        </Link>
      </div>

      {/* Edit on GitHub */}
      <div className="docs-edit">
        <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="docs-edit__link">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/>
          </svg>
          Edit this page on GitHub
        </a>
        <span className="docs-edit__sep">·</span>
        <a href="https://github.com/issues" target="_blank" rel="noopener noreferrer" className="docs-edit__link">
          Report an issue
        </a>
      </div>

      {/* Prev / Next nav */}
      <nav className="docs-pagination" aria-label="Page navigation">
        <Link href="/docs/installation" className="docs-pagination__prev">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M10 4L6 8l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <div>
            <span className="docs-pagination__label">Previous</span>
            <span className="docs-pagination__title">Installation</span>
          </div>
        </Link>
        <Link href="/docs/loyalty-streaks" className="docs-pagination__next">
          <div>
            <span className="docs-pagination__label">Next</span>
            <span className="docs-pagination__title">Loyalty Streaks</span>
          </div>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </Link>
      </nav>
    </article>
  );
}

/* ─── Main DocsLayout component ─── */
export function DocsLayout() {
  const [activeNav, setActiveNav] = useState('quickstart');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeToc, setActiveToc] = useState('overview');

  return (
    <div className="docs-shell">
      {/* Top bar */}
      <header className="docs-topbar">
        <div className="docs-topbar__inner">
          <Link href="/" className="docs-topbar__logo">
            <span className="docs-topbar__logo-mark">▲</span>
            loyal<span className="docs-topbar__logo-dot">.ai</span>
          </Link>
          <span className="docs-topbar__divider">/</span>
          <span className="docs-topbar__section">Docs</span>

          <div className="docs-topbar__search" role="search">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.25"/>
              <path d="M9.5 9.5L12 12" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round"/>
            </svg>
            <input
              type="search"
              placeholder="Search docs..."
              className="docs-topbar__search-input"
              aria-label="Search documentation"
            />
            <kbd className="docs-topbar__kbd">⌘K</kbd>
          </div>

          <div className="docs-topbar__actions">
            <span className="docs-badge docs-badge--green">MIT License</span>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="docs-topbar__gh"
              aria-label="GitHub"
            >
              <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/>
              </svg>
            </a>
            <Link href="/" className="docs-topbar__back">← Back to site</Link>
          </div>
        </div>
      </header>

      <div className="docs-body">
        {/* Left sidebar */}
        <aside className="docs-sidebar" aria-label="Documentation navigation">
          <div className="docs-sidebar__inner">
            {NAV_SECTIONS.map((section) => (
              <div key={section.label} className="docs-sidebar__section">
                <span className="docs-sidebar__section-label">{section.label}</span>
                <ul className="docs-sidebar__list" role="list">
                  {section.items.map((item) => (
                    <li key={item.id}>
                      <button
                        className={`docs-sidebar__item ${activeNav === item.id ? 'docs-sidebar__item--active' : ''}`}
                        onClick={() => setActiveNav(item.id)}
                        aria-current={activeNav === item.id ? 'page' : undefined}
                      >
                        {item.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </aside>

        {/* Center content */}
        <main className="docs-main" id="main-content">
          <DocsContent activeId={activeNav} />
        </main>

        {/* Right TOC */}
        <aside className="docs-toc" aria-label="Table of contents">
          <div className="docs-toc__inner">
            <span className="docs-toc__title">On this page</span>
            <nav aria-label="Page sections">
              <ul className="docs-toc__list" role="list">
                {TOC.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className={`docs-toc__link docs-toc__link--level-${item.level} ${activeToc === item.id ? 'docs-toc__link--active' : ''}`}
                      onClick={() => setActiveToc(item.id)}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="docs-toc__footer">
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="docs-toc__footer-link">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/>
                </svg>
                GitHub
              </a>
              <a href="https://discord.com" target="_blank" rel="noopener noreferrer" className="docs-toc__footer-link">
                Discord
              </a>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
