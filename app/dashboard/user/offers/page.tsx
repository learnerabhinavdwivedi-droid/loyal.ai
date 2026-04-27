'use client';
import { useEffect, useState } from 'react';
import { PageShell } from '@/components/layout/Sidebar';
import { Card } from '@/components/ui/Card';
import { motion } from 'framer-motion';

interface OfferData {
  scheme_id: string;
  firm_id: string;
  firm_name: string;
  reward_desc: string;
  min_spend: number;
  streak_goal: number;
}

export default function DiscoverOffersPage() {
  const [offers, setOffers] = useState<OfferData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/user/offers').then(r => r.json()).then(d => {
      setOffers(d.offers ?? []);
      setLoading(false);
    });
  }, []);

  return (
    <PageShell role="user">
      <div style={{ maxWidth: 700 }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontWeight: 800, fontSize: 28 }}>Discover Offers 📍</h1>
          <p style={{ color: 'var(--color-text-subtle)', marginTop: 4 }}>
            Explore active loyalty rewards from businesses participating around you.
          </p>
        </div>

        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
            {[1, 2, 3].map(i => (
              <div key={i} style={{ height: 180, background: '#F3F4F6', borderRadius: 16, animation: 'pulse 1.5s ease infinite' }} />
            ))}
          </div>
        ) : offers.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 2rem', color: 'var(--color-text-muted)' }}>
            <div style={{ fontSize: 64, marginBottom: 16, opacity: 0.5 }}>🏬</div>
            <h2 style={{ fontWeight: 700, fontSize: 20, color: 'var(--color-text-main)', marginBottom: 8 }}>
              No offers right now.
            </h2>
            <p>Tell your favourite local businesses to join Loyal.ai to start earning rewards!</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
            {offers.map((offer, i) => (
              <motion.div key={offer.scheme_id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}>
                <Card hover style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                      <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--color-primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        🏪
                      </div>
                      <h3 style={{ fontWeight: 700, fontSize: 16, color: 'var(--color-text-main)' }}>{offer.firm_name}</h3>
                    </div>
                    
                    <div style={{ fontSize: 20, fontWeight: 800, color: '#FF6B00', marginBottom: 8 }}>
                      {offer.reward_desc}
                    </div>
                  </div>
                  
                  <div style={{ background: '#F9FAFB', padding: '12px', borderRadius: 8, marginTop: 16 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--color-text-subtle)', marginBottom: 4 }}>
                      <span>Minimum Spend</span>
                      <span style={{ fontWeight: 700, color: '#374151' }}>₹{offer.min_spend}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--color-text-subtle)' }}>
                      <span>Visits Required</span>
                      <span style={{ fontWeight: 700, color: '#374151' }}>{offer.streak_goal} scans</span>
                    </div>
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
