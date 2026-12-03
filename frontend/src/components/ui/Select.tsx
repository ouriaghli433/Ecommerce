import { forwardRef, useId, type SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  label?: string;
  error?: string;
  hint?: string;
  options?: SelectOption[];
  placeholder?: string;
  fieldSize?: 'sm' | 'md';
  surface?: 'default' | 'elevated';
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      className,
      label,
      error,
      hint,
      id,
      options,
      placeholder,
      fieldSize = 'md',
      surface = 'default',
      children,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const selectId = id ?? generatedId;

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label htmlFor={selectId} className="block text-[13px] font-medium text-[#1D1D1F]">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          <select
            ref={ref}
            id={selectId}
            aria-invalid={Boolean(error)}
            className={cn(
              'apple-select w-full rounded-[12px] border bg-white pr-9 pl-3.5 text-[14px] text-[#1D1D1F] transition-all duration-150 focus:outline-none focus:ring-[3px] disabled:cursor-not-allowed disabled:bg-[#F5F5F7] disabled:text-[#86868B]',
              fieldSize === 'sm' ? 'h-10 py-2' : 'h-11 py-2.5',
              error
                ? 'border-[#D70015] focus:border-[#D70015] focus:ring-[#D70015]/15'
                : surface === 'elevated'
                  ? 'border-transparent shadow-[0_1px_2px_rgba(0,0,0,0.05)] hover:border-black/10 focus:border-[#0071E3] focus:ring-[#0071E3]/15'
                  : 'border-[#D2D2D7] hover:border-[#B8B8BF] focus:border-[#0071E3] focus:ring-[#0071E3]/15',
              className
            )}
            {...props}
          >
            {placeholder && (
              <option value="" disabled={props.required}>
                {placeholder}
              </option>
            )}
            {options
              ? options.map((opt) => (
                  <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                    {opt.label}
                  </option>
                ))
              : children}
          </select>
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute right-3 h-4 w-4 text-[#86868B]"
          />
        </div>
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

Select.displayName = 'Select';
