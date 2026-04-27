'use client';
import { motion } from 'framer-motion';
import { useState } from 'react';

const faqs = [
  { q: 'What is the 3-Way Security Handshake?', a: 'Every streak verification requires three simultaneous checks: (1) A cryptographic JWT embedded in the QR code, (2) GPS geofencing to confirm the customer is physically present at your store, and (3) Device fingerprinting to prevent multi-account abuse. All three must pass for a streak to count.' },
  { q: 'Can customers spoof their GPS to fake visits?', a: 'We use the browser\'s native Geolocation API with high-accuracy mode and validate against your store\'s exact coordinates using the Haversine formula. While no system is 100% spoof-proof, combined with device fingerprinting and rate limiting, GPS spoofing attacks become impractical.' },
  { q: 'How does the QR code work?', a: 'We generate a long-lived (10-year) cryptographic JWT signed with HS256. You print it once and place it at your counter. The security checks happen entirely on the customer\'s device and our edge servers — the QR itself is just an identifier.' },
  { q: 'Is my data safe?', a: 'All data is stored on Cloudflare\'s global edge network with D1 databases. Transactions are recorded in an immutable ledger (INSERT-only, no UPDATE or DELETE). Authentication is handled by Clerk with SOC 2 compliance.' },
  { q: 'Can I change my loyalty scheme rules?', a: 'Yes! Schemes are versioned. When you create a new scheme, existing customers complete their current streak on the old rules. New customers start on the updated rules. Nobody loses progress.' },
  { q: 'What happens when a customer completes a streak?', a: 'A reward is automatically created with a unique redemption code (format: LOYALTY-XXXXX-XXXXX). You can configure auto-approval or manually approve rewards from your dashboard. Customers redeem in-store by showing the code.' },
];

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ borderBottom: '1px solid #F0F0F0' }}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          width: '100%', padding: '20px 0', textAlign: 'left', background: 'none',
          border: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          cursor: 'pointer', fontWeight: 700, fontSize: 16, color: '#1F2937', gap: 16,
        }}
      >
        {q}
        <motion.span
          animate={{ rotate: open ? 45 : 0 }}
          style={{ fontSize: 24, fontWeight: 300, color: '#FF6B00', flexShrink: 0 }}
        >+</motion.span>
      </button>
      <motion.div
        initial={false}
        animate={{ height: open ? 'auto' : 0, opacity: open ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        style={{ overflow: 'hidden' }}
      >
        <p style={{ paddingBottom: 20, color: '#6B7280', lineHeight: 1.7, fontSize: 15 }}>{a}</p>
      </motion.div>
    </div>
  );
}

export function FAQ() {
  return (
    <section id="faq" style={{ background: '#FFFFFF', padding: '6rem 2rem' }}>
      <div style={{ maxWidth: 800, margin: '0 auto' }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          style={{ textAlign: 'center', marginBottom: 48 }}
        >
          <span className="badge-orange" style={{ marginBottom: 16, display: 'inline-block' }}>FAQ</span>
          <h2 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 900, color: '#1F2937', letterSpacing: '-1px' }}>
            Frequently Asked Questions
          </h2>
        </motion.div>
        <div>
          {faqs.map((faq, i) => <FaqItem key={i} q={faq.q} a={faq.a} />)}
        </div>
      </div>
    </section>
  );
}
