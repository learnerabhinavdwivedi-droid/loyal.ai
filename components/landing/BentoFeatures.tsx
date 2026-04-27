'use client';
import { useState } from 'react';

/* ─── Syntax tokenizer ─── */
type Token = { type: 'keyword' | 'string' | 'comment' | 'number' | 'fn' | 'prop' | 'plain'; text: string };

function tokenizeLine(line: string, lang: string): Token[] {
  if (!line.trim()) return [{ type: 'plain', text: line || ' ' }];

  // Comments
  if (lang === 'sql' && line.trim().startsWith('--'))
    return [{ type: 'comment', text: line }];
  if ((lang === 'typescript' || lang === 'python') && line.trim().startsWith('//'))
    return [{ type: 'comment', text: line }];
  if (lang === 'python' && line.trim().startsWith('#'))
    return [{ type: 'comment', text: line }];

  const tokens: Token[] = [];
  let rest = line;

  const patterns: Array<{ type: Token['type']; re: RegExp }> = [
    { type: 'comment', re: /^(\/\/.*|#.*|--.*)/  },
    { type: 'string',  re: /^('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`|f"[^"]*")/ },
    { type: 'keyword', re: /^(const|let|var|await|async|return|import|from|export|function|class|def|self|if|else|for|in|not|and|or|True|False|None|CREATE|TABLE|INDEX|ON|PRIMARY|KEY|DEFAULT|NOT|NULL|REFERENCES|INSERT|SELECT|WHERE|BOOLEAN|TEXT|INTEGER|TIMESTAMP)\b/ },
    { type: 'fn',      re: /^([a-zA-Z_][a-zA-Z0-9_]*)(?=\s*\()/ },
    { type: 'number',  re: /^(\d+\.?\d*)/ },
    { type: 'prop',    re: /^([a-zA-Z_][a-zA-Z0-9_]*)(?=\s*:)/ },
    { type: 'plain',   re: /^([a-zA-Z_$][a-zA-Z0-9_$]*)/ },
    { type: 'plain',   re: /^([^\w\s"'`]+|\s+)/ },
  ];

  while (rest.length > 0) {
    let matched = false;
    for (const { type, re } of patterns) {
      const m = rest.match(re);
      if (m) {
        tokens.push({ type, text: m[0] });
        rest = rest.slice(m[0].length);
        matched = true;
        break;
      }
    }
    if (!matched) {
      tokens.push({ type: 'plain', text: rest[0] });
      rest = rest.slice(1);
    }
  }

  return tokens;
}

const TOKEN_COLORS: Record<Token['type'], string> = {
  keyword: '#7dd3fc',   // sky blue
  string:  '#86efac',   // green
  comment: '#4b5563',   // gray
  number:  '#fbbf24',   // amber
  fn:      '#c084fc',   // purple
  prop:    '#94a3b8',   // slate
  plain:   '#e2e8f0',   // near-white
};

/* ─── Code block component ─── */
function CodeBlock({ code, lang, label }: { code: string; lang: string; label: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const lines = code.split('\n');

  return (
    <div className="code-block" role="region" aria-label={`${label} code example`}>
      <div className="code-block__header">
        <div className="code-block__dots" aria-hidden="true">
          <span className="code-block__dot code-block__dot--red" />
          <span className="code-block__dot code-block__dot--yellow" />
          <span className="code-block__dot code-block__dot--green" />
        </div>
        <span className="code-block__lang">{label}</span>
        <button className="code-block__copy" onClick={handleCopy} aria-label="Copy code">
          {copied ? (
            <>
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <path d="M2 6l3 3 5-5" stroke="#4ade80" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <span>Copied!</span>
            </>
          ) : (
            <>
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <rect x="4" y="1" width="7" height="8" rx="1.5" stroke="currentColor" strokeWidth="1"/>
                <rect x="1" y="3" width="7" height="8" rx="1.5" stroke="currentColor" strokeWidth="1"/>
              </svg>
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="code-block__pre">
        <code className="code-block__code">
          {lines.map((line, i) => (
            <div key={i} className="code-block__line">
              <span className="code-block__line-num" aria-hidden="true">{i + 1}</span>
              <span className="code-block__line-content">
                {tokenizeLine(line, lang).map((tok, j) => (
                  <span key={j} style={{ color: TOKEN_COLORS[tok.type] }}>{tok.text}</span>
                ))}
              </span>
            </div>
          ))}
        </code>
      </pre>
    </div>
  );
}

/* ─── Interactive "Hover to decode" card ─── */
function HoverDecodeCard() {
  const [hovered, setHovered] = useState(false);

  const encoded = 'eyJhbGciOiJIUzI1NiJ9\n.eyJmaXJtIjoiZmlybV94eXoiLCJ0cyI6MTcxNDI0NjQwMH0\n.Kx2rT9mNvQpL8s3hB4cWjY6fDqZeAuVoIbXnMkPy0CE';
  const decoded = JSON.stringify(
    { header: { alg: 'HS256' }, payload: { firm: 'firm_xyz', ts: 1714246400, exp: 1714332800 }, sig: '✓ valid' },
    null, 2
  );

  return (
    <div
      className={`hover-decode ${hovered ? 'hover-decode--active' : ''}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      role="button"
      tabIndex={0}
      aria-label="Hover to decode QR JWT token"
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
    >
      <div className="hover-decode__hint">
        {hovered ? (
          <><span className="hover-decode__badge hover-decode__badge--green">✓ Decoded</span></>
        ) : (
          <><span className="hover-decode__badge">Hover to decode</span></>
        )}
      </div>
      <div className="hover-decode__content">
        <pre className="hover-decode__pre">
          <code style={{ color: hovered ? '#86efac' : '#6b7280', fontSize: '11px', lineHeight: 1.7, fontFamily: 'var(--dev-mono)', whiteSpace: 'pre', display: 'block', transition: 'color 0.3s' }}>
            {hovered ? decoded : encoded}
          </code>
        </pre>
      </div>
      <div className="hover-decode__footer">
        <span style={{ fontSize: '10px', color: '#4b5563' }}>Cryptographic QR payload · HMAC-SHA256</span>
      </div>
    </div>
  );
}

/* ─── Architecture flow diagram ─── */
function ArchitectureDiagram() {
  return (
    <div className="arch-diagram" aria-label="Architecture diagram">
      <div className="arch-flow">
        {/* Step 1 */}
        <div className="arch-node">
          <div className="arch-node__icon">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <rect x="3" y="4" width="14" height="12" rx="2" stroke="currentColor" strokeWidth="1.25"/>
              <path d="M7 9h6M7 12h4" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round"/>
            </svg>
          </div>
          <div className="arch-node__label">Customer App</div>
          <div className="arch-node__sub">Scans QR + GPS</div>
        </div>

        <div className="arch-arrow">
          <svg width="40" height="20" viewBox="0 0 40 20" fill="none" aria-hidden="true">
            <path d="M4 10 H34" stroke="currentColor" strokeWidth="1" strokeDasharray="4 2" className="arch-arrow__line"/>
            <path d="M30 6l6 4-6 4" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span className="arch-arrow__label">POST /verify</span>
        </div>

        {/* Step 2 */}
        <div className="arch-node arch-node--highlight">
          <div className="arch-node__icon">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.25"/>
              <path d="M7 10l2 2 4-4" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="arch-node__label">CF Worker</div>
          <div className="arch-node__sub">verify(qr, gps, fp)</div>
        </div>

        <div className="arch-arrow">
          <svg width="40" height="20" viewBox="0 0 40 20" fill="none" aria-hidden="true">
            <path d="M4 10 H34" stroke="currentColor" strokeWidth="1" strokeDasharray="4 2" className="arch-arrow__line"/>
            <path d="M30 6l6 4-6 4" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span className="arch-arrow__label">streak++</span>
        </div>

        {/* Step 3 */}
        <div className="arch-node">
          <div className="arch-node__icon">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <ellipse cx="10" cy="7" rx="7" ry="3" stroke="currentColor" strokeWidth="1.25"/>
              <path d="M3 7v6c0 1.66 3.134 3 7 3s7-1.34 7-3V7" stroke="currentColor" strokeWidth="1.25"/>
            </svg>
          </div>
          <div className="arch-node__label">D1 Edge DB</div>
          <div className="arch-node__sub">SQLite globally</div>
        </div>

        <div className="arch-arrow">
          <svg width="40" height="20" viewBox="0 0 40 20" fill="none" aria-hidden="true">
            <path d="M4 10 H34" stroke="currentColor" strokeWidth="1" strokeDasharray="4 2" className="arch-arrow__line"/>
            <path d="M30 6l6 4-6 4" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span className="arch-arrow__label">JWT</span>
        </div>

        {/* Step 4 */}
        <div className="arch-node">
          <div className="arch-node__icon">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M10 3a7 7 0 100 14A7 7 0 0010 3z" stroke="currentColor" strokeWidth="1.25"/>
              <path d="M10 7v3l2 2" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round"/>
            </svg>
          </div>
          <div className="arch-node__label">Clerk Auth</div>
          <div className="arch-node__sub">Multi-tenant</div>
        </div>
      </div>

      <div className="arch-infra">
        <span className="arch-infra__label">Cloudflare KV · R2 Storage · Workers AI · Edge Locations: 300+</span>
      </div>
    </div>
  );
}

/* ─── Code snippets ─── */
const CODE_API = `// POST /api/loyalty/verify — Edge Worker
const response = await fetch('/api/loyalty/verify', {
  method: 'POST',
  headers: {
    'Authorization': \`Bearer \${token}\`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    firmId: 'firm_xyz123',
    userId: 'usr_abc789',
    qrPayload: scanResult,      // signed JWT
    gpsCoords: { lat: 28.6139, lng: 77.2090 },
    deviceFingerprint: fp.id,
  }),
});

const { streak, reward, ok } = await response.json();
// → { streak: 7, reward: 'Coffee on us!', ok: true }`;

const CODE_SCHEMA = `-- D1 Schema (Cloudflare SQLite Edge)
CREATE TABLE loyalty_streaks (
  id         TEXT PRIMARY KEY DEFAULT (uuid()),
  firm_id    TEXT NOT NULL REFERENCES firms(id),
  user_id    TEXT NOT NULL,
  streak_n   INTEGER NOT NULL DEFAULT 0,
  last_visit TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  verified   BOOLEAN NOT NULL DEFAULT FALSE
);

-- GPS geofence index
CREATE INDEX idx_streaks_firm_user
  ON loyalty_streaks(firm_id, user_id);`;

const CODE_PYTHON = `# loyalty_sdk.py — Self-hosted SDK
import httpx

class LoyaltyClient:
    def __init__(self, base_url: str, api_key: str):
        self.client = httpx.AsyncClient(
            base_url=base_url,
            headers={"Authorization": f"Bearer {api_key}"}
        )

    async def verify_visit(
        self, firm_id: str, user_id: str,
        qr: str, lat: float, lng: float
    ) -> dict:
        r = await self.client.post("/verify", json={
            "firm_id": firm_id, "user_id": user_id,
            "qr": qr, "lat": lat, "lng": lng,
        })
        return r.json()  # { streak, reward, ok }`;

const features = [
  { id: 'api',    label: 'verify.ts',    tag: 'TypeScript', title: 'Type-safe loyalty API',    desc: 'Full REST API with end-to-end TypeScript types. Cryptographic QR verification built in. <10ms edge response.', code: CODE_API,    lang: 'typescript', wide: true },
  { id: 'schema', label: 'schema.sql',   tag: 'SQL',        title: 'Edge-native database',     desc: 'Cloudflare D1 — SQLite at the global edge. Zero config, zero servers, zero cold starts.', code: CODE_SCHEMA, lang: 'sql',        wide: false },
  { id: 'sdk',    label: 'sdk.py',       tag: 'Python',     title: 'Official Python SDK',      desc: 'Async-first SDK with full type hints. Bring your own stack. MIT licensed.', code: CODE_PYTHON, lang: 'python',     wide: false },
];

const pillars = [
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path d="M10 2L2 6v8l8 4 8-4V6l-8-4z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
        <path d="M2 6l8 4 8-4M10 10v10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    title: 'No Vendor Lock-in',
    desc: 'Deploy on your own Cloudflare account. Migrate to any infra. Your data, forever.',
    badge: 'Open Source',
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path d="M10 2a8 8 0 100 16A8 8 0 0010 2z" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M10 6v4l3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    title: 'You Own Everything',
    desc: 'MIT licensed. Fork it, extend it, white-label it. Full source access, always.',
    badge: 'MIT License',
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path d="M4 10h12M10 4l6 6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    title: 'Edge-First by Design',
    desc: 'Runs in Cloudflare Workers globally. Sub-10ms response times anywhere on earth.',
    badge: '<10ms p99',
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path d="M9 12l-2-2 5-5 2 2-5 5z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        <path d="M3 17l4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        <circle cx="14" cy="6" r="3" stroke="currentColor" strokeWidth="1.5"/>
      </svg>
    ),
    title: '3-Way Verification',
    desc: 'GPS geofencing + Device fingerprinting + Cryptographic QR. Zero fraud, guaranteed.',
    badge: 'Zero Fraud',
  },
];

export function BentoFeatures() {
  return (
    <section className="bento-section" id="features" aria-labelledby="features-title">
      <div className="bento-container">
        {/* Header */}
        <div className="bento-header">
          <div className="section-eyebrow">
            <span className="section-eyebrow__dot" aria-hidden="true" />
            Platform Features
          </div>
          <h2 className="section-title" id="features-title">
            Built for developers,
            <br />
            <span className="section-title__muted">designed for scale.</span>
          </h2>
          <p className="section-desc">
            Every primitive you need. Nothing you don&apos;t.
          </p>
        </div>

        {/* Bento grid */}
        <div className="bento-grid">
          {/* Architecture — full width */}
          <div className="bento-card bento-card--full" id="architecture">
            <div className="bento-card__inner">
              <div className="bento-card__head">
                <div className="bento-card__tag">Architecture</div>
                <h3 className="bento-card__title">How it works under the hood</h3>
                <p className="bento-card__desc">
                  A single request routes through Cloudflare&apos;s global edge network — no cold starts, no servers, no ops.
                </p>
              </div>
              <ArchitectureDiagram />
            </div>
          </div>

          {/* QR Decode interactive card */}
          <div className="bento-card bento-card--medium">
            <div className="bento-card__inner">
              <div className="bento-card__head">
                <div className="bento-card__tag">Security</div>
                <h3 className="bento-card__title">Cryptographic QR tokens</h3>
                <p className="bento-card__desc">
                  Each QR code is a signed JWT with a 30-second TTL. Hover to inspect the decoded payload.
                </p>
              </div>
              <HoverDecodeCard />
            </div>
          </div>

          {/* Code features */}
          {features.map((f) => (
            <div
              key={f.id}
              className={`bento-card ${f.wide ? 'bento-card--wide' : ''}`}
              id={`feature-${f.id}`}
            >
              <div className="bento-card__inner">
                <div className="bento-card__head">
                  <div className="bento-card__tag">{f.tag}</div>
                  <h3 className="bento-card__title">{f.title}</h3>
                  <p className="bento-card__desc">{f.desc}</p>
                </div>
                <CodeBlock code={f.code} lang={f.lang} label={f.label} />
              </div>
            </div>
          ))}

          {/* Pillars */}
          {pillars.map((p, i) => (
            <div key={i} className="bento-card bento-card--pillar">
              <div className="bento-card__inner">
                <div className="bento-pillar__top">
                  <div className="bento-pillar__icon">{p.icon}</div>
                  <span className="bento-pillar__badge">{p.badge}</span>
                </div>
                <h3 className="bento-pillar__title">{p.title}</h3>
                <p className="bento-pillar__desc">{p.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
