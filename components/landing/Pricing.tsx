'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';

const plans = [
  {
    name: 'Starter', price: 'Free', period: 'forever',
    desc: 'Perfect for trying out Loyal.ai with your first store.',
    features: ['1 Store Location', '1 Active Scheme', 'Up to 100 customers', 'Basic QR Code', 'GPS Geofencing', 'Community Support'],
    cta: 'Start Free', popular: false,
  },
  {
    name: 'Pro', price: '₹1,999', period: '/month',
    desc: 'For growing businesses that need advanced fraud protection.',
    features: ['Up to 5 Locations', 'Unlimited Schemes', 'Unlimited Customers', 'Device Fingerprinting', 'Real-time Analytics', 'Priority Support', 'Custom Geofence Radius', 'Reward Auto-approval'],
    cta: 'Upgrade to Pro', popular: true,
  },
  {
    name: 'Enterprise', price: 'Custom', period: '',
    desc: 'For chains and franchises requiring white-label solutions.',
    features: ['Unlimited Locations', 'White-label Branding', 'API Access', 'Dedicated Account Manager', 'Custom Integrations', 'SLA Guarantee', 'Bulk QR Management', 'Advanced Fraud Dashboard'],
    cta: 'Contact Sales', popular: false,
  },
];

export function Pricing() {
  return (
    <section id="pricing" style={{ background: '#FAFAFA', padding: '6rem 2rem' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          style={{ textAlign: 'center', marginBottom: 64 }}
        >
          <span className="badge-orange" style={{ marginBottom: 16, display: 'inline-block' }}>Pricing</span>
          <h2 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 900, color: '#1F2937', letterSpacing: '-1px' }}>
            Simple, Transparent Pricing
          </h2>
          <p style={{ color: '#6B7280', fontSize: 17, maxWidth: 500, margin: '16px auto 0' }}>
            Start free. Upgrade when you grow. No hidden fees, ever.
          </p>
        </motion.div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24, alignItems: 'stretch' }}>
          {plans.map((plan, i) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className={`pricing-card ${plan.popular ? 'popular' : ''}`}
            >
              {plan.popular && (
                <div style={{
                  position: 'absolute', top: -14, left: '50%', transform: 'translateX(-50%)',
                  background: 'linear-gradient(135deg, #FF6B00, #FF3D00)', color: '#FFF',
                  padding: '4px 20px', borderRadius: 99, fontSize: 12, fontWeight: 700,
                  boxShadow: '0 4px 16px rgba(255,107,0,0.3)',
                }}>Most Popular</div>
              )}

              <div style={{ marginBottom: 24 }}>
                <h3 style={{ fontSize: 20, fontWeight: 800, color: '#1F2937', marginBottom: 8 }}>{plan.name}</h3>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginBottom: 8 }}>
                  <span style={{ fontSize: 42, fontWeight: 900, color: plan.popular ? '#FF6B00' : '#1F2937', letterSpacing: '-2px' }}>{plan.price}</span>
                  {plan.period && <span style={{ fontSize: 15, color: '#6B7280', fontWeight: 500 }}>{plan.period}</span>}
                </div>
                <p style={{ color: '#6B7280', fontSize: 14, lineHeight: 1.6 }}>{plan.desc}</p>
              </div>

              <div style={{ borderTop: '1px solid #F0F0F0', paddingTop: 24, marginBottom: 24 }}>
                {plan.features.map(f => (
                  <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                    <div style={{
                      width: 20, height: 20, borderRadius: '50%',
                      background: plan.popular ? '#FFF0E6' : '#F0FDF4',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 11, color: plan.popular ? '#FF6B00' : '#10B981', flexShrink: 0,
                    }}>✓</div>
                    <span style={{ fontSize: 14, color: '#4B5563' }}>{f}</span>
                  </div>
                ))}
              </div>

              <Link href="/sign-up" style={{
                display: 'block', textAlign: 'center', padding: '0.875rem',
                borderRadius: 12, fontWeight: 700, fontSize: 15, textDecoration: 'none',
                background: plan.popular ? 'linear-gradient(135deg, #FF6B00, #FF3D00)' : '#F9FAFB',
                color: plan.popular ? '#FFF' : '#1F2937',
                border: plan.popular ? 'none' : '1px solid #E5E7EB',
                boxShadow: plan.popular ? '0 4px 16px rgba(255,107,0,0.25)' : 'none',
                transition: 'all 0.2s',
              }}>
                {plan.cta}
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
