'use client';
import { useEffect, useState } from 'react';
import { PageShell } from '@/components/layout/Sidebar';
import { Card } from '@/components/ui/Card';
import { motion } from 'framer-motion';

interface LeaderboardEntry {
  rank: number;
  customerId: string;
  totalStreaks: number;
  latestActivity: string;
}

export default function FirmLeaderboardPage() {
  const [leaders, setLeaders] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/firm/leaderboard')
      .then(r => r.json())
      .then(d => {
        if (d.leaderboard) setLeaders(d.leaderboard);
        setLoading(false);
      });
  }, []);

  const getRankBadge = (rank: number) => {
    if (rank === 1) return { icon: '👑', color: '#FCD34D', bg: '#FFFBEB' }; // Gold
    if (rank === 2) return { icon: '🥈', color: '#9CA3AF', bg: '#F3F4F6' }; // Silver
    if (rank === 3) return { icon: '🥉', color: '#B45309', bg: '#FFF7ED' }; // Bronze
    return { icon: `#${rank}`, color: '#6B7280', bg: 'var(--color-surface)' };
  };

  return (
    <PageShell role="firm">
      <div style={{ maxWidth: 800, margin: '0 auto' }}>
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontWeight: 900, fontSize: 32, display: 'flex', alignItems: 'center', gap: 12 }}>
            Loyalty Leaderboard 🏆
          </h1>
          <p style={{ color: 'var(--color-text-subtle)', marginTop: 8 }}>
            Discover your most dedicated customers to identify prime VIP candidates.
          </p>
        </div>

        <Card>
          {loading ? (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--color-text-muted)' }}>
              Loading the scoreboard...
            </div>
          ) : leaders.length === 0 ? (
            <div style={{ padding: '4rem 2rem', textAlign: 'center' }}>
              <div style={{ fontSize: 48, filter: 'grayscale(1)', opacity: 0.5, marginBottom: 16 }}>🥇</div>
              <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--color-text-main)' }}>No Streaks Yet</h3>
              <p style={{ color: 'var(--color-text-subtle)' }}>Ask customers to scan your QR code to start competing!</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {/* Header row */}
              <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr 120px 160px', padding: '0 16px 8px', borderBottom: '1px solid var(--color-border)', fontSize: 12, fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>
                <div>Rank</div>
                <div>Customer Hash</div>
                <div style={{ textAlign: 'center' }}>Check-ins</div>
                <div style={{ textAlign: 'right' }}>Last Activity</div>
              </div>

              {leaders.map((entry, index) => {
                const badge = getRankBadge(entry.rank);
                return (
                  <motion.div
                    key={entry.customerId}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    style={{
                      display: 'grid', gridTemplateColumns: '80px 1fr 120px 160px', alignItems: 'center',
                      padding: '16px', background: 'var(--color-background)',
                      borderRadius: 12, border: '1px solid var(--color-border)',
                      boxShadow: entry.rank <= 3 ? '0 4px 12px rgba(0,0,0,0.03)' : 'none',
                    }}
                  >
                    {/* Rank Badge */}
                    <div>
                      <div style={{
                        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                        fontWeight: 800, fontSize: entry.rank <= 3 ? 18 : 14,
                        color: badge.color, background: badge.bg,
                        width: 44, height: 44, borderRadius: '50%',
                      }}>
                        {badge.icon}
                      </div>
                    </div>

                    {/* Customer */}
                    <div style={{ fontWeight: 600, color: 'var(--color-text-main)' }}>
                      {entry.customerId.split('_')[1]?.slice(0, 12)}...
                      {entry.rank === 1 && <span style={{ marginLeft: 8, fontSize: 12, color: '#F59E0B' }}>Top Fan! 🔥</span>}
                    </div>

                    {/* Check ins */}
                    <div style={{ textAlign: 'center' }}>
                      <span style={{ fontSize: 20, fontWeight: 800, color: 'var(--color-primary)' }}>{entry.totalStreaks}</span>
                    </div>

                    {/* Activity */}
                    <div style={{ textAlign: 'right', fontSize: 13, color: 'var(--color-text-muted)' }}>
                      {new Date(entry.latestActivity).toLocaleDateString()}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </PageShell>
  );
}
