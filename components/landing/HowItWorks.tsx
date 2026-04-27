'use client';
import { motion } from 'framer-motion';

const steps = [
  { num: '01', title: 'Register & Pin Your Store', desc: 'Sign up, set your GPS coordinates, and configure your anti-fraud geofence radius (20m–300m).', icon: '📍' },
  { num: '02', title: 'Generate Permanent QR', desc: 'We create a 10-year cryptographic QR code. Print it once — tape it to your counter. Done.', icon: '🔐' },
  { num: '03', title: 'Customers Scan & Earn', desc: 'Customers scan with their phone. We verify GPS + device hash + JWT in under 50ms at the edge.', icon: '⚡' },
  { num: '04', title: 'Reward Loyalty Automatically', desc: 'Streaks complete → rewards issue instantly. No manual tracking. Zero fraud. Pure growth.', icon: '🎁' },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" style={{ background: '#FAFAFA', padding: '6rem 2rem' }}>
      <div style={{ maxWidth: 1000, margin: '0 auto' }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          style={{ textAlign: 'center', marginBottom: 64 }}
        >
          <span className="badge-orange" style={{ marginBottom: 16, display: 'inline-block' }}>How It Works</span>
          <h2 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 900, color: '#1F2937', letterSpacing: '-1px' }}>
            Four Steps to Unbreakable Loyalty
          </h2>
        </motion.div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 24 }}>
          {steps.map((step, i) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.12 }}
              className="feature-card"
              style={{ textAlign: 'center' }}
            >
              <div style={{ fontSize: 40, marginBottom: 16 }}>{step.icon}</div>
              <div style={{ fontSize: 12, fontWeight: 800, color: '#FF6B00', letterSpacing: '2px', marginBottom: 8 }}>STEP {step.num}</div>
              <h3 style={{ fontSize: 18, fontWeight: 800, color: '#1F2937', marginBottom: 10 }}>{step.title}</h3>
              <p style={{ color: '#6B7280', fontSize: 14, lineHeight: 1.7 }}>{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
