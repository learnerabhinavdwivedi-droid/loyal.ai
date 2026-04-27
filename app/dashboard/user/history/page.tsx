'use client';
import { useEffect, useState } from 'react';
import { PageShell } from '@/components/layout/Sidebar';
import { Card } from '@/components/ui/Card';
import { motion } from 'framer-motion';

interface Tx { id: string; firm_id: string; amount: number; tx_ref: string; timestamp: string }

export default function HistoryPage() {
  const [txs, setTxs] = useState<Tx[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/user/history').then(r => r.json()).then(d => {
      setTxs(d.transactions ?? []);
      setLoading(false);
    });
  }, []);

  return (
    <PageShell role="user">
      <div style={{ maxWidth: 700 }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontWeight: 800, fontSize: 28 }}>Transaction History</h1>
          <p style={{ color: 'var(--color-text-subtle)', marginTop: 4 }}>Every validated payment contributing to your streaks.</p>
        </div>

        <Card>
          {loading ? (
            <div style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: 32 }}>Loading...</div>
          ) : txs.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: 32 }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🧾</div>
              <p>No transactions yet. Make your first visit to see your history here.</p>
            </div>
          ) : (
            <div>
              {txs.map((tx, i) => (
                <motion.div
                  key={tx.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '14px 0',
                    borderBottom: i < txs.length - 1 ? '1px solid var(--color-border)' : 'none',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div style={{
                      width: 42, height: 42, borderRadius: '50%',
                      background: 'var(--color-primary-light)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontWeight: 700, fontSize: 14, color: '#FF6B00',
                    }}>
                      ✓
                    </div>
                    <div>
                      <p style={{ fontWeight: 600, fontSize: 14, color: 'var(--color-text-main)' }}>
                        Verified Visit
                      </p>
                      <p style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                        Ref: {tx.tx_ref} • {new Date(tx.timestamp).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </p>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ fontWeight: 700, color: '#FF6B00', fontSize: 16 }}>₹{tx.amount.toLocaleString()}</p>
                    <p style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>
                      {new Date(tx.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </PageShell>
  );
}
