'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';

export function CTASection() {
  return (
    <section style={{ padding: '6rem 2rem' }}>
      <motion.div
        initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
        className="cta-gradient"
        style={{
          maxWidth: 1100, margin: '0 auto', borderRadius: 28, padding: 'clamp(3rem, 6vw, 5rem)',
          textAlign: 'center', position: 'relative', overflow: 'hidden',
        }}
      >
        {/* Decorative circles */}
        <div style={{ position: 'absolute', top: -60, right: -60, width: 200, height: 200, borderRadius: '50%', background: 'rgba(255,255,255,0.08)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: -40, left: -40, width: 160, height: 160, borderRadius: '50%', background: 'rgba(255,255,255,0.05)', pointerEvents: 'none' }} />

        <h2 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', fontWeight: 900, color: '#FFFFFF', marginBottom: 16, letterSpacing: '-1px', position: 'relative' }}>
          Ready to Eliminate Loyalty Fraud?
        </h2>
        <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 17, maxWidth: 500, margin: '0 auto 32px', lineHeight: 1.6, position: 'relative' }}>
          Join 500+ Indian businesses using Loyal.ai to build real, verified customer relationships.
        </p>
        <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap', position: 'relative' }}>
          <Link href="/sign-up" style={{
            padding: '1rem 2.5rem', borderRadius: 14, background: '#FFFFFF',
            color: '#FF6B00', fontWeight: 800, textDecoration: 'none', fontSize: 16,
            boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
            transition: 'all 0.2s',
          }}>Start for Free →</Link>
          <Link href="/sign-in" style={{
            padding: '1rem 2.5rem', borderRadius: 14,
            background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.3)',
            color: '#FFF', fontWeight: 600, textDecoration: 'none', fontSize: 16,
          }}>Talk to Sales</Link>
        </div>
      </motion.div>
    </section>
  );
}

export function Footer() {
  const cols = [
    { title: 'Product', links: [{ label: 'Features', href: '#features' }, { label: 'Pricing', href: '#pricing' }, { label: 'Security', href: '#features' }, { label: 'Changelog', href: '#' }] },
    { title: 'Company', links: [{ label: 'About', href: '#' }, { label: 'Blog', href: '#' }, { label: 'Careers', href: '#' }, { label: 'Contact', href: '#' }] },
    { title: 'Legal', links: [{ label: 'Privacy Policy', href: '#' }, { label: 'Terms of Service', href: '#' }, { label: 'Cookie Policy', href: '#' }] },
  ];

  return (
    <footer style={{ background: '#0A0A0F', padding: '4rem 2rem 2rem', color: '#6B7280' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 48, marginBottom: 48 }}>
          {/* Brand */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg, #FF6B00, #FF3D00)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>🔥</div>
              <span style={{ fontWeight: 800, fontSize: 18, color: '#FFF' }}>Loyal.ai</span>
            </div>
            <p style={{ fontSize: 14, lineHeight: 1.7, maxWidth: 260 }}>
              The world&apos;s first scam-proof loyalty platform. Built for Indian businesses, powered by Cloudflare Edge.
            </p>
          </div>

          {cols.map(col => (
            <div key={col.title}>
              <h4 style={{ fontWeight: 700, color: '#E5E7EB', fontSize: 14, marginBottom: 16, letterSpacing: '0.5px' }}>{col.title}</h4>
              {col.links.map(l => (
                <a key={l.label} href={l.href} className="footer-link" style={{ display: 'block', marginBottom: 10 }}>{l.label}</a>
              ))}
            </div>
          ))}
        </div>

        <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <p style={{ fontSize: 13 }}>© {new Date().getFullYear()} Loyal.ai Platform. All rights reserved.</p>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <span style={{ fontSize: 12, color: '#4B5563' }}>Powered by</span>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#9CA3AF' }}>Cloudflare</span>
            <span style={{ color: '#374151' }}>·</span>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#9CA3AF' }}>Next.js</span>
            <span style={{ color: '#374151' }}>·</span>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#9CA3AF' }}>Clerk</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
