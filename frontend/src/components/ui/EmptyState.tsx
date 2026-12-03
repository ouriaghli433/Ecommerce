import type { ReactNode } from 'react';
import { PackageOpen } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-[24px] bg-[#F5F5F7] px-6 py-16 text-center',
        className
      )}
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#6E6E73] shadow-[0_2px_8px_rgba(0,0,0,0.06)]">
        {icon ?? <PackageOpen className="h-5 w-5" />}
      </div>
      <h3 className="text-[17px] font-semibold tracking-[-0.015em] text-[#1D1D1F]">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-sm text-[14px] leading-relaxed text-[#6E6E73]">{description}</p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
