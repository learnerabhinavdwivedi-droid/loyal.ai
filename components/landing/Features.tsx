'use client';
import { motion } from 'framer-motion';

const features = [
  { icon: '📍', title: 'Dynamic Geofencing', desc: 'Configure your anti-fraud radius from 20m (kiosk) to 300m (mall). Uses Haversine distance calculations on every scan.', tag: 'Security' },
  { icon: '🔑', title: 'Device Fingerprinting', desc: 'Extract cryptographic hashes from each mobile device. Prevents multi-account abuse — one device, one identity per 24h.', tag: 'Security' },
  { icon: '⚡', title: 'Edge-First Architecture', desc: 'Global D1 database with <50ms reads. Cloudflare Workers execute verification at 300+ edge locations worldwide.', tag: 'Speed' },
  { icon: '🏢', title: 'Multi-Tenant Organizations', desc: 'Fully isolated Clerk Organizations with role-based access. Clean data partitioning between businesses.', tag: 'Platform' },
  { icon: '🎯', title: 'Versioned Schemes', desc: 'Change loyalty rules without disrupting active streaks. Customers finish old schemes while new ones take effect.', tag: 'Smart' },
  { icon: '📊', title: 'Real-time Analytics', desc: 'Live dashboard with check-in feeds, revenue tracking, and leaderboards. Auto-refreshes every 10 seconds.', tag: 'Insights' },
];

export function Features() {
  return (
    <section id="features" className="py-24 bg-white">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 20 }} 
          whileInView={{ opacity: 1, y: 0 }} 
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <span className="badge badge-primary mb-4">Platform Core</span>
          <h2 className="text-4xl md:text-5xl font-heading font-black text-slate-900 tracking-tight mb-6">
            Built Different. <span className="text-gradient">Built Secure.</span>
          </h2>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto leading-relaxed">
            Every feature is engineered to eliminate loyalty fraud while delivering a delightful experience for your customers.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }} 
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} 
              transition={{ delay: i * 0.1 }}
              className="premium-card p-8 group"
            >
              <div className="flex justify-between items-start mb-6">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-50 to-orange-100/50 flex items-center justify-center text-3xl shadow-sm border border-orange-100 group-hover:scale-110 transition-transform duration-300">
                  {f.icon}
                </div>
                <span className="badge badge-primary text-[10px] font-black tracking-widest">{f.tag}</span>
              </div>
              <h3 className="text-xl font-heading font-bold text-slate-900 mb-3 group-hover:text-primary transition-colors duration-300">{f.title}</h3>
              <p className="text-slate-500 leading-relaxed text-sm">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
