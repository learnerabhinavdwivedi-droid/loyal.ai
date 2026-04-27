'use client';
import { motion } from 'framer-motion';
import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: React.ReactNode;
}

export function Button({
  children, variant = 'primary', size = 'md', loading, icon, className = '', ...props
}: ButtonProps) {
  const sizeClasses = {
    sm: 'py-1.5 px-4 text-sm',
    md: 'py-2.5 px-6 text-[15px]',
    lg: 'py-3.5 px-8 text-[17px]',
  };

  let variantClass = 'btn-premium';
  if (variant === 'secondary') variantClass = 'btn-secondary';
  if (variant === 'ghost') variantClass = 'bg-transparent border-none text-slate-600 hover:bg-slate-100';
  if (variant === 'danger') variantClass = 'bg-red-500 text-white hover:bg-red-600 shadow-md';

  return (
    <motion.button
      whileHover={{ y: -1 }}
      whileTap={{ y: 0, scale: 0.98 }}
      className={`${variantClass} ${sizeClasses[size]} ${className} inline-flex items-center justify-center gap-2 font-heading font-bold rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed`}
      disabled={loading || props.disabled}
      {...(props as any)}
    >
      {loading ? (
        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.25" />
          <path d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" fill="currentColor" />
        </svg>
      ) : icon}
      {children}
    </motion.button>
  );
}
