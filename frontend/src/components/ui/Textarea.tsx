import { forwardRef, useId, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, hint, id, ...props }, ref) => {
    const generatedId = useId();
    const textareaId = id ?? generatedId;

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label htmlFor={textareaId} className="block text-[13px] font-medium text-[#1D1D1F]">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          aria-invalid={Boolean(error)}
          className={cn(
            'min-h-[96px] w-full rounded-[12px] border bg-white px-3.5 py-2.5 text-[14px] text-[#1D1D1F] placeholder:text-[#86868B] transition-all duration-150 focus:outline-none focus:ring-[3px] disabled:cursor-not-allowed disabled:bg-[#F5F5F7] disabled:text-[#86868B]',
            error
              ? 'border-[#D70015] focus:border-[#D70015] focus:ring-[#D70015]/15'
              : 'border-[#D2D2D7] hover:border-[#B8B8BF] focus:border-[#0071E3] focus:ring-[#0071E3]/15',
            className
          )}
          {...props}
        />
        {error ? (
          <p className="text-xs font-medium text-[#D70015]" role="alert">
            {error}
          </p>
        ) : hint ? (
          <p className="text-xs text-[#6E6E73]">{hint}</p>
        ) : null}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';
