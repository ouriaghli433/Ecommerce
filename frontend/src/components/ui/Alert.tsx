import type { ReactNode } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { cn } from '@/utils/cn';

export type AlertVariant = 'info' | 'success' | 'warning' | 'error';

export interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
}

const variantStyles: Record<
  AlertVariant,
  { container: string; iconColor: string; icon: typeof Info }
> = {
  info: {
    container: 'border-[#0071E3]/15 bg-[#F5F9FF] text-[#1D1D1F]',
    iconColor: 'text-[#0071E3]',
    icon: Info,
  },
  success: {
    container: 'border-[#1D8348]/15 bg-[#F2FBF5] text-[#1D1D1F]',
    iconColor: 'text-[#1D8348]',
    icon: CheckCircle2,
  },
  warning: {
    container: 'border-[#FF9500]/20 bg-[#FFFBF2] text-[#1D1D1F]',
    iconColor: 'text-[#B25000]',
    icon: AlertTriangle,
  },
  error: {
    container: 'border-[#D70015]/15 bg-[#FFF5F5] text-[#1D1D1F]',
    iconColor: 'text-[#D70015]',
    icon: AlertCircle,
  },
};

export function Alert({ variant = 'info', title, children, action, className }: AlertProps) {
  const { container, iconColor, icon: Icon } = variantStyles[variant];

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex flex-col gap-3 rounded-[16px] border px-4 py-3.5 text-[13px] leading-relaxed sm:flex-row sm:items-center',
        container,
        className
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <Icon className={cn('mt-0.5 h-4 w-4 shrink-0', iconColor)} aria-hidden="true" />
        <div className="min-w-0 flex-1 space-y-0.5">
          {title && <p className="font-semibold text-[#1D1D1F]">{title}</p>}
          <div className="text-[#424245]">{children}</div>
        </div>
      </div>
      {action && <div className="shrink-0 pl-7 sm:pl-0">{action}</div>}
    </div>
  );
}
