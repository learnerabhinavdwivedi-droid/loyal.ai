'use client';
import { motion, AnimatePresence } from 'framer-motion';
import { ConfettiEffect } from './ConfettiEffect';

interface StreakCardProps {
  count: number;
  goal: number;
  firmName: string;
  rewardDesc: string;
  lastUpdated?: string;
}

export function StreakCard({ count, goal, firmName, rewardDesc, lastUpdated }: StreakCardProps) {
  const percent = Math.min((count / goal) * 100, 100);
  const isComplete = count >= goal;

  return (
    <>
      <ConfettiEffect trigger={isComplete} />
      <div className="card" style={{ overflow: 'hidden', position: 'relative' }}>
        {/* Background decoration */}
        <div style={{
          position: 'absolute', top: -40, right: -40,
          width: 180, height: 180, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,107,0,0.07) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
          <div>
            <p style={{ color: 'var(--color-text-subtle)', fontSize: 13, fontWeight: 500, marginBottom: 4 }}>
              STREAK AT
            </p>
            <h3 style={{ color: 'var(--color-text-main)', fontWeight: 700, fontSize: 18 }}>{firmName}</h3>
          </div>
          <span className="badge-orange">
            🔥 Active
          </span>
        </div>

        {/* Big streak number */}
        <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={count}
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.2, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            >
              <span
                className="streak-glow"
                style={{
                  fontSize: 96,
                  fontWeight: 900,
                  color: '#FF6B00',
                  lineHeight: 1,
                  display: 'block',
                }}
              >
                {count}
              </span>
            </motion.div>
          </AnimatePresence>
          <p style={{ color: 'var(--color-text-subtle)', fontSize: 14, marginTop: 8 }}>
            days of {goal} • {rewardDesc}
          </p>
        </div>

        {/* Progress bar */}
        <div style={{ marginTop: 8 }}>
          <div style={{
            display: 'flex', justifyContent: 'space-between',
            fontSize: 12, color: 'var(--color-text-muted)', marginBottom: 6,
          }}>
            <span>Progress</span>
            <span style={{ color: '#FF6B00', fontWeight: 600 }}>{Math.round(percent)}%</span>
          </div>
          <div style={{
            height: 8, background: 'var(--color-surface-2)',
            borderRadius: 99, overflow: 'hidden',
          }}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${percent}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              style={{
                height: '100%',
                background: isComplete
                  ? 'linear-gradient(90deg, #10B981, #059669)'
                  : 'linear-gradient(90deg, #FF6B00, #FF8C42)',
                borderRadius: 99,
              }}
            />
          </div>
        </div>

        {/* Progress timeline dots */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16, padding: '0 4px' }}>
          {Array.from({ length: goal }).map((_, i) => (
            <motion.div
              key={i}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: i * 0.04 }}
              style={{
                width: goal > 10 ? 10 : 16,
                height: goal > 10 ? 10 : 16,
                borderRadius: '50%',
                background: i < count
                  ? '#FF6B00'
                  : i === count
                  ? '#FFD6B8'
                  : 'var(--color-surface-2)',
                border: i === count ? '2px solid #FF6B00' : '2px solid transparent',
                flexShrink: 0,
              }}
            />
          ))}
        </div>

        {lastUpdated && (
          <p style={{ color: 'var(--color-text-muted)', fontSize: 11, marginTop: 12, textAlign: 'right' }}>
            Last visit: {new Date(lastUpdated).toLocaleDateString()}
          </p>
        )}

        {isComplete && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              marginTop: 16,
              background: '#ECFDF5',
              border: '1px solid #6EE7B7',
              borderRadius: 12,
              padding: '10px 14px',
              textAlign: 'center',
              color: '#059669',
              fontWeight: 600,
              fontSize: 14,
            }}
          >
            🎉 Streak complete! Collect your reward.
          </motion.div>
        )}
      </div>
    </>
  );
}
