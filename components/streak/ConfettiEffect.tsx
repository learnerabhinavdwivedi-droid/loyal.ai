'use client';
import { useEffect, useRef } from 'react';

interface ConfettiEffectProps {
  trigger: boolean;
  onComplete?: () => void;
}

export function ConfettiEffect({ trigger, onComplete }: ConfettiEffectProps) {
  const hasFired = useRef(false);

  useEffect(() => {
    if (!trigger || hasFired.current) return;
    hasFired.current = true;

    const colors = ['#FF6B00', '#FF8C42', '#FFFFFF', '#FFD6B8', '#FFC299'];

    // Dynamic import to avoid SSR issues with canvas-confetti
    import('canvas-confetti').then(({ default: confetti }) => {
      confetti({ particleCount: 120, spread: 90, origin: { y: 0.6 }, colors, shapes: ['circle', 'square'] });
      setTimeout(() => {
        confetti({ particleCount: 60, angle: 120, spread: 70, origin: { x: 1, y: 0.6 }, colors });
        confetti({ particleCount: 60, angle: 60, spread: 70, origin: { x: 0, y: 0.6 }, colors });
      }, 250);
    });

    setTimeout(() => {
      hasFired.current = false;
      onComplete?.();
    }, 3000);
  }, [trigger, onComplete]);

  return null;
}
