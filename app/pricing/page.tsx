'use client';
import { DevNavbar } from '@/components/landing/DevNavbar';
import { Pricing } from '@/components/landing/Pricing';
import { FAQ } from '@/components/landing/FAQ';
import { CTASection } from '@/components/landing/CTAFooter';
import { DevFooter } from '@/components/landing/DevFooter';

export default function PricingPage() {
  return (
    <div className="dev-page">
      <DevNavbar />
      <div style={{ height: 80 }} />
      <Pricing />
      <FAQ />
      <CTASection />
      <DevFooter />
    </div>
  );
}
