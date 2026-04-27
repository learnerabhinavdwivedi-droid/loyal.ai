'use client';
import { motion, HTMLMotionProps } from 'framer-motion';
import React from 'react';

interface CardProps extends HTMLMotionProps<'div'> {
  variant?: 'default' | 'surface' | 'orange' | 'glass';
  hover?: boolean;
}

export function Card({ children, variant = 'default', hover = false, className = '', style, ...props }: CardProps) {
  let baseClass = 'premium-card';
  if (variant === 'glass') baseClass = 'glass-morphism';
  if (variant === 'orange') baseClass = 'bg-gradient-to-br from-[#FF6B00] to-[#FF3D00] text-white shadow-orange-glow border-none';

  return (
    <motion.div
      whileHover={hover ? { y: -4, boxShadow: 'var(--shadow-xl)' } : undefined}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className={`${baseClass} p-6 ${className}`}
      style={style}
      {...props}
    >
      {children}
    </motion.div>
  );
}
