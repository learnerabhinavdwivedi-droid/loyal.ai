import type { Metadata, Viewport } from 'next';
import { ClerkProvider } from '@clerk/nextjs';
import { Providers } from '@/components/providers/Providers';
import './globals.css';
import './dev-styles.css';
import './dev-styles-2.css';

// Validate config on startup
if (typeof window === 'undefined') {
  import('@/lib/config').then(({ validateConfig }) => validateConfig());
}

export const viewport: Viewport = {
  themeColor: '#FF6B00',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export const metadata: Metadata = {
  title: {
    default: 'Loyal.ai | Scam-Proof Loyalty Streaks for India',
    template: '%s | Loyal.ai'
  },
  description: 'The only loyalty platform with 3-way security: GPS Geofencing, Device Fingerprinting & Cryptographic QR. Built for Indian businesses on Cloudflare Edge.',
  keywords: ['loyalty platform', 'loyalty streaks', 'rewards', 'scam-proof', 'GPS geofencing', 'device fingerprinting', 'Indian businesses', 'SaaS', 'Cloudflare'],
  openGraph: {
    title: 'Loyal.ai — Scam-Proof Loyalty Streaks',
    description: 'Stop loyalty fraud. Start real streaks. The world\'s first 3-way verified loyalty platform.',
    type: 'website',
    siteName: 'Loyal.ai',
    locale: 'en_IN',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Loyal.ai — Scam-Proof Loyalty Streaks',
    description: 'GPS + Device Fingerprint + Crypto QR = Zero fraud loyalty for Indian businesses.',
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorPrimary: '#FF6B00',
          colorBackground: '#FFFFFF',
          colorInputBackground: '#F8FAFC',
          colorText: '#0F172A',
          colorTextSecondary: '#475569',
          borderRadius: '16px',
        },
        elements: {
          formButtonPrimary: 'btn-premium',
          card: 'premium-card shadow-xl',
          headerTitle: 'font-heading font-black tracking-tight text-2xl',
          headerSubtitle: 'font-medium text-slate-500',
          socialButtonsBlockButton: 'border-slate-200 hover:bg-slate-50 transition-colors',
          footerActionLink: 'text-primary hover:text-primary-hover font-bold',
        },
      }}
    >
      <html lang="en" className="scroll-smooth">
        <body className="antialiased selection:bg-orange-100 selection:text-orange-900">
          <Providers>{children}</Providers>
        </body>
      </html>
    </ClerkProvider>
  );
}
