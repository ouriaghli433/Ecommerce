import type { HTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  surface?: 'default' | 'tinted';
}

export function Card({ className, surface = 'default', ...props }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-[20px] transition-colors',
        surface === 'tinted'
          ? 'bg-[#F5F5F7]'
          : 'border border-black/[0.07] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)]',
        className
      )}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('px-6 pt-6 pb-3', className)} {...props} />;
}

export function CardTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn('text-[17px] font-semibold tracking-[-0.02em] text-[#1D1D1F]', className)}
      {...props}
    />
  );
}

export function CardDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn('mt-1 text-[13px] leading-relaxed text-[#6E6E73]', className)} {...props} />;
}

export function CardContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('px-6 py-4', className)} {...props} />;
}

export function CardFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('border-t border-black/[0.06] px-6 py-4', className)}
      {...props}
    />
  );
}
