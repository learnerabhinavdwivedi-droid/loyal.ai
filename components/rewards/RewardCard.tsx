'use client';

import { Badge } from '@/components/ui/Badge';
import { motion } from 'framer-motion';

interface RewardCardProps {
  id: string;
  firmName?: string;
  rewardDesc: string;
  streakCount: number;
  status: 'pending' | 'approved' | 'redeemed' | 'expired';
  code?: string;
  issuedAt: string;
  expiresAt: string;
  onRedeem?: (id: string) => void;
  redeeming?: boolean;
}

const STATUS_ICONS: Record<string, string> = {
  pending: '⏳',
  approved: '🎁',
  redeemed: '✅',
  expired: '⌛',
};

export function RewardCard({
  id, firmName, rewardDesc, streakCount, status, code,
  issuedAt, expiresAt, onRedeem, redeeming,
}: RewardCardProps) {
  const isExpired = new Date(expiresAt) < new Date();
  const effectiveStatus = isExpired && status !== 'redeemed' ? 'expired' : status;
  const daysLeft = Math.max(0, Math.ceil((new Date(expiresAt).getTime() - Date.now()) / 86_400_000));

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.15 }}
      style={{
        background: 'var(--color-background)',
        border: '1px solid var(--color-border)',
        borderRadius: 16, overflow: 'hidden',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      {/* Top accent bar */}
      <div style={{
        height: 4,
        background: effectiveStatus === 'approved'
          ? 'linear-gradient(90deg, #FF6B00, #FFB366)'
          : effectiveStatus === 'redeemed'
          ? 'linear-gradient(90deg, #10B981, #6EE7B7)'
          : 'var(--color-surface-2)',
      }} />

      <div style={{ padding: '1.25rem' }}>
        {/* Header row */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <span style={{ fontSize: 24 }}>{STATUS_ICONS[effectiveStatus]}</span>
              <h3 style={{ fontWeight: 700, fontSize: 16, color: 'var(--color-text-main)' }}>
                {rewardDesc || 'Loyalty Reward'}
              </h3>
            </div>
            {firmName && (
              <p style={{ fontSize: 12, color: 'var(--color-text-muted)', fontWeight: 500 }}>
                from {firmName}
              </p>
            )}
          </div>
          <Badge variant={effectiveStatus}>{effectiveStatus}</Badge>
        </div>

        {/* Stats row */}
        <div style={{
          display: 'flex', gap: 16, marginBottom: 16,
          padding: '0.75rem', background: 'var(--color-surface)',
          borderRadius: 12,
        }}>
          <div>
            <p style={{ fontSize: 10, color: 'var(--color-text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Streak</p>
            <p style={{ fontSize: 18, fontWeight: 800, color: '#FF6B00' }}>🔥 {streakCount}</p>
          </div>
          <div style={{ borderLeft: '1px solid var(--color-border)', paddingLeft: 16 }}>
            <p style={{ fontSize: 10, color: 'var(--color-text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Earned</p>
            <p style={{ fontSize: 13, fontWeight: 600 }}>{new Date(issuedAt).toLocaleDateString()}</p>
          </div>
          {effectiveStatus !== 'redeemed' && effectiveStatus !== 'expired' && (
            <div style={{ borderLeft: '1px solid var(--color-border)', paddingLeft: 16 }}>
              <p style={{ fontSize: 10, color: 'var(--color-text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Expires in</p>
              <p style={{
                fontSize: 13, fontWeight: 700,
                color: daysLeft <= 3 ? '#EF4444' : daysLeft <= 7 ? '#F59E0B' : 'var(--color-text-main)',
              }}>
                {daysLeft} day{daysLeft !== 1 ? 's' : ''}
              </p>
            </div>
          )}
        </div>

        {/* Redemption code (only if approved) */}
        {effectiveStatus === 'approved' && code && (
          <div style={{
            background: '#FFF7ED', border: '1px dashed #FFB366',
            borderRadius: 12, padding: '0.75rem 1rem',
            textAlign: 'center', marginBottom: 12,
          }}>
            <p style={{ fontSize: 10, color: '#92400E', fontWeight: 600, marginBottom: 4, textTransform: 'uppercase' }}>
              Your Redemption Code
            </p>
            <p style={{
              fontSize: 22, fontWeight: 800, fontFamily: 'monospace',
              letterSpacing: 3, color: '#FF6B00',
            }}>
              {code}
            </p>
            <p style={{ fontSize: 11, color: '#B45309', marginTop: 4 }}>
              Show this code to the shop to claim your reward
            </p>
          </div>
        )}

        {/* Pending message */}
        {effectiveStatus === 'pending' && (
          <div style={{
            background: '#FEF3C7', border: '1px solid #FDE68A',
            borderRadius: 10, padding: '0.6rem 1rem',
            fontSize: 12, color: '#92400E', textAlign: 'center',
          }}>
            ⏳ Waiting for business approval. You&apos;ll get a code once approved!
          </div>
        )}

        {/* Redeemed confirmation */}
        {effectiveStatus === 'redeemed' && (
          <div style={{
            background: '#ECFDF5', border: '1px solid #A7F3D0',
            borderRadius: 10, padding: '0.6rem 1rem',
            fontSize: 12, color: '#065F46', textAlign: 'center',
          }}>
            ✅ Successfully redeemed! Enjoy your reward 🎉
          </div>
        )}
      </div>
    </motion.div>
  );
}
