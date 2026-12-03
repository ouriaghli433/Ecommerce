import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/utils/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  pill?: boolean;
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[#1D1D1F] text-white hover:bg-[#333336] active:bg-black focus-visible:ring-[#1D1D1F]',
  secondary:
    'bg-[#0071E3] text-white hover:bg-[#0077ED] active:bg-[#0066CC] focus-visible:ring-[#0071E3]',
  outline:
    'border border-[#D2D2D7] bg-white text-[#1D1D1F] hover:bg-[#F5F5F7] hover:border-[#C5C5CA] active:bg-[#EBEBF0] focus-visible:ring-[#0071E3]',
  ghost:
    'bg-transparent text-[#1D1D1F] hover:bg-[#F5F5F7] active:bg-[#EBEBF0] focus-visible:ring-[#0071E3]',
  danger:
    'bg-[#D70015] text-white hover:bg-[#BE0013] active:bg-[#A60010] focus-visible:ring-[#D70015]',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-9 px-4 text-[13px] gap-1.5 rounded-[10px]',
  md: 'h-10 px-4.5 text-[14px] gap-2 rounded-[12px]',
  lg: 'h-12 px-6 text-[15px] gap-2 rounded-[14px]',
};

export function buttonStyles({
  variant = 'primary',
  size = 'md',
  pill = false,
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  pill?: boolean;
  className?: string;
} = {}) {
  return cn(
    'inline-flex shrink-0 items-center justify-center whitespace-nowrap font-medium leading-none tracking-[-0.01em] transition-all duration-150 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0',
    variantClasses[variant],
    sizeClasses[size],
    pill && 'rounded-full',
    className
  );
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      pill = false,
      isLoading = false,
      disabled,
      leftIcon,
      rightIcon,
      children,
      type = 'button',
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || isLoading;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        className={buttonStyles({ variant, size, pill, className })}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          leftIcon
        )}
        <span>{children}</span>
        {!isLoading && rightIcon}
      </button>
    );
  }
);

Button.displayName = 'Button';
