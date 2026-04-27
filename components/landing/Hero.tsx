'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';

export function Hero() {
  return (
    <section className="relative min-h-screen flex items-center bg-[#0A0A0F] overflow-hidden pt-24 pb-16">
      {/* Animated Blobs */}
      <div className="blob w-[500px] h-[500px] top-[-10%] left-[-5%] bg-primary/20 animate-pulse-soft" />
      <div className="blob w-[400px] h-[400px] bottom-[10%] right-[5%] bg-indigo-500/10 animate-float" />
      
      {/* Grid Overlay */}
      <div className="absolute inset-0 opacity-[0.03] bg-dots pointer-events-none" />

      <div className="container-custom relative z-10 w-full">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ duration: 0.6 }}
            className="mb-8"
          >
            <span className="badge badge-primary gap-2 py-2 px-5 normal-case tracking-normal text-sm border border-primary/20">
              <span className="w-2 h-2 rounded-full bg-primary shadow-[0_0_10px_#FF6B00]" />
              Now Live — Scam-Proof Loyalty for India
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ duration: 0.8, delay: 0.15 }}
            className="text-5xl md:text-7xl lg:text-8xl font-heading font-black text-white leading-[0.95] tracking-tight mb-8"
          >
            Stop Loyalty Fraud.<br />
            <span className="text-gradient">Start Real Streaks.</span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            transition={{ delay: 0.4, duration: 0.8 }}
            className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-12 leading-relaxed"
          >
            The only loyalty platform with a 3-way security handshake — GPS Geofencing, Device Fingerprinting, and Cryptographic QR codes. Built for Indian businesses on the edge.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: 0.55, duration: 0.7 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-20"
          >
            <Link href="/sign-up" className="btn-premium py-4 px-10 text-lg shadow-orange-glow w-full sm:w-auto no-underline">
              Launch Your Business
              <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="ml-1"><path d="M5 12h8M9 8l4 4-4 4" /></svg>
            </Link>
            <Link href="/sign-in" className="btn-secondary py-4 px-10 text-lg border-white/10 text-white hover:bg-white/5 w-full sm:w-auto no-underline">
              I&apos;m a Customer →
            </Link>
          </motion.div>

          {/* Stats row */}
          <motion.div
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            transition={{ delay: 0.8 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12"
          >
            {[
              { value: '500+', label: 'Businesses' },
              { value: '50K+', label: 'Streaks Verified' },
              { value: '0', label: 'Fraud Cases' },
              { value: '<50ms', label: 'Edge Latency' },
            ].map(s => (
              <div key={s.label} className="text-center group">
                <div className="text-3xl md:text-4xl font-heading font-black text-white group-hover:text-primary transition-colors duration-300">{s.value}</div>
                <div className="text-xs md:text-sm text-slate-500 font-bold uppercase tracking-widest mt-2">{s.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        animate={{ y: [0, 8, 0] }} 
        transition={{ duration: 2, repeat: Infinity }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 hidden lg:flex flex-col items-center gap-3"
      >
        <span className="text-[10px] text-slate-500 font-black uppercase tracking-[0.2em]">Explore</span>
        <div className="w-6 h-10 rounded-full border-2 border-white/10 flex justify-center pt-2">
          <div className="w-1 h-2 rounded-full bg-primary" />
        </div>
      </motion.div>
    </section>
  );
}
