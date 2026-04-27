import { ReactNode } from 'react';

type BadgeVariant = 'pending' | 'approved' | 'redeemed' | 'expired' | 'active' | 'inactive' | 'orange' | 'green';

interface BadgeProps {
  variant: BadgeVariant;
  children: ReactNode;
  size?: 'sm' | 'md';
}

const VARIANTS: Record<BadgeVariant, { bg: string; color: string; border: string }> = {
  pending: { bg: '#FEF3C7', color: '#92400E', border: '#FDE68A' },
  approved: { bg: '#ECFDF5', color: '#065F46', border: '#A7F3D0' },
  redeemed: { bg: '#EFF6FF', color: '#1E40AF', border: '#BFDBFE' },
  expired: { bg: '#F3F4F6', color: '#6B7280', border: '#E5E7EB' },
  active: { bg: '#ECFDF5', color: '#059669', border: '#A7F3D0' },
  inactive: { bg: '#F3F4F6', color: '#6B7280', border: '#E5E7EB' },
  orange: { bg: '#FFF0E6', color: '#FF6B00', border: '#FFD6B8' },
  green: { bg: '#ECFDF5', color: '#059669', border: '#A7F3D0' },
};

export function Badge({ variant, children, size = 'sm' }: BadgeProps) {
  const v = VARIANTS[variant];
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      background: v.bg, color: v.color,
      border: `1px solid ${v.border}`,
      borderRadius: 99,
      fontSize: size === 'sm' ? 11 : 12,
      fontWeight: 600,
      padding: size === 'sm' ? '0.15rem 0.55rem' : '0.25rem 0.7rem',
      whiteSpace: 'nowrap',
      textTransform: 'capitalize',
    }}>
      {children}
    </span>
  );
}
