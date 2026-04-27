'use client';

import { useEffect, useState } from 'react';
import { PageShell } from '@/components/layout/Sidebar';
import { RewardCard } from '@/components/rewards/RewardCard';
import { motion } from 'framer-motion';

interface UserReward {
  id: string;
  customerId: string;
  schemeId: string;
  firmId: string;
  streakCount: number;
  status: 'pending' | 'approved' | 'redeemed' | 'expired';
  issuedAt: string;
  redeemedAt: string | null;
  expiresAt: string;
  code?: string;
  firmName?: string;
  rewardDesc?: string;
}

export default function UserRewardsPage() {
  const [rewards, setRewards] = useState<UserReward[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'approved' | 'pending' | 'redeemed'>('all');

  useEffect(() => {
    fetch('/api/rewards')
      .then(r => r.json())
      .then((data: UserReward[]) => {
        setRewards(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filtered = filter === 'all'
    ? rewards
    : rewards.filter(r => r.status === filter);

  const counts = {
    all: rewards.length,
    approved: rewards.filter(r => r.status === 'approved').length,
    pending: rewards.filter(r => r.status === 'pending').length,
    redeemed: rewards.filter(r => r.status === 'redeemed').length,
  };

  return (
    <PageShell role="user">
      <div style={{ maxWidth: 700 }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontWeight: 800, fontSize: 28 }}>My Rewards</h1>
          <p style={{ color: 'var(--color-text-subtle)', marginTop: 4 }}>
            Rewards earned from your loyalty streaks. Use your codes in-store!
          </p>
        </div>

        {/* Filter tabs */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
          {(['all', 'approved', 'pending', 'redeemed'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                padding: '0.4rem 0.9rem', borderRadius: 10, border: '1px solid',
                borderColor: filter === f ? '#FF6B00' : 'var(--color-border)',
                background: filter === f ? '#FFF0E6' : 'transparent',
                color: filter === f ? '#FF6B00' : 'var(--color-text-subtle)',
                fontWeight: 600, fontSize: 13, cursor: 'pointer',
                transition: 'all 0.15s',
              }}
            >
              {f === 'all' ? 'All' : f === 'approved' ? '🎁 Ready' : f === 'pending' ? '⏳ Pending' : '✅ Used'}
              {' '}({counts[f]})
            </button>
          ))}
        </div>

        {/* Content */}
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[1, 2].map(i => (
              <div key={i} style={{
                height: 200, background: '#F3F4F6', borderRadius: 16,
                animation: 'pulse 1.5s ease infinite',
              }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 2rem', color: 'var(--color-text-muted)' }}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>🎁</div>
            <h2 style={{ fontWeight: 700, fontSize: 20, color: 'var(--color-text-main)', marginBottom: 8 }}>
              {filter === 'all' ? 'No rewards yet!' : `No ${filter} rewards`}
            </h2>
            <p>
              {filter === 'all'
                ? 'Complete loyalty streaks at participating businesses to earn rewards.'
                : `You don't have any ${filter} rewards right now.`}
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {filtered.map((r, i) => (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
              >
                <RewardCard
                  id={r.id}
                  firmName={r.firmName}
                  rewardDesc={r.rewardDesc || 'Streak Reward'}
                  streakCount={r.streakCount}
                  status={r.status}
                  code={r.code}
                  issuedAt={r.issuedAt}
                  expiresAt={r.expiresAt}
                />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </PageShell>
  );
}
