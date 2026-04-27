'use client';
import { useEffect, useState } from 'react';
import { PageShell } from '@/components/layout/Sidebar';
import { StreakCard } from '@/components/streak/StreakCard';
import { motion } from 'framer-motion';
import Link from 'next/link';

interface StreakData {
  count: number; streak_goal: number; reward_desc: string; min_spend: number;
  firm_name: string; firm_id: string; scheme_id: string; last_updated: string;
}

export default function UserDashboard() {
  const [streaks, setStreaks] = useState<StreakData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/user/streaks').then(r => r.json()).then(d => {
      setStreaks(d.streaks ?? []);
      setLoading(false);
    });
  }, []);

  const totalStreak = streaks.reduce((sum, s) => sum + s.count, 0);

  return (
    <PageShell role="user">
      <div style={{ maxWidth: 700 }}>
        {/* Header with quick stats */}
        <div style={{ marginBottom: 28 }}>
          <motion.h1
            initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            style={{ fontWeight: 800, fontSize: 28 }}
          >My Streaks</motion.h1>
          <p style={{ color: 'var(--color-text-subtle)', marginTop: 4 }}>
            Track your loyalty progress across all your favourite shops.
          </p>
        </div>

        {/* Quick stats bar */}
        {!loading && streaks.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            style={{
              display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 24,
            }}
          >
            <div className="card" style={{ padding: '1rem', textAlign: 'center' }}>
              <div style={{ fontSize: 24, fontWeight: 800, color: '#FF6B00' }}>{streaks.length}</div>
              <div style={{ fontSize: 11, color: 'var(--color-text-muted)', fontWeight: 600, marginTop: 2 }}>Active Streaks</div>
            </div>
            <div className="card" style={{ padding: '1rem', textAlign: 'center' }}>
              <div style={{ fontSize: 24, fontWeight: 800, color: '#1F2937' }}>{totalStreak}</div>
              <div style={{ fontSize: 11, color: 'var(--color-text-muted)', fontWeight: 600, marginTop: 2 }}>Total Visits</div>
            </div>
            <div className="card" style={{ padding: '1rem', textAlign: 'center' }}>
              <div style={{ fontSize: 24, fontWeight: 800, color: '#10B981' }}>{streaks.filter(s => s.count >= s.streak_goal).length}</div>
              <div style={{ fontSize: 11, color: 'var(--color-text-muted)', fontWeight: 600, marginTop: 2 }}>Completed</div>
            </div>
          </motion.div>
        )}

        {/* Quick action */}
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
          style={{ marginBottom: 24 }}
        >
          <Link href="/dashboard/user/scan" style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
            padding: '0.875rem', borderRadius: 14,
            background: 'linear-gradient(135deg, #FF6B00, #FF3D00)',
            color: '#fff', fontWeight: 700, fontSize: 15, textDecoration: 'none',
            boxShadow: '0 4px 20px rgba(255,107,0,0.25)',
            transition: 'all 0.2s',
          }}>
            📷 Scan QR Code to Earn
          </Link>
        </motion.div>

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[1, 2].map(i => (
              <div key={i} className="skeleton" style={{ height: 260, borderRadius: 16 }} />
            ))}
          </div>
        ) : streaks.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            style={{ textAlign: 'center', padding: '4rem 2rem', color: 'var(--color-text-muted)' }}
          >
            <div style={{ fontSize: 64, marginBottom: 16 }}>🔥</div>
            <h2 style={{ fontWeight: 700, fontSize: 20, color: 'var(--color-text-main)', marginBottom: 8 }}>
              No streaks yet!
            </h2>
            <p style={{ marginBottom: 24 }}>Visit a participating business and scan their QR code to start your first loyalty streak.</p>
            <Link href="/dashboard/user/offers" style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '0.75rem 1.5rem', borderRadius: 12,
              background: '#FFF0E6', color: '#FF6B00', fontWeight: 700,
              textDecoration: 'none', fontSize: 14,
            }}>📍 Discover Nearby Offers</Link>
          </motion.div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {streaks.map((s, i) => (
              <motion.div key={s.scheme_id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
                <StreakCard
                  count={s.count} goal={s.streak_goal}
                  firmName={s.firm_name} rewardDesc={s.reward_desc}
                  lastUpdated={s.last_updated}
                />
              </motion.div>
            ))}
          </div>
        )}

        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
          style={{
            marginTop: 48, padding: '1.5rem', background: 'linear-gradient(135deg, #FFF0E6, #FFF8F0)',
            borderRadius: 16, border: '1px solid #FFD6B8',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16,
          }}
        >
          <div>
            <h3 style={{ fontWeight: 800, fontSize: 16, color: '#92400E' }}>Are you a business owner?</h3>
            <p style={{ fontSize: 14, color: '#B45309', marginTop: 4 }}>
              Create your own firm portal and start issuing scam-proof loyalty streaks!
            </p>
          </div>
          <a href="/onboarding" style={{
            background: 'linear-gradient(135deg, #FF6B00, #FF3D00)', color: '#fff',
            padding: '10px 20px', borderRadius: 12,
            fontWeight: 700, fontSize: 14, textDecoration: 'none',
            boxShadow: '0 4px 12px rgba(255,107,0,0.3)',
          }}>
            Create a Firm →
          </a>
        </motion.div>
      </div>
    </PageShell>
  );
}
