'use client';
import { useState, useEffect } from 'react';
import { PageShell } from '@/components/layout/Sidebar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { motion, AnimatePresence } from 'framer-motion';

interface Scheme { id: string; min_spend: number; streak_goal: number; reward_desc: string; firm_name: string; firm_id: string }

type VerifyResult = {
  success?: boolean; message?: string; newStreakCount?: number; streakGoal?: number; streakCompleted?: boolean;
  error?: string; code?: string; distanceMetres?: number;
};

export default function PayPage() {
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [selectedScheme, setSelectedScheme] = useState<Scheme | null>(null);
  const [qrToken, setQrToken] = useState('');
  const [txRef, setTxRef] = useState('');
  const [amount, setAmount] = useState('');
  const [status, setStatus] = useState<'idle' | 'locating' | 'verifying' | 'done'>('idle');
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [locationWarning, setLocationWarning] = useState('');

  useEffect(() => {
    // Fetch streaks to find available firms
    fetch('/api/user/streaks').then(r => r.json()).then(d => {
      const s = (d.streaks ?? []).map((x: Scheme & { scheme_id: string }) => ({ ...x, id: x.scheme_id }));
      setSchemes(s);
      if (s.length) setSelectedScheme(s[0]);
    });
  }, []);

  const getDeviceFingerprint = () => {
    const raw = [
      navigator.userAgent,
      navigator.hardwareConcurrency ?? 'n/a',
      screen.width + 'x' + screen.height,
      Intl.DateTimeFormat().resolvedOptions().timeZone,
    ].join('|');
    return raw;
  };

  const handlePay = async () => {
    if (!selectedScheme || !qrToken || !txRef || !amount) return;
    setStatus('locating'); setResult(null); setLocationWarning('');

    let lat: number, lng: number;
    try {
      const pos = await new Promise<GeolocationPosition>((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 8000, enableHighAccuracy: true })
      );
      lat = pos.coords.latitude;
      lng = pos.coords.longitude;
    } catch {
      setLocationWarning('Location access denied or unavailable. You must be at the shop to verify your visit.');
      setStatus('idle');
      return;
    }

    setStatus('verifying');
    const res = await fetch('/api/verify-streak', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        qrToken, lat, lng, txRef, amount: +amount,
        deviceFingerprint: getDeviceFingerprint(),
      }),
    });
    const data = await res.json() as VerifyResult;
    setResult(data);
    setStatus('done');
  };

  const isWarning = result?.code === 'LOCATION_MISMATCH';

  return (
    <PageShell role="user">
      <div style={{ maxWidth: 520, margin: '0 auto' }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontWeight: 800, fontSize: 28 }}>Verify Visit</h1>
          <p style={{ color: 'var(--color-text-subtle)', marginTop: 4 }}>Scan the shop QR, enter your payment details, confirm.</p>
        </div>

        <Card style={{ marginBottom: 16 }}>
          {/* Scheme selector */}
          <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-subtle)', display: 'block', marginBottom: 6 }}>SHOP</label>
          <select className="input-field" style={{ marginBottom: 14 }}
            onChange={e => setSelectedScheme(schemes.find(s => s.id === e.target.value) ?? null)}>
            {schemes.map(s => <option key={s.id} value={s.id}>{s.firm_name}</option>)}
          </select>

          <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-subtle)', display: 'block', marginBottom: 6 }}>QR CODE VALUE (paste the scanned text)</label>
          <input className="input-field" style={{ marginBottom: 14 }} placeholder="Paste QR token here..." value={qrToken} onChange={e => setQrToken(e.target.value)} />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-subtle)', display: 'block', marginBottom: 6 }}>AMOUNT (₹)</label>
              <input className="input-field" type="number" min="0" placeholder="e.g. 650" value={amount} onChange={e => setAmount(e.target.value)} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-subtle)', display: 'block', marginBottom: 6 }}>TRANSACTION ID</label>
              <input className="input-field" placeholder="e.g. UPI ref no." value={txRef} onChange={e => setTxRef(e.target.value)} />
            </div>
          </div>

          {/* Location warning */}
          <AnimatePresence>
            {locationWarning && (
              <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
                style={{ background: '#FFF7ED', border: '2px solid #FF6B00', borderRadius: 12, padding: 14, marginBottom: 14, display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <span style={{ fontSize: 20 }}>📍</span>
                <div>
                  <p style={{ fontWeight: 700, color: '#FF6B00', marginBottom: 4 }}>You are not at the shop.</p>
                  <p style={{ fontSize: 13, color: '#92400E' }}>{locationWarning}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Main pay button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className={`btn-primary ${status === 'locating' ? 'pulse-orange' : ''}`}
            style={{ width: '100%', fontSize: 17, padding: '0.875rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}
            onClick={handlePay}
            disabled={status === 'locating' || status === 'verifying' || !qrToken || !txRef || !amount}
          >
            {status === 'idle' && <><span>📍</span> Confirm Visit & Verify</>}
            {status === 'locating' && <><span>⏳</span> Getting your location...</>}
            {status === 'verifying' && <><span>🔐</span> Verifying security checks...</>}
            {status === 'done' && <><span>✅</span> Done</>}
          </motion.button>
        </Card>

        {/* Result */}
        <AnimatePresence>
          {result && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <Card style={{
                background: result.success ? '#ECFDF5' : (isWarning ? '#FFF7ED' : '#FEF2F2'),
                border: `1px solid ${result.success ? '#6EE7B7' : (isWarning ? '#FED7AA' : '#FCA5A5')}`,
                textAlign: 'center',
              }}>
                <div style={{ fontSize: 40, marginBottom: 10 }}>
                  {result.success ? '🎉' : isWarning ? '📍' : '❌'}
                </div>
                <p style={{ fontWeight: 700, fontSize: 16, color: result.success ? '#059669' : (isWarning ? '#92400E' : '#DC2626') }}>
                  {result.message ?? result.error}
                </p>
                {result.success && (
                  <p style={{ fontSize: 13, color: '#6B7280', marginTop: 6 }}>
                    Streak: {result.newStreakCount}/{result.streakGoal}
                  </p>
                )}
                {isWarning && result.distanceMetres && (
                  <p style={{ fontSize: 13, color: '#92400E', marginTop: 6 }}>
                    You are {result.distanceMetres}m away. Must be within 100m.
                  </p>
                )}
                <Button variant="ghost" size="sm" style={{ marginTop: 12 }} onClick={() => { setResult(null); setStatus('idle'); setQrToken(''); setTxRef(''); setAmount(''); }}>
                  Try Again
                </Button>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageShell>
  );
}
