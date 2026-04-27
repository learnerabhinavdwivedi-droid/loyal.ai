'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@clerk/nextjs';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

import { CreateOrganization } from '@clerk/nextjs';

export default function OnboardingPage() {
  const router = useRouter();
  const { orgRole } = useAuth();
  const [form, setForm] = useState({ name: '', lat: '', lng: '' });
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState('');

  const detectLocation = () => {
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      pos => {
        setForm(f => ({ ...f, lat: pos.coords.latitude.toFixed(6), lng: pos.coords.longitude.toFixed(6) }));
        setLocating(false);
      },
      () => { setError('Location denied. Enter manually.'); setLocating(false); }
    );
  };

  const handleRegister = async () => {
    setLoading(true); setError('');
    const res = await fetch('/api/firm/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: form.name, lat: +form.lat, lng: +form.lng }),
    });
    const d = await res.json() as { success?: boolean; error?: string };
    setLoading(false);
    if (d.success) {
      router.push('/dashboard/firm');
    } else setError(d.error ?? 'Registration failed');
  };

  if (orgRole !== 'org:admin') {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        background: 'linear-gradient(135deg, #FFF7F0 0%, #FFFFFF 100%)',
      }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <h1 style={{ fontWeight: 800, fontSize: 26 }}>First, Name Your Business</h1>
          <p style={{ color: '#6B7280', marginTop: 6 }}>Create your official Clerk Organization tenant to isolate your customer data.</p>
        </div>
        <CreateOrganization afterCreateOrganizationUrl="/onboarding" />
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #FFF7F0 0%, #FFFFFF 100%)',
    }}>
      <div style={{ width: '100%', maxWidth: 460, padding: '0 1.5rem' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🏪</div>
          <h1 style={{ fontWeight: 800, fontSize: 26 }}>Register Your Location</h1>
          <p style={{ color: '#6B7280', marginTop: 6 }}>Set up your firm's geolocation to enforce the 100m geofence.</p>
        </div>

        <Card>
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#6B7280', display: 'block', marginBottom: 6 }}>BUSINESS NAME (Public facing)</label>
            <input className="input-field" placeholder="e.g. Ravi's Coffee House"
              value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
          </div>

          <div style={{ marginBottom: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#6B7280' }}>LOCATION (for 100m geofence)</label>
              <button onClick={detectLocation} style={{ fontSize: 12, color: '#FF6B00', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer' }}>
                {locating ? '⏳' : '📍'} Auto-detect
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <input className="input-field" placeholder="Latitude e.g. 12.9716"
                value={form.lat} onChange={e => setForm(f => ({ ...f, lat: e.target.value }))} />
              <input className="input-field" placeholder="Longitude e.g. 77.5946"
                value={form.lng} onChange={e => setForm(f => ({ ...f, lng: e.target.value }))} />
            </div>
          </div>

          {error && <p style={{ color: '#DC2626', fontSize: 13, marginBottom: 12 }}>❌ {error}</p>}

          <Button loading={loading} onClick={handleRegister}
            disabled={!form.name || !form.lat || !form.lng} size="lg">
            Finalize Profile
          </Button>
        </Card>
      </div>
    </div>
  );
}
