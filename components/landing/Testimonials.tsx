'use client';
import { motion } from 'framer-motion';

const testimonials = [
  {
    name: 'Arjun Mehta', role: 'Owner, Mehta Coffee House',
    text: 'We went from tracking loyalty on paper slips to a fully verified digital system in 10 minutes. Fraud dropped to zero overnight.',
    avatar: '☕',
  },
  {
    name: 'Priya Sharma', role: 'Manager, FitZone Gym',
    text: 'The geofencing is genius. Members can only check in when they\'re actually at the gym. No more fake check-ins from home.',
    avatar: '💪',
  },
  {
    name: 'Ravi Kumar', role: 'Franchise Head, QuickBite',
    text: 'Managing loyalty across 12 locations used to be a nightmare. Loyal.ai\'s multi-tenant org system made it seamless.',
    avatar: '🍔',
  },
];

export function Testimonials() {
  return (
    <section style={{ background: '#FAFAFA', padding: '6rem 2rem' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          style={{ textAlign: 'center', marginBottom: 48 }}
        >
          <span className="badge-orange" style={{ marginBottom: 16, display: 'inline-block' }}>Testimonials</span>
          <h2 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 900, color: '#1F2937', letterSpacing: '-1px' }}>
            Trusted by Business Owners
          </h2>
        </motion.div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className="testimonial-card"
            >
              {/* Stars */}
              <div style={{ color: '#FF6B00', fontSize: 16, marginBottom: 16, letterSpacing: 2 }}>★★★★★</div>
              <p style={{ color: '#374151', fontSize: 15, lineHeight: 1.7, marginBottom: 20, fontStyle: 'italic' }}>
                &ldquo;{t.text}&rdquo;
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 12,
                  background: 'linear-gradient(135deg, #FFF0E6, #FFFFFF)',
                  border: '1px solid #F0F0F0',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 20,
                }}>{t.avatar}</div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14, color: '#1F2937' }}>{t.name}</div>
                  <div style={{ fontSize: 12, color: '#6B7280' }}>{t.role}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
