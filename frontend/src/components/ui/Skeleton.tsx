import { cn } from '@/utils/cn';

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn('animate-pulse rounded-[12px] bg-[#EBEBF0]', className)}
      aria-hidden="true"
    />
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col justify-between rounded-[24px] bg-[#F5F5F7] p-6">
      <div className="space-y-2">
        <Skeleton className="h-3 w-16 rounded-full" />
        <Skeleton className="h-5 w-3/4 rounded-md" />
      </div>
      <div className="my-6 flex h-48 items-center justify-center">
        <Skeleton className="h-36 w-36 rounded-2xl" />
      </div>
      <div className="flex items-center justify-between pt-2">
        <Skeleton className="h-5 w-24 rounded-md" />
        <Skeleton className="h-8 w-16 rounded-full" />
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5, columns = 5 }: { rows?: number; columns?: number }) {
  return (
    <div className="overflow-hidden rounded-[20px] border border-black/[0.07] bg-white">
      <div className="border-b border-black/[0.06] bg-[#FBFBFD] px-5 py-3.5">
        <Skeleton className="h-3.5 w-40 rounded-full" />
      </div>
      <div className="divide-y divide-black/[0.05] px-5 py-2">
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div
            key={rowIndex}
            className="grid gap-4 py-4"
            style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: columns }).map((__, colIndex) => (
              <Skeleton key={colIndex} className="h-4 w-full rounded-md" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
