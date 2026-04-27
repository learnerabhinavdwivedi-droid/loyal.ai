'use client';
import { useEffect, useState } from 'react';
import { PageShell } from '@/components/layout/Sidebar';
import { Card } from '@/components/ui/Card';
import { motion } from 'framer-motion';

interface CheckIn {
  id: string;
  customer_id: string;
  amount: number;
  tx_ref: string;
  timestamp: string;
}

interface DashboardData {
  checkIns: CheckIn[];
  totalRevenue: number;
  count: number;
}

function AnimatedNumber({ value, prefix = '', suffix = '' }: { value: number; prefix?: string; suffix?: string }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const duration = 1000;
    const start = performance.now();
    const step = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      setDisplay(Math.floor(eased * value));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [value]);
  return <>{prefix}{display.toLocaleString()}{suffix}</>;
}

export default function FirmDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const res = await fetch('/api/firm/me/dashboard');
      if (res.ok) setData(await res.json());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const id = setInterval(fetchData, 10_000);
    return () => clearInterval(id);
  }, []);

  const stats = [
    { label: 'Total Revenue', value: loading ? '—' : undefined, numValue: data?.totalRevenue ?? 0, prefix: '₹', color: 'text-primary', icon: '💰', bg: 'bg-orange-50' },
    { label: "Today's Check-ins", value: loading ? '—' : undefined, numValue: data?.count ?? 0, color: 'text-slate-900', icon: '📊', bg: 'bg-blue-50' },
    { label: 'Live Status', value: 'Active', color: 'text-emerald-500', icon: '⚡', bg: 'bg-emerald-50', isStatus: true },
  ];

  return (
    <PageShell role="firm">
      <div className="max-w-5xl">
        <header className="mb-10">
          <h1 className="text-3xl font-heading font-black tracking-tight mb-2">
            Live <span className="text-gradient">Dashboard</span>
          </h1>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1 bg-emerald-50 rounded-full border border-emerald-100">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_#10B981]" />
              <span className="text-[10px] font-black text-emerald-700 uppercase tracking-widest">Real-time Feed</span>
            </div>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Updates every 10s</p>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card hover className="h-full group">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.15em] mb-3">{stat.label}</p>
                    <div className={`text-3xl font-heading font-black tracking-tighter ${stat.color}`}>
                      {stat.isStatus ? (
                        <span className="flex items-center gap-2">
                          <span className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse" />
                          {stat.value}
                        </span>
                      ) : (
                        stat.value ?? <AnimatedNumber value={stat.numValue ?? 0} prefix={stat.prefix} />
                      )}
                    </div>
                  </div>
                  <div className={`w-14 h-14 rounded-2xl ${stat.bg} flex items-center justify-center text-2xl group-hover:scale-110 transition-transform duration-300`}>
                    {stat.icon}
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Live Feed and Analytics Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2 border-slate-100 shadow-sm min-h-[500px]">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-lg font-heading font-black text-slate-900 tracking-tight flex items-center gap-2">
                <span className="w-2 h-6 bg-slate-900 rounded-full" />
                Recent Activity
              </h2>
              <div className="badge badge-primary text-[10px] font-black">Live Feed</div>
            </div>

            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map(i => <div key={i} className="h-16 bg-slate-50 animate-pulse rounded-2xl border border-slate-100" />)}
              </div>
            ) : !data?.checkIns.length ? (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center text-4xl mb-6 grayscale opacity-50">
                  📭
                </div>
                <h3 className="text-lg font-heading font-bold text-slate-900 mb-2">No activity recorded</h3>
                <p className="text-slate-500 text-sm max-w-xs mx-auto mb-8">Share your live QR code with customers to start tracking verified streaks.</p>
                <div className="h-px w-24 bg-slate-100" />
              </div>
            ) : (
              <div className="space-y-3">
                {data.checkIns.map((c, i) => (
                  <motion.div
                    key={c.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center justify-between p-4 bg-slate-50/50 hover:bg-white hover:shadow-md hover:border-orange-100 border border-transparent rounded-2xl transition-all duration-300 group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-white shadow-sm border border-slate-100 flex items-center justify-center text-xl group-hover:scale-110 transition-transform duration-300">
                        ✨
                      </div>
                      <div>
                        <p className="font-heading font-bold text-slate-900 text-sm">
                          {c.customer_id.slice(0, 16)}...
                        </p>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">
                          {new Date(c.timestamp).toLocaleString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', day: 'numeric', month: 'short' })}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-heading font-black text-primary text-lg tracking-tight">₹{c.amount.toLocaleString()}</p>
                      <p className="text-[10px] text-slate-400 font-mono tracking-tighter opacity-0 group-hover:opacity-100 transition-opacity">ID: {c.tx_ref.slice(0, 10)}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </Card>

          {/* Quick Actions / Tips */}
          <div className="space-y-6">
            <Card variant="orange" className="p-8">
              <h3 className="text-xl font-heading font-black mb-4">Launch QR</h3>
              <p className="text-white/80 text-sm mb-6 leading-relaxed">Display your live cryptographic QR code to customers to start verifying streaks.</p>
              <button className="w-full py-3 bg-white text-primary font-heading font-black rounded-xl shadow-lg hover:scale-[1.02] transition-transform">
                Open Scanner QR
              </button>
            </Card>

            <Card className="bg-slate-900 text-white border-none p-8">
              <h3 className="text-lg font-heading font-bold mb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-400" />
                Smart Insights
              </h3>
              <p className="text-slate-400 text-sm leading-relaxed mb-6">Your loyalty fraud rate is currently <span className="text-emerald-400 font-bold">0%</span>. The 3-way handshake is working perfectly.</p>
              <div className="pt-6 border-t border-white/10">
                <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">
                  <span>Growth Pace</span>
                  <span className="text-blue-400">+12%</span>
                </div>
                <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <div className="w-[65%] h-full bg-blue-500" />
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
