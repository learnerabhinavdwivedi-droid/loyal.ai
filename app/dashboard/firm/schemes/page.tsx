'use client';
import { useState, useEffect } from 'react';
import { PageShell } from '@/components/layout/Sidebar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { motion, AnimatePresence } from 'framer-motion';

interface Scheme { id: string; version_id: number; min_spend: number; streak_goal: number; reward_desc: string; is_active: number; created_at: string }

export default function FirmSchemesPage() {
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ minSpend: '', streakGoal: '', rewardDesc: '' });
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const fetchSchemes = async () => {
    const res = await fetch('/api/firm/schemes');
    const d = await res.json() as { schemes: Scheme[] };
    setSchemes(d.schemes ?? []);
    setLoading(false);
  };

  useEffect(() => { fetchSchemes(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true); setError(''); setSuccess('');
    const res = await fetch('/api/firm/schemes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ minSpend: +form.minSpend, streakGoal: +form.streakGoal, rewardDesc: form.rewardDesc }),
    });
    const d = await res.json() as { success: boolean; version: number; error?: string };
    setSaving(false);
    if (d.success) {
      setSuccess(`New scheme v${d.version} created! Existing customers keep their progress on the old version.`);
      setForm({ minSpend: '', streakGoal: '', rewardDesc: '' });
      fetchSchemes();
    } else setError(d.error ?? 'Failed to create scheme');
  };

  return (
    <PageShell role="firm">
      <div className="max-w-4xl">
        <header className="mb-10">
          <h1 className="text-3xl font-heading font-black tracking-tight mb-2">
            Scheme <span className="text-gradient">Builder</span>
          </h1>
          <p className="text-slate-500 font-medium">
            Rules are versioned — changing a rule never affects customers mid-streak.
          </p>
        </header>

        {/* Create form */}
        <Card className="mb-12 border-orange-100 shadow-sm">
          <h2 className="text-lg font-heading font-bold text-slate-900 mb-6 flex items-center gap-2">
            <span className="w-2 h-6 bg-primary rounded-full" />
            Create New Scheme Version
          </h2>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="label-premium">MINIMUM SPEND (₹)</label>
                <input className="input-premium" type="number" min="1" placeholder="e.g. 500" value={form.minSpend}
                  onChange={e => setForm(f => ({ ...f, minSpend: e.target.value }))} required />
              </div>
              <div>
                <label className="label-premium">STREAK GOAL (days)</label>
                <input className="input-premium" type="number" min="2" max="365" placeholder="e.g. 7" value={form.streakGoal}
                  onChange={e => setForm(f => ({ ...f, streakGoal: e.target.value }))} required />
              </div>
            </div>
            <div className="mb-6">
              <label className="label-premium">REWARD DESCRIPTION</label>
              <input className="input-premium" placeholder="e.g. Free dessert after 7 consecutive visits" value={form.rewardDesc}
                onChange={e => setForm(f => ({ ...f, rewardDesc: e.target.value }))} required />
            </div>

            <AnimatePresence>
              {success && (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                  className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-6 text-sm text-emerald-700 font-medium flex items-start gap-3">
                  <span className="text-lg leading-none">✅</span>
                  {success}
                </motion.div>
              )}
              {error && (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                  className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 text-sm text-red-700 font-medium flex items-start gap-3">
                  <span className="text-lg leading-none">❌</span>
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="bg-orange-50/80 border border-orange-100 rounded-xl p-4 mb-8 text-xs text-orange-800 leading-relaxed">
              <span className="font-bold uppercase tracking-wider block mb-1">Versioning Note</span>
              Creating a new scheme <strong>versions</strong> the rules. Existing customers progress on the old version until they complete it.
            </div>

            <Button type="submit" loading={saving} size="lg" className="w-full md:w-auto">
              Create Scheme
            </Button>
          </form>
        </Card>

        {/* Scheme history */}
        <h2 className="text-xl font-heading font-bold text-slate-900 mb-6 flex items-center gap-2">
          <span className="w-2 h-6 bg-slate-200 rounded-full" />
          Version History
        </h2>
        {loading ? (
          <div className="flex flex-col gap-4">
            {[1, 2, 3].map(i => <div key={i} className="h-20 bg-slate-100 animate-pulse rounded-2xl" />)}
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {schemes.map((s, i) => (
              <motion.div key={s.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                <Card hover className="flex items-center justify-between py-4 px-6">
                  <div className="flex items-center gap-5">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-sm transition-colors duration-300 ${s.is_active ? 'bg-orange-100 text-primary' : 'bg-slate-100 text-slate-400'}`}>
                      v{s.version_id}
                    </div>
                    <div>
                      <p className="font-heading font-bold text-slate-900">{s.reward_desc}</p>
                      <p className="text-sm text-slate-500 font-medium mt-0.5">
                        ₹{s.min_spend} min spend • {s.streak_goal} days • {new Date(s.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </p>
                    </div>
                  </div>
                  <div className={`badge ${s.is_active ? 'badge-primary' : 'bg-slate-100 text-slate-500'} font-black text-[10px]`}>
                    {s.is_active ? 'Active' : 'Archived'}
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </PageShell>
  );
}
