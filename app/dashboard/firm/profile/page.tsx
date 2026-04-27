'use client';
import { useEffect, useState } from 'react';
import { PageShell } from '@/components/layout/Sidebar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';

export default function FirmProfilePage() {
  const [form, setForm] = useState({ name: '', lat: '', lng: '', radius: 100 });
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetch('/api/firm/me').then(r => r.json()).then(d => {
      if (d.firm) {
        setForm({
          name: d.firm.name,
          lat: d.firm.lat.toString(),
          lng: d.firm.lng.toString(),
          radius: d.firm.geofence_radius ?? 100,
        });
      }
    });
  }, []);

  const detectLocation = () => {
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      pos => {
        setForm(f => ({ ...f, lat: pos.coords.latitude.toFixed(6), lng: pos.coords.longitude.toFixed(6) }));
        setLocating(false);
        toast('Location acquired!', 'success');
      },
      () => { 
        toast('Location denied. Please ensure you gave Chrome permission.', 'error'); 
        setLocating(false); 
      }
    );
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/firm/me', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          name: form.name, 
          lat: +form.lat, 
          lng: +form.lng,
          geofence_radius: form.radius
        }),
      });
      const d = await res.json();
      if (res.ok) {
        toast(d.message || 'Profile saved successfully!', 'success');
      } else {
        toast(d.error || 'Failed to save', 'error');
      }
    } catch {
      toast('Network error saving profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageShell role="firm">
      <div style={{ maxWidth: 560, margin: '0 auto' }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontWeight: 800, fontSize: 28 }}>Store Profile & Config</h1>
          <p style={{ color: 'var(--color-text-subtle)', marginTop: 4 }}>
            Update your business identity and security perimeter. If your QR code crashes, simply hit Save here!
          </p>
        </div>

        <Card>
          <div style={{ marginBottom: 24 }}>
            <label style={{ fontSize: 12, fontWeight: 700, color: '#6B7280', display: 'block', marginBottom: 8, textTransform: 'uppercase' }}>
              Public Business Name
            </label>
            <input 
              className="input-field" 
              placeholder="e.g. Abhinav's Coffee House"
              value={form.name} 
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))} 
            />
          </div>

          <div style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase' }}>
                Store GPS Location
              </label>
              <button 
                onClick={detectLocation} 
                style={{ fontSize: 12, color: '#FF6B00', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer' }}
              >
                {locating ? '⏳ Detecting...' : '📍 Auto-detect'}
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <input className="input-field" placeholder="Latitude" value={form.lat} onChange={e => setForm(f => ({ ...f, lat: e.target.value }))} />
              <input className="input-field" placeholder="Longitude" value={form.lng} onChange={e => setForm(f => ({ ...f, lng: e.target.value }))} />
            </div>
            <p style={{ fontSize: 11, color: '#6B7280', marginTop: 8 }}>This establishes the center of your anti-fraud boundary.</p>
          </div>

          <div style={{ marginBottom: 32 }}>
            <label style={{ fontSize: 12, fontWeight: 700, color: '#6B7280', display: 'block', marginBottom: 8, textTransform: 'uppercase' }}>
              Anti-Fraud Scan Radius: {form.radius} metres
            </label>
            <input 
              type="range" 
              min="20" max="300" step="10" 
              value={form.radius}
              onChange={e => setForm(f => ({ ...f, radius: Number(e.target.value) }))}
              style={{ width: '100%', accentColor: '#FF6B00' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#9CA3AF', marginTop: 4 }}>
              <span>20m (Kiosk)</span>
              <span>100m (Standard)</span>
              <span>300m (Mall/Large)</span>
            </div>
          </div>

          <Button loading={loading} onClick={handleSave} disabled={!form.name || !form.lat || !form.lng} size="lg" style={{width: '100%'}}>
            💾 Save Profile Config
          </Button>
        </Card>
      </div>
    </PageShell>
  );
}
