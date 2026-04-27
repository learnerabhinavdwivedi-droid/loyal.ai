'use client';

import { useEffect, useState, useCallback } from 'react';
import { PageShell } from '@/components/layout/Sidebar';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { DataTable } from '@/components/ui/Table';
import { motion } from 'framer-motion';

interface Reward {
  id: string;
  customer_id: string;
  scheme_id: string;
  streak_count: number;
  status: 'pending' | 'approved' | 'redeemed' | 'expired';
  issued_at: string;
  redeemed_at: string | null;
  expires_at: string;
  reward_desc?: string;
  code?: string;
}

export default function FirmRewardsPage() {
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending'>('pending');
  const [approving, setApproving] = useState<string | null>(null);
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);

  const fetchRewards = useCallback(async () => {
    try {
      const url = filter === 'pending' ? '/api/firm/rewards?status=pending' : '/api/firm/rewards';
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json() as { rewards: Reward[] };
        setRewards(data.rewards ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    setLoading(true);
    fetchRewards();
  }, [fetchRewards]);

  const handleApprove = async (rewardId: string) => {
    setApproving(rewardId);
    try {
      const res = await fetch('/api/firm/rewards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rewardId }),
      });
      if (res.ok) {
        // Refresh list
        await fetchRewards();
        setSelectedReward(null);
      }
    } finally {
      setApproving(null);
    }
  };

  const pendingCount = rewards.filter(r => r.status === 'pending').length;

  return (
    <PageShell role="firm">
      <div style={{ maxWidth: 900 }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontWeight: 800, fontSize: 28, color: 'var(--color-text-main)' }}>
            Reward Approvals
          </h1>
          <p style={{ color: 'var(--color-text-subtle)', marginTop: 4 }}>
            Review and approve streak reward redemptions from your customers.
          </p>
        </div>

        {/* Stats bar */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
          {[
            { label: 'Pending Approvals', value: loading ? '—' : String(pendingCount), color: '#F59E0B' },
            { label: 'Total Rewards', value: loading ? '—' : String(rewards.length), color: '#1F2937' },
            { label: 'Approved Today', value: loading ? '—' : String(rewards.filter(r => r.status === 'approved').length), color: '#10B981' },
          ].map(stat => (
            <Card key={stat.label}>
              <p style={{ fontSize: 12, color: 'var(--color-text-muted)', fontWeight: 500, marginBottom: 8 }}>{stat.label}</p>
              <p style={{ fontSize: 28, fontWeight: 800, color: stat.color }}>{stat.value}</p>
            </Card>
          ))}
        </div>

        {/* Filter tabs */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
          {(['pending', 'all'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                padding: '0.4rem 1rem', borderRadius: 10, border: '1px solid',
                borderColor: filter === f ? '#FF6B00' : 'var(--color-border)',
                background: filter === f ? '#FFF0E6' : 'transparent',
                color: filter === f ? '#FF6B00' : 'var(--color-text-subtle)',
                fontWeight: 600, fontSize: 13, cursor: 'pointer',
                transition: 'all 0.15s',
              }}
            >
              {f === 'pending' ? `Pending (${pendingCount})` : 'All Rewards'}
            </button>
          ))}
        </div>

        {/* Rewards table */}
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <DataTable<Reward>
            keyExtractor={r => r.id}
            onRowClick={setSelectedReward}
            emptyMessage={filter === 'pending' ? '🎉 No pending approvals!' : 'No rewards yet'}
            columns={[
              {
                key: 'customer', header: 'Customer',
                render: (r) => (
                  <span style={{ fontWeight: 600, fontSize: 13 }}>
                    {r.customer_id.slice(0, 16)}...
                  </span>
                ),
              },
              {
                key: 'streak_count', header: 'Streak',
                render: (r) => (
                  <span style={{ fontWeight: 700, color: '#FF6B00' }}>
                    🔥 {r.streak_count}
                  </span>
                ),
              },
              {
                key: 'reward_desc', header: 'Reward',
                render: (r) => r.reward_desc || '—',
              },
              {
                key: 'status', header: 'Status',
                render: (r) => <Badge variant={r.status}>{r.status}</Badge>,
              },
              {
                key: 'issued_at', header: 'Issued',
                render: (r) => new Date(r.issued_at).toLocaleDateString(),
              },
              {
                key: 'actions', header: '',
                render: (r) => r.status === 'pending' ? (
                  <Button
                    size="sm"
                    loading={approving === r.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleApprove(r.id);
                    }}
                  >
                    Approve
                  </Button>
                ) : null,
              },
            ]}
            data={rewards}
          />
        </motion.div>

        {/* Detail modal */}
        <Modal
          open={!!selectedReward}
          onClose={() => setSelectedReward(null)}
          title="Reward Details"
        >
          {selectedReward && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <p style={{ fontSize: 11, color: 'var(--color-text-muted)', fontWeight: 600, marginBottom: 4 }}>CUSTOMER ID</p>
                  <p style={{ fontSize: 13, fontWeight: 500, wordBreak: 'break-all' }}>{selectedReward.customer_id}</p>
                </div>
                <div>
                  <p style={{ fontSize: 11, color: 'var(--color-text-muted)', fontWeight: 600, marginBottom: 4 }}>STATUS</p>
                  <Badge variant={selectedReward.status} size="md">{selectedReward.status}</Badge>
                </div>
                <div>
                  <p style={{ fontSize: 11, color: 'var(--color-text-muted)', fontWeight: 600, marginBottom: 4 }}>STREAK COUNT</p>
                  <p style={{ fontSize: 20, fontWeight: 800, color: '#FF6B00' }}>🔥 {selectedReward.streak_count}</p>
                </div>
                <div>
                  <p style={{ fontSize: 11, color: 'var(--color-text-muted)', fontWeight: 600, marginBottom: 4 }}>REWARD</p>
                  <p style={{ fontSize: 13 }}>{selectedReward.reward_desc || 'No description'}</p>
                </div>
                <div>
                  <p style={{ fontSize: 11, color: 'var(--color-text-muted)', fontWeight: 600, marginBottom: 4 }}>ISSUED</p>
                  <p style={{ fontSize: 13 }}>{new Date(selectedReward.issued_at).toLocaleString()}</p>
                </div>
                <div>
                  <p style={{ fontSize: 11, color: 'var(--color-text-muted)', fontWeight: 600, marginBottom: 4 }}>EXPIRES</p>
                  <p style={{ fontSize: 13 }}>{new Date(selectedReward.expires_at).toLocaleString()}</p>
                </div>
              </div>

              {selectedReward.code && (
                <div style={{
                  background: 'var(--color-surface)', border: '1px dashed var(--color-border)',
                  borderRadius: 12, padding: '0.75rem 1rem', textAlign: 'center',
                }}>
                  <p style={{ fontSize: 11, color: 'var(--color-text-muted)', fontWeight: 600, marginBottom: 4 }}>REDEMPTION CODE</p>
                  <p style={{ fontSize: 18, fontWeight: 800, fontFamily: 'monospace', letterSpacing: 2 }}>{selectedReward.code}</p>
                </div>
              )}

              {selectedReward.status === 'pending' && (
                <Button
                  loading={approving === selectedReward.id}
                  onClick={() => handleApprove(selectedReward.id)}
                  size="lg"
                >
                  ✅ Approve This Reward
                </Button>
              )}
            </div>
          )}
        </Modal>
      </div>
    </PageShell>
  );
}
