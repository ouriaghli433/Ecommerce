import { cn } from '@/utils/cn';

export interface VeranLogoProps {
  variant?: 'lockup' | 'wordmark' | 'monogram';
  size?: 'sm' | 'md' | 'lg';
  inverted?: boolean;
  className?: string;
}

const lockupHeights: Record<NonNullable<VeranLogoProps['size']>, string> = {
  sm: 'h-[22px]',
  md: 'h-[26px]',
  lg: 'h-[32px]',
};

const wordmarkHeights: Record<NonNullable<VeranLogoProps['size']>, string> = {
  sm: 'h-[18px]',
  md: 'h-[22px]',
  lg: 'h-[28px]',
};

const monogramSizes: Record<NonNullable<VeranLogoProps['size']>, string> = {
  sm: 'h-6 w-6',
  md: 'h-7 w-7',
  lg: 'h-9 w-9',
};

function VeranMonogramSvg({
  inverted = false,
  className,
}: {
  inverted?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="veran"
      className={cn('shrink-0 select-none', className)}
    >
      <circle cx="16" cy="16" r="14.5" fill="currentColor" />
      <path
        d="M10.8 11.5L16 22.2L21.2 11.5"
        stroke={inverted ? '#1D1D1F' : '#FFFFFF'}
        strokeWidth="2.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function VeranWordmarkSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 92 26"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="veran"
      className={cn('w-auto select-none', className)}
    >
      <path
        d="M3.5 8.5L9 20.2L14.5 8.5"
        stroke="currentColor"
        strokeWidth="2.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.8 14.2H31.6A5.6 5.6 0 1 0 29.95 18.2"
        stroke="currentColor"
        strokeWidth="2.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M39 20.3V8.6M39 13.3A5.1 5.1 0 0 1 44.9 8.8"
        stroke="currentColor"
        strokeWidth="2.7"
        strokeLinecap="round"
      />
      <circle cx="55.5" cy="14.5" r="5.55" stroke="currentColor" strokeWidth="2.7" />
      <path
        d="M61.05 8.8V20.3"
        stroke="currentColor"
        strokeWidth="2.7"
        strokeLinecap="round"
      />
      <path
        d="M69.3 8.6V20.3M69.3 13.7A5.1 5.1 0 0 1 79.5 13.7V20.3"
        stroke="currentColor"
        strokeWidth="2.7"
        strokeLinecap="round"
      />
      <circle cx="86.7" cy="19.4" r="2.0" fill="#0071E3" />
    </svg>
  );
}

function VeranLockupSvg({
  inverted = false,
  className,
}: {
  inverted?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 132 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="veran"
      className={cn('w-auto select-none', className)}
    >
      {/* Rounded Circular V Badge */}
      <circle cx="16" cy="16" r="14.5" fill="currentColor" />
      <path
        d="M10.8 11.5L16 22.2L21.2 11.5"
        stroke={inverted ? '#1D1D1F' : '#FFFFFF'}
        strokeWidth="2.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Geometric Lowercase veran. */}
      <path
        d="M40.5 11.5L46 23.2L51.5 11.5"
        stroke="currentColor"
        strokeWidth="2.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M57.8 17.2H68.6A5.6 5.6 0 1 0 66.95 21.2"
        stroke="currentColor"
        strokeWidth="2.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M76 23.3V11.6M76 16.3A5.1 5.1 0 0 1 81.9 11.8"
        stroke="currentColor"
        strokeWidth="2.7"
        strokeLinecap="round"
      />
      <circle cx="92.5" cy="17.5" r="5.55" stroke="currentColor" strokeWidth="2.7" />
      <path
        d="M98.05 11.8V23.3"
        stroke="currentColor"
        strokeWidth="2.7"
        strokeLinecap="round"
      />
      <path
        d="M106.3 11.6V23.3M106.3 16.7A5.1 5.1 0 0 1 116.5 16.7V23.3"
        stroke="currentColor"
        strokeWidth="2.7"
        strokeLinecap="round"
      />
      <circle cx="123.7" cy="22.4" r="2.0" fill="#0071E3" />
    </svg>
  );
}

export function VeranLogo({
  variant = 'lockup',
  size = 'md',
  inverted = false,
  className,
}: VeranLogoProps) {
  if (variant === 'monogram') {
    return (
      <VeranMonogramSvg inverted={inverted} className={cn(monogramSizes[size], className)} />
    );
  }

  if (variant === 'wordmark') {
    return <VeranWordmarkSvg className={cn(wordmarkHeights[size], className)} />;
  }

  return <VeranLockupSvg inverted={inverted} className={cn(lockupHeights[size], className)} />;
}
