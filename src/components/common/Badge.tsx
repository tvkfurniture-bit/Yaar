import React from 'react';
import { BookingState, EscrowStatus, VerificationTier } from '../../types';

export type BadgeVariant =
  | 'brand'
  | 'neutral'
  | 'success'
  | 'warning'
  | 'error'
  | 'info';

interface BadgeProps {
  variant?: BadgeVariant;
  dot?: boolean;
  icon?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

const VARIANT_STYLES: Record<BadgeVariant, string> = {
  brand: 'bg-[#EBF3EF] text-[#244E3B] border-[#38765A]/20',
  neutral: 'bg-[#F0EDE5] text-[#5A5C56] border-[#E2DED4]',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  warning: 'bg-amber-50 text-amber-800 border-amber-200',
  error: 'bg-red-50 text-red-700 border-red-200',
  info: 'bg-blue-50 text-blue-700 border-blue-200',
};

const DOT_COLORS: Record<BadgeVariant, string> = {
  brand: 'bg-[#38765A]',
  neutral: 'bg-[#5A5C56]',
  success: 'bg-[#10B981]',
  warning: 'bg-[#F59E0B]',
  error: 'bg-[#EF4444]',
  info: 'bg-[#2563EB]',
};

export const Badge: React.FC<BadgeProps> = ({
  variant = 'neutral',
  dot = false,
  icon,
  className = '',
  children,
}) => {
  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap',
        VARIANT_STYLES[variant],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {dot && (
        <span
          className={`h-1.5 w-1.5 rounded-full shrink-0 ${DOT_COLORS[variant]}`}
        />
      )}
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
    </span>
  );
};

export function getBookingStateBadgeVariant(state: BookingState): BadgeVariant {
  switch (state) {
    case 'COMPLETED_PAID':
    case 'RESOLVED':
      return 'success';
    case 'ESCROW_FUNDED':
    case 'IN_PROGRESS':
      return 'info';
    case 'SUBMITTED_FOR_APPROVAL':
    case 'ACCEPTED':
      return 'warning';
    case 'DISPUTED':
      return 'error';
    default:
      return 'neutral';
  }
}

export function formatBookingStateLabel(state: BookingState): string {
  return state.replace(/_/g, ' ');
}

export function getEscrowBadgeVariant(status: EscrowStatus): BadgeVariant {
  if (status === 'RELEASED') return 'success';
  if (status === 'REFUNDED') return 'warning';
  return 'info';
}

export function getVerificationBadgeMeta(tier: VerificationTier): {
  label: string;
  variant: BadgeVariant;
} {
  if (tier === 'CREDENTIALS_CHECKED') {
    return { label: 'Credentials Checked', variant: 'info' };
  }
  if (tier === 'BASIC_IDENTITY') {
    return { label: 'Basic Identity Verified', variant: 'brand' };
  }
  return { label: 'Pending Verification', variant: 'neutral' };
}
