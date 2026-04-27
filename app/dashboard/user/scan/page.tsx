'use client';
import { useState, useCallback, useEffect } from 'react';
import { PageShell } from '@/components/layout/Sidebar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Scanner } from '@yudiel/react-qr-scanner';
import { useSecureFetch } from '@/components/providers/CsrfProvider';
import { getDeviceFingerprint } from '@/lib/fingerprint';
import { useToast } from '@/components/ui/Toast';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';

export default function UserScanPage() {
  const [txRef, setTxRef] = useState('');
  const [amount, setAmount] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const secureFetch = useSecureFetch();
  const { toast } = useToast();
  const router = useRouter();

  // Location state
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [locating, setLocating] = useState(false);

  // Fetch location on mount or when scanning starts
  useEffect(() => {
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      pos => {
        setLat(pos.coords.latitude);
        setLng(pos.coords.longitude);
        setLocating(false);
      },
      err => {
        toast('Location access is required to verify streaks against the geofence.', 'warning');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, [toast]);

  const handleScan = useCallback(async (token: string) => {
    if (loading || !isScanning) return;
    
    if (!lat || !lng) {
      toast('GPS location not yet acquired. Please allow location access.', 'error');
      setIsScanning(false);
      return;
    }

    setLoading(true);
    setIsScanning(false);

    try {
      const fingerprint = getDeviceFingerprint();

      const res = await secureFetch('/api/verify-streak', {
        method: 'POST',
        body: JSON.stringify({
          qrToken: token,
          lat,
          lng,
          txRef,
          amount: Number(amount),
          deviceFingerprint: fingerprint,
        }),
      });

      const data = await res.json() as { success?: boolean; error?: string; message?: string; newStreakCount?: number; streakCompleted?: boolean };

      if (res.ok && data.success) {
        toast(data.message || 'Streak incremented successfully!', 'success');
        if (data.streakCompleted) {
          setTimeout(() => router.push('/dashboard/user/rewards'), 1500);
        } else {
          setTimeout(() => router.push('/dashboard/user'), 1500);
        }
      } else {
        toast(data.error || 'Verification failed.', 'error');
      }
    } catch (e) {
      toast('Network error during verification.', 'error');
    } finally {
      setLoading(false);
    }
  }, [isScanning, loading, lat, lng, txRef, amount, secureFetch, toast, router]);

  return (
    <PageShell role="user">
      <div className="max-w-2xl mx-auto pb-20">
        <header className="mb-10">
          <h1 className="text-3xl font-heading font-black tracking-tight mb-2">
            Scan to <span className="text-gradient">Earn</span>
          </h1>
          <p className="text-slate-500 font-medium">
            Point your camera at the merchant&apos;s live QR code to increment your streak.
          </p>
        </header>

        <div className="grid grid-cols-1 gap-8">
          <Card className="border-slate-100 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5">
              <svg width="60" height="60" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1.41 16.09V20h-2.82v-1.91c-1.57-.33-3.14-1.28-3.14-3.14h1.79c0 .73.66 1.41 1.35 1.41.87 0 1.41-.54 1.41-1.35 0-.82-.66-1.18-1.74-1.61l-.54-.22c-1.41-.54-2.43-1.41-2.43-2.91 0-1.41 1.28-2.61 2.61-2.91V6h2.82v1.91c1.57.33 3.14 1.28 3.14 3.14h-1.79c0-.73-.66-1.41-1.35-1.41-.87 0-1.41.54-1.41 1.35 0 .82.66 1.18 1.74 1.61l.54.22c1.41.54 2.43 1.41 2.43 2.91 0 1.41-1.28 2.61-2.61 2.91z"/></svg>
            </div>
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-6 flex items-center gap-2">
              <span className="w-1.5 h-4 bg-primary rounded-full" />
              1. Payment Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="label-premium">BILL / TRANSACTION ID</label>
                <input 
                  className="input-premium" 
                  placeholder="e.g. TXN-99421"
                  value={txRef} 
                  onChange={e => setTxRef(e.target.value)} 
                  disabled={isScanning}
                />
              </div>
              <div>
                <label className="label-premium">AMOUNT SPENT (₹)</label>
                <input 
                  className="input-premium" 
                  type="number"
                  placeholder="e.g. 500"
                  value={amount} 
                  onChange={e => setAmount(e.target.value)} 
                  disabled={isScanning}
                />
              </div>
            </div>
          </Card>

          <Card className="text-center relative overflow-hidden border-slate-100 shadow-sm p-0 min-h-[400px] flex flex-col">
            <div className="p-6 text-left border-b border-slate-50">
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                <span className="w-1.5 h-4 bg-indigo-500 rounded-full" />
                2. Scan QR Code
              </h3>
            </div>
            
            <div className="flex-1 relative flex flex-col items-center justify-center p-8 bg-slate-50/50">
              <AnimatePresence>
                {loading && (
                  <motion.div 
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-white/95 z-50 flex flex-col items-center justify-center p-8"
                  >
                    <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6 relative">
                      <div className="absolute inset-0 border-4 border-primary/20 rounded-full border-t-primary animate-spin" />
                      <span className="text-3xl">🛡️</span>
                    </div>
                    <h4 className="text-xl font-heading font-black text-slate-900 mb-2">Verifying Handshake</h4>
                    <p className="text-slate-500 text-sm font-medium">Checking GPS, Device Hash, and Token.</p>
                  </motion.div>
                )}
              </AnimatePresence>

              {!isScanning ? (
                <div className="w-full">
                  <div className="w-24 h-24 bg-white rounded-3xl shadow-sm flex items-center justify-center text-5xl mb-6 mx-auto border border-slate-100 group hover:scale-110 transition-transform duration-300">
                    📷
                  </div>
                  <h4 className="text-lg font-heading font-bold text-slate-900 mb-2">Camera Idle</h4>
                  <p className="text-slate-500 text-sm mb-10 max-w-xs mx-auto">Click below to start scanning. We&apos;ll use your location to verify the scan.</p>
                  
                  <div className="flex flex-col gap-4 max-w-xs mx-auto">
                    <Button 
                      onClick={() => setIsScanning(true)} 
                      disabled={!txRef || !amount || Number(amount) <= 0 || locating}
                      size="lg"
                      className="w-full shadow-orange-glow"
                    >
                      {locating ? 'Acquiring GPS...' : 'Start Scanner'}
                    </Button>
                    
                    {(!txRef || !amount) && (
                      <div className="flex items-center justify-center gap-2 text-red-500 text-[10px] font-black uppercase tracking-tighter">
                        <span className="w-1 h-1 rounded-full bg-red-500" />
                        Enter bill details first
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="w-full h-full min-h-[350px] bg-black rounded-2xl overflow-hidden relative group">
                  <Scanner 
                    onScan={(codes: any[]) => { if(codes.length > 0) handleScan(codes[0].rawValue); }}
                    onError={(error: any) => console.log(error?.message)}
                    scanDelay={1000}
                  />
                  
                  {/* Scanner overlay visuals */}
                  <div className="absolute inset-0 border-[40px] border-black/40 pointer-events-none" />
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 border-2 border-primary/50 rounded-3xl pointer-events-none shadow-[0_0_0_1000px_rgba(0,0,0,0.5)]">
                    <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-primary rounded-tl-xl" />
                    <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-primary rounded-tr-xl" />
                    <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-primary rounded-bl-xl" />
                    <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-primary rounded-br-xl" />
                    <div className="absolute top-0 left-0 w-full h-[2px] bg-primary/50 animate-[scan_2s_ease-in-out_infinite]" />
                  </div>

                  <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20">
                    <Button onClick={() => setIsScanning(false)} variant="secondary" className="bg-white/10 backdrop-blur-md border-white/20 text-white hover:bg-white/20 px-8 py-2 text-xs">
                      Cancel Scanning
                    </Button>
                  </div>
                </div>
              )}
            </div>
            
            <div className="p-4 bg-slate-100/50 flex items-center justify-center gap-6">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${lat ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{lat ? 'GPS Locked' : 'Locating...'}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Handshake Ready</span>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <style jsx global>{`
        @keyframes scan {
          0%, 100% { top: 0; }
          50% { top: 100%; }
        }
      `}</style>
    </PageShell>
  );
}
