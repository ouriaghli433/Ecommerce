import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui';
import { parseApiError } from '@/services/http/errorParser';

interface ErrorStateProps {
  title?: string;
  error?: unknown;
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = 'Unable to load data',
  error,
  message,
  onRetry,
}: ErrorStateProps) {
  const resolvedMessage =
    message ?? (error ? parseApiError(error).message : 'An unexpected error occurred.');

  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-[24px] border border-[#D70015]/12 bg-[#FFF5F5] px-6 py-12 text-center"
    >
      <div className="mb-3.5 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#D70015] shadow-[0_2px_8px_rgba(215,0,21,0.08)]">
        <AlertCircle className="h-5 w-5" />
      </div>
      <h3 className="text-[17px] font-semibold tracking-[-0.015em] text-[#1D1D1F]">{title}</h3>
      <p className="mt-1.5 max-w-md text-[14px] leading-relaxed text-[#6E6E73]">
        {resolvedMessage}
      </p>
      {onRetry && (
        <Button
          variant="outline"
          size="sm"
          pill
          className="mt-5"
          onClick={onRetry}
          leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
        >
          Try again
        </Button>
      )}
    </div>
  );
}
