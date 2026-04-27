'use client';
import { UserButton, OrganizationSwitcher, useOrganization } from '@clerk/nextjs';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface NavItem { label: string; href: string; icon: string }

const firmNav: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard/firm', icon: '📊' },
  { label: 'Leaderboard', href: '/dashboard/firm/leaderboard', icon: '🏆' },
  { label: 'Schemes', href: '/dashboard/firm/schemes', icon: '🎯' },
  { label: 'QR Code', href: '/dashboard/firm/qr', icon: '📱' },
  { label: 'Rewards', href: '/dashboard/firm/rewards', icon: '🎁' },
  { label: 'Profile', href: '/dashboard/firm/profile', icon: '⚙️' },
  { label: 'Community', href: '/dashboard/firm/community', icon: '📣' },
];

const userNav: NavItem[] = [
  { label: 'My Streaks', href: '/dashboard/user', icon: '🔥' },
  { label: 'Scan Code', href: '/dashboard/user/scan', icon: '📷' },
  { label: 'Pay', href: '/dashboard/user/pay', icon: '💳' },
  { label: 'Discover Offers', href: '/dashboard/user/offers', icon: '📍' },
  { label: 'Rewards', href: '/dashboard/user/rewards', icon: '🎁' },
  { label: 'History', href: '/dashboard/user/history', icon: '🧾' },
];

interface SidebarProps { role: 'firm' | 'user' }

function SidebarContent({ role, onNavigate }: SidebarProps & { onNavigate?: () => void }) {
  const pathname = usePathname();
  const nav = role === 'firm' ? firmNav : userNav;
  const { organization } = useOrganization();

  return (
    <>
      {/* Logo */}
      <div style={{ padding: '0 1.25rem 1.25rem', borderBottom: '1px solid var(--color-border)' }}>
        <Link href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg, #FF6B00, #FF3D00)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18,
            boxShadow: '0 4px 12px rgba(255,107,0,0.2)',
          }}>🔥</div>
          <span style={{ fontWeight: 800, fontSize: 18, color: '#1F2937' }}>Loyal.ai</span>
        </Link>
        {organization && (
          <div style={{ marginTop: 10, fontSize: 12, color: 'var(--color-text-subtle)', fontWeight: 500 }}>
            {organization.name}
          </div>
        )}
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '1rem 0.75rem' }}>
        {nav.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/dashboard/firm' && item.href !== '/dashboard/user' && pathname.startsWith(item.href + '/'));
          return (
            <Link key={item.href} href={item.href} onClick={onNavigate} style={{ textDecoration: 'none', display: 'block', marginBottom: 4 }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '0.625rem 0.875rem', borderRadius: 10,
                background: isActive ? '#FFF0E6' : 'transparent',
                color: isActive ? '#FF6B00' : 'var(--color-text-subtle)',
                fontWeight: isActive ? 700 : 500,
                fontSize: 14,
                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
              }}>
                <span style={{ fontSize: 18 }}>{item.icon}</span>
                {item.label}
                {isActive && (
                  <div style={{
                    marginLeft: 'auto', width: 6, height: 6,
                    borderRadius: '50%', background: '#FF6B00',
                    boxShadow: '0 0 10px rgba(255,107,0,0.5)'
                  }} />
                )}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* User & Org Switcher */}
      <div style={{ padding: '1rem 1.25rem', borderTop: '1px solid var(--color-border)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <OrganizationSwitcher hidePersonal={false} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <UserButton />
            <div style={{ fontSize: 13, color: 'var(--color-text-subtle)' }}>
              {role === 'firm' ? 'Firm Admin' : 'Customer'}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export function Sidebar({ role }: SidebarProps) {
  return (
    <aside className="sidebar-mobile-toggle" style={{
      width: 240, minHeight: '100vh', background: '#FFFFFF',
      borderRight: '1px solid var(--color-border)',
      display: 'flex', flexDirection: 'column',
      padding: '1.25rem 0',
      position: 'fixed', left: 0, top: 0, bottom: 0, zIndex: 100,
    }}>
      <SidebarContent role={role} />
    </aside>
  );
}

function MobileDrawer({ role, isOpen, onClose }: SidebarProps & { isOpen: boolean; onClose: () => void }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 200 }}
          />
          <motion.aside
            initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            style={{
              position: 'fixed', top: 0, left: 0, bottom: 0, width: 260,
              background: '#FFFFFF', zIndex: 201, display: 'flex', flexDirection: 'column',
              padding: '1.25rem 0', boxShadow: '8px 0 32px rgba(0,0,0,0.1)',
            }}
          >
            <SidebarContent role={role} onNavigate={onClose} />
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

export function PageShell({ role, children }: { role: 'firm' | 'user'; children: React.ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar role={role} />
      <MobileDrawer role={role} isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} />

      {/* Mobile top bar */}
      <div className="sidebar-desktop" style={{
        position: 'fixed', top: 0, left: 0, right: 0, height: 56,
        background: '#FFFFFF', borderBottom: '1px solid var(--color-border)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 1rem', zIndex: 99,
      }}>
        <button onClick={() => setDrawerOpen(true)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 8 }}>
          <svg width="22" height="22" fill="none" stroke="#1F2937" strokeWidth="2"><path d="M3 6h16M3 12h16M3 18h16" /></svg>
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 28, height: 28, borderRadius: 8, background: 'linear-gradient(135deg, #FF6B00, #FF3D00)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>🔥</div>
          <span style={{ fontWeight: 800, fontSize: 16, color: '#1F2937' }}>Loyal.ai</span>
        </div>
        <UserButton />
      </div>

      <main className="main-with-sidebar" style={{ flex: 1, marginLeft: 240, padding: '2rem', background: 'var(--color-surface)' }}>
        {children}
      </main>
    </div>
  );
}
