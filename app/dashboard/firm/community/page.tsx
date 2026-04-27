'use client';
import { useState } from 'react';
import { PageShell } from '@/components/layout/Sidebar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { motion, AnimatePresence } from 'framer-motion';

export default function CommunityPage() {
  const [file, setFile] = useState<File | null>(null);
  const [caption, setCaption] = useState('');
  const [uploading, setUploading] = useState(false);
  const [offers, setOffers] = useState<{ url: string; caption: string; time: string }[]>([]);
  const [dragOver, setDragOver] = useState(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f?.type.startsWith('image/')) setFile(f);
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('caption', caption);
    try {
      const res = await fetch('/api/firm/offers', { method: 'POST', body: fd });
      const d = await res.json() as { url: string };
      if (d.url) {
        setOffers(prev => [{ url: d.url, caption, time: new Date().toLocaleString() }, ...prev]);
        setFile(null); setCaption('');
      }
    } finally {
      setUploading(false);
    }
  };

  return (
    <PageShell role="firm">
      <div style={{ maxWidth: 800 }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontWeight: 800, fontSize: 28 }}>Community Hub</h1>
          <p style={{ color: 'var(--color-text-subtle)', marginTop: 4 }}>Post offers and updates to your loyal customers.</p>
        </div>

        {/* Upload area */}
        <Card style={{ marginBottom: 24 }}>
          <h2 style={{ fontWeight: 700, fontSize: 16, marginBottom: 16 }}>Post a New Offer</h2>
          <div
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => { const el = document.getElementById('file-inp'); el?.click(); }}
            style={{
              border: `2px dashed ${dragOver ? '#FF6B00' : 'var(--color-border)'}`,
              borderRadius: 12, padding: 32, textAlign: 'center', cursor: 'pointer',
              background: dragOver ? '#FFF0E6' : 'var(--color-surface)',
              transition: 'all 0.2s ease', marginBottom: 14,
            }}
          >
            <input id="file-inp" type="file" accept="image/*" style={{ display: 'none' }}
              onChange={e => setFile(e.target.files?.[0] ?? null)} />
            {file ? (
              <div>
                <div style={{ fontSize: 40, marginBottom: 8 }}>🖼️</div>
                <p style={{ fontWeight: 600 }}>{file.name}</p>
                <p style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{(file.size / 1024).toFixed(1)} KB</p>
              </div>
            ) : (
              <div>
                <div style={{ fontSize: 40, marginBottom: 8 }}>📸</div>
                <p style={{ fontWeight: 600, color: 'var(--color-text-main)' }}>Drag & drop an image or click to browse</p>
                <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 4 }}>PNG, JPG, WebP up to 5MB</p>
              </div>
            )}
          </div>
          <input className="input-field" placeholder="Add a caption (e.g. 'Weekend special — 20% off!')" value={caption}
            onChange={e => setCaption(e.target.value)} style={{ marginBottom: 14 }} />
          <Button onClick={handleUpload} loading={uploading} disabled={!file}>Post Offer</Button>
        </Card>

        {/* Offer feed */}
        <h2 style={{ fontWeight: 700, fontSize: 16, marginBottom: 12 }}>Your Posts</h2>
        <AnimatePresence>
          {offers.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: 32 }}>
              No posts yet. Upload your first offer above!
            </div>
          ) : (
            offers.map((o, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 12 }}>
                <Card hover>
                  <img src={o.url} alt={o.caption} style={{ width: '100%', borderRadius: 10, marginBottom: 10, maxHeight: 200, objectFit: 'cover' }} />
                  <p style={{ fontWeight: 600, fontSize: 15 }}>{o.caption}</p>
                  <p style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 4 }}>{o.time}</p>
                </Card>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </PageShell>
  );
}
