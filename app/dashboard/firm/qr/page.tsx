'use client';
import { useEffect, useState, useCallback, useRef } from 'react';
import { PageShell } from '@/components/layout/Sidebar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

interface SchemeItem { id: string; min_spend: number; streak_goal: number; reward_desc: string }

export default function FirmQRPage() {
  const [schemes, setSchemes] = useState<SchemeItem[]>([]);
  const [selectedScheme, setSelectedScheme] = useState<string>('');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch('/api/firm/schemes').then(r => r.json()).then(d => {
      const active = d.schemes?.filter((s: any) => s.is_active) ?? [];
      setSchemes(active);
      if (active.length) setSelectedScheme(active[0].id);
    });
  }, []);

  const generateQR = useCallback(async () => {
    if (!selectedScheme) return;
    setLoading(true);
    try {
      const res = await fetch('/api/firm/qr', { 
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify({ schemeId: selectedScheme }) 
      });

      if (!res.ok) {
        const errorData = await res.json();
        alert(errorData.error || 'Failed to generate QR Code. Please check your Profile settings.');
        setLoading(false);
        return;
      }

      const { token } = await res.json();
      const QRCode = (await import('qrcode')).default;
      const url = await QRCode.toDataURL(token, { 
        width: 400, 
        margin: 2, 
        color: { dark: '#000000', light: '#FFFFFF' } 
      });
      setQrDataUrl(url);
    } finally {
      setLoading(false);
    }
  }, [selectedScheme]);

  const handlePrint = () => {
    if (printRef.current) {
      const printContent = printRef.current.innerHTML;
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>Print Standee</title>
              <style>
                body { margin: 0; display: flex; align-items: center; justify-content: center; height: 100vh; background: #fff; font-family: sans-serif; }
                .standee { border: 2px solid #FF6B00; border-radius: 20px; padding: 40px; text-align: center; max-width: 400px; box-shadow: 0 10px 25px rgba(0,0,0,0.1); }
                h1 { color: #FF6B00; font-size: 32px; margin: 0 0 10px 0; font-weight: 900; }
                p { color: #4B5563; font-size: 18px; margin-bottom: 30px; font-weight: bold; }
                img { width: 300px; height: 300px; border-radius: 12px; margin-bottom: 20px; }
                .footer { font-size: 14px; color: #9CA3AF; }
              </style>
            </head>
            <body>
              <div class="standee">
                ${printContent}
              </div>
            </body>
          </html>
        `);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
          printWindow.print();
          printWindow.close();
        }, 500);
      }
    }
  };

  const scheme = schemes.find(s => s.id === selectedScheme);

  return (
    <PageShell role="firm">
      <div style={{ maxWidth: 640, margin: '0 auto' }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontWeight: 800, fontSize: 28 }}>Your Static QR Standee</h1>
          <p style={{ color: 'var(--color-text-subtle)', marginTop: 4 }}>
            Print this code and tape it next to your Payment QR. Customers scan it to earn loyalty streaks!
          </p>
        </div>

        {!qrDataUrl ? (
          <Card style={{ textAlign: 'center', padding: '3rem' }}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>🖨️</div>
            <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Ready to Print?</h3>
            <p style={{ color: 'var(--color-text-muted)', marginBottom: 24 }}>
              Click below to generate the unexpiring Standee QR code for your firm.
            </p>

            {schemes.length === 0 ? (
              <div style={{ padding: 16, background: '#FEE2E2', color: '#B91C1C', borderRadius: 8, marginBottom: 24 }}>
                <strong>No Active Schemes Found!</strong><br/>
                Please navigate to the <b>🎯 Schemes</b> tab on the left to create a loyalty scheme first. You cannot print a QR code without a scheme to link it to!
              </div>
            ) : (
              <div style={{ marginBottom: 24, textAlign: 'left', maxWidth: 300, margin: '0 auto 24px auto' }}>
                <label style={{ fontSize: 12, fontWeight: 700, color: '#6B7280', display: 'block', marginBottom: 8, textTransform: 'uppercase' }}>Select Active Scheme to Link</label>
                <select className="input-field" value={selectedScheme} onChange={e => setSelectedScheme(e.target.value)}>
                  {schemes.map(s => <option key={s.id} value={s.id}>{s.reward_desc} (Goal: {s.streak_goal})</option>)}
                </select>
              </div>
            )}

            <Button size="lg" onClick={generateQR} loading={loading} disabled={schemes.length === 0 || !selectedScheme}>
              Generate Standee
            </Button>
          </Card>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'center' }}>
            {/* The Print Preview Area */}
            <div 
              style={{
                background: '#fff', border: '1px solid #E5E7EB', borderRadius: 20, padding: 40,
                boxShadow: '0 10px 25px rgba(0,0,0,0.05)', textAlign: 'center', width: '100%', maxWidth: 460
              }}
            >
              <div ref={printRef}>
                <h1>Scan & Earn</h1>
                <p>Verify your payment to get closer to: <br/><span style={{color: '#FF6B00'}}>{scheme?.reward_desc}</span></p>
                <img src={qrDataUrl} alt="Firm QR Code" style={{ width: '100%', maxWidth: 300, height: 'auto', borderRadius: 12, margin: '0 auto', display: 'block' }} />
                <div style={{ marginTop: 20, fontSize: 13, color: '#9CA3AF' }}>Powered by Loyal.ai</div>
              </div>
            </div>

            <Button size="lg" onClick={handlePrint} style={{ width: '100%', maxWidth: 460 }}>
              🖨️ Print Standee Page
            </Button>
            <button onClick={() => setQrDataUrl('')} style={{ background: 'none', border: 'none', color: '#6B7280', fontSize: 14, cursor: 'pointer', textDecoration: 'underline' }}>
              Reset Generator
            </button>
          </div>
        )}
      </div>
    </PageShell>
  );
}
