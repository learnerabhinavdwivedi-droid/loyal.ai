'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  const links = [
    { label: 'Features', href: '#features' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'FAQ', href: '#faq' },
  ];

  return (
    <nav className={`fixed top-0 w-full z-[1000] transition-all duration-300 ${scrolled ? 'py-3 glass-morphism shadow-md' : 'py-5 bg-transparent'}`}>
      <div className="container-custom flex items-center justify-between">
        <Link href="/" className="no-underline flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FF6B00] to-[#FF3D00] flex items-center justify-center text-lg shadow-orange-glow group-hover:scale-110 transition-transform duration-300">
            🔥
          </div>
          <span className={`font-heading font-black text-2xl tracking-tighter transition-colors duration-300 ${scrolled ? 'text-slate-900' : 'text-white'}`}>
            Loyal.ai
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-2">
          {links.map(l => (
            <a key={l.href} href={l.href} className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all duration-200 no-underline ${scrolled ? 'text-slate-600 hover:text-primary hover:bg-orange-50' : 'text-white/80 hover:text-white hover:bg-white/10'}`}>
              {l.label}
            </a>
          ))}
          <div className={`w-px h-6 mx-2 ${scrolled ? 'bg-slate-200' : 'bg-white/20'}`} />
          <Link href="/sign-in" className={`px-4 py-2 text-sm font-bold no-underline transition-colors ${scrolled ? 'text-slate-600 hover:text-primary' : 'text-white/90 hover:text-white'}`}>
            Log in
          </Link>
          <Link href="/sign-up" className="btn-premium !py-2 !px-6 !text-sm">
            Get Started
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 text-slate-900 focus:outline-none"
          aria-label="Toggle menu"
        >
          <svg width="24" height="24" fill="none" stroke={scrolled ? '#0F172A' : '#FFF'} strokeWidth="2.5" strokeLinecap="round">
            {mobileOpen ? <path d="M6 6l12 12M6 18L18 6" /> : <path d="M4 6h16M4 12h16M4 18h16" />}
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden glass-morphism border-t border-slate-100 overflow-hidden"
          >
            <div className="flex flex-col gap-1 p-6">
              {links.map(l => (
                <a key={l.href} href={l.href} onClick={() => setMobileOpen(false)} className="py-3 text-slate-700 font-bold no-underline hover:text-primary transition-colors">
                  {l.label}
                </a>
              ))}
              <div className="h-px bg-slate-100 my-4" />
              <div className="flex flex-col gap-4">
                <Link href="/sign-in" className="text-slate-600 font-bold no-underline text-center">
                  Log in
                </Link>
                <Link href="/sign-up" className="btn-premium w-full text-center no-underline">
                  Get Started Free
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
