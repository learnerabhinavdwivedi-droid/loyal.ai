'use client';
import { DevNavbar } from '@/components/landing/DevNavbar';
import { DevHero } from '@/components/landing/DevHero';
import { BentoFeatures } from '@/components/landing/BentoFeatures';
import { DevFooter } from '@/components/landing/DevFooter';

export default function HomePage() {
  return (
    <div className="dev-page">
      <DevNavbar />
      <DevHero />
      <BentoFeatures />
      <DevFooter />
    </div>
  );
}
