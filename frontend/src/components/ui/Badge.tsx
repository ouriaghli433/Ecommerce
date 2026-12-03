import type { HTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

export type BadgeVariant = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  dot?: boolean;
}

const badgeClasses: Record<BadgeVariant, string> = {
  neutral: 'bg-[#F5F5F7] text-[#6E6E73]',
  primary: 'bg-[#1D1D1F] text-white',
  success: 'bg-[#EBF9F0] text-[#1D8348]',
  warning: 'bg-[#FFF6E6] text-[#B25000]',
  danger: 'bg-[#FFF0F0] text-[#D70015]',
  info: 'bg-[#EFF6FF] text-[#0066CC]',
};

const dotClasses: Record<BadgeVariant, string> = {
  neutral: 'bg-[#86868B]',
  primary: 'bg-white',
  success: 'bg-[#28A745]',
  warning: 'bg-[#FF9500]',
  danger: 'bg-[#FF3B30]',
  info: 'bg-[#0071E3]',
};

export function Badge({
  className,
  variant = 'neutral',
  dot = false,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[12px] font-medium tracking-[-0.005em]',
        badgeClasses[variant],
        className
      )}
      {...props}
    >
      {dot && (
        <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', dotClasses[variant])} aria-hidden="true" />
      )}
      {children}
    </span>
  );
}
