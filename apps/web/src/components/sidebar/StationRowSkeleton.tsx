interface StationRowSkeletonProps {
  count?: number;
}

export function StationRowSkeleton({ count = 8 }: StationRowSkeletonProps) {
  return (
    <div className="px-0 py-1" aria-hidden="true" data-testid="station-row-skeleton">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-3 mx-2 my-0.5 px-3 py-2.5 rounded-[var(--radius)] border border-transparent"
          style={{ opacity: 1 - i * 0.06 }}
        >
          <div className="w-[52px] h-[52px] rounded-[12px] animate-shimmer shrink-0" />
          <div className="flex-1 space-y-1.5 min-w-0">
            <div
              className="h-2.5 rounded animate-shimmer"
              style={{ width: `${55 + ((i * 11) % 30)}%` }}
            />
            <div
              className="h-2 rounded animate-shimmer"
              style={{ width: `${35 + ((i * 7) % 25)}%` }}
            />
          </div>
          <div className="w-6 h-6 rounded-full animate-shimmer shrink-0 opacity-50" />
        </div>
      ))}
    </div>
  );
}
