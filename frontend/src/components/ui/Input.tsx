import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/utils/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftElement?: ReactNode;
  rightElement?: ReactNode;
  fieldSize?: 'sm' | 'md';
  surface?: 'default' | 'elevated';
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      label,
      error,
      hint,
      id,
      leftElement,
      rightElement,
      fieldSize = 'md',
      surface = 'default',
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const errorId = `${inputId}-error`;
    const hintId = `${inputId}-hint`;

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-[13px] font-medium text-[#1D1D1F]"
          >
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leftElement && (
            <span className="pointer-events-none absolute left-3.5 text-[#86868B]">
              {leftElement}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : hint ? hintId : undefined}
            className={cn(
              'w-full rounded-[12px] border bg-white px-3.5 text-[14px] text-[#1D1D1F] placeholder:text-[#86868B] transition-all duration-150 focus:outline-none focus:ring-[3px] disabled:cursor-not-allowed disabled:bg-[#F5F5F7] disabled:text-[#86868B]',
              fieldSize === 'sm' ? 'h-10' : 'h-11',
              error
                ? 'border-[#D70015] focus:border-[#D70015] focus:ring-[#D70015]/15'
                : surface === 'elevated'
                  ? 'border-transparent shadow-[0_1px_2px_rgba(0,0,0,0.05)] hover:border-black/10 focus:border-[#0071E3] focus:ring-[#0071E3]/15'
                  : 'border-[#D2D2D7] hover:border-[#B8B8BF] focus:border-[#0071E3] focus:ring-[#0071E3]/15',
              Boolean(leftElement) && 'pl-10',
              Boolean(rightElement) && 'pr-10',
              className
            )}
            {...props}
          />
          {rightElement && (
            <span className="absolute right-3.5 flex items-center text-[#86868B]">
              {rightElement}
            </span>
          )}
        </div>
        {error ? (
          <p id={errorId} className="text-xs font-medium text-[#D70015]" role="alert">
            {error}
          </p>
        ) : hint ? (
          <p id={hintId} className="text-xs text-[#6E6E73]">
            {hint}
          </p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = 'Input';
