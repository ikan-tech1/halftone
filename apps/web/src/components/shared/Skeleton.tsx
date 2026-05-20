import { cn } from '../../utils/cn';

type SkeletonVariant = 'text' | 'title' | 'circle' | 'card' | 'row' | 'block';

interface SkeletonProps {
  variant?: SkeletonVariant;
  width?: string | number;
  height?: string | number;
  count?: number;
  className?: string;
  rounded?: 'sm' | 'md' | 'lg' | 'full';
}

const RADIUS: Record<NonNullable<SkeletonProps['rounded']>, string> = {
  sm: '6px',
  md: 'var(--radius)',
  lg: 'var(--radius-lg)',
  full: '9999px',
};

function SingleSkeleton({
  variant = 'text',
  width,
  height,
  className,
  rounded,
}: Omit<SkeletonProps, 'count'>) {
  const style: React.CSSProperties = {};
  const resolvedClass = 'animate-shimmer';
  let resolvedRadius = rounded ? RADIUS[rounded] : 'var(--radius)';

  switch (variant) {
    case 'text':
      style.width = width ?? '80%';
      style.height = height ?? '10px';
      resolvedRadius = rounded ? RADIUS[rounded] : '6px';
      break;
    case 'title':
      style.width = width ?? '60%';
      style.height = height ?? '18px';
      resolvedRadius = rounded ? RADIUS[rounded] : '8px';
      break;
    case 'circle':
      style.width = width ?? '48px';
      style.height = height ?? '48px';
      resolvedRadius = RADIUS.full;
      break;
    case 'card':
      style.width = width ?? '100%';
      style.height = height ?? '180px';
      resolvedRadius = rounded ? RADIUS[rounded] : 'var(--radius-lg)';
      break;
    case 'row':
      style.width = width ?? '100%';
      style.height = height ?? '64px';
      resolvedRadius = rounded ? RADIUS[rounded] : 'var(--radius)';
      break;
    case 'block':
      style.width = width ?? '100%';
      style.height = height ?? '32px';
      resolvedRadius = rounded ? RADIUS[rounded] : 'var(--radius)';
      break;
  }

  style.borderRadius = resolvedRadius;

  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading"
      className={cn(resolvedClass, className)}
      style={style}
    >
      <span className="sr-only">Loading…</span>
    </div>
  );
}

export function Skeleton({ count = 1, ...props }: SkeletonProps) {
  if (count <= 1) return <SingleSkeleton {...props} />;
  return (
    <div className="flex flex-col gap-2" role="status" aria-busy="true" aria-label="Loading">
      {Array.from({ length: count }).map((_, i) => (
        <SingleSkeleton key={i} {...props} />
      ))}
    </div>
  );
}

interface StationCardSkeletonGridProps {
  count?: number;
}

export function StationCardSkeletonGrid({ count = 6 }: StationCardSkeletonGridProps) {
  return (
    <div
      className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3"
      role="status"
      aria-busy="true"
      aria-label="Loading stations"
    >
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-[var(--radius-lg)] p-3 border border-[var(--border)] flex flex-col gap-2"
          style={{ background: 'var(--bg-surface)' }}
        >
          <Skeleton variant="card" height="120px" rounded="md" />
          <Skeleton variant="title" width="70%" />
          <Skeleton variant="text" width="50%" />
        </div>
      ))}
    </div>
  );
}

interface StationRowSkeletonListProps {
  count?: number;
}

export function StationRowSkeletonList({ count = 8 }: StationRowSkeletonListProps) {
  return (
    <div role="status" aria-busy="true" aria-label="Loading stations" className="px-0 py-1">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-3 mx-2 my-0.5 px-3 py-2.5 rounded-[var(--radius)]"
          style={{ opacity: 1 - i * 0.06 }}
        >
          <Skeleton variant="circle" width={48} height={48} />
          <div className="flex-1 space-y-1.5 min-w-0">
            <Skeleton variant="text" width={`${55 + ((i * 11) % 30)}%`} height="10px" />
            <Skeleton variant="text" width={`${35 + ((i * 7) % 25)}%`} height="8px" />
          </div>
          <Skeleton variant="circle" width={24} height={24} className="opacity-50" />
        </div>
      ))}
    </div>
  );
}
