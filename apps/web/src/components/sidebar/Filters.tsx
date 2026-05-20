import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import { useMemo } from 'react';
import { STATIONS } from '../../data/stations';
import { useLibraryStore } from '../../stores/libraryStore';
import { useUIStore } from '../../stores/uiStore';
import { cn } from '../../utils/cn';

interface FilterOption {
  id: string;
  label: string;
  icon?: typeof Star;
}

const OPTIONS: FilterOption[] = [
  { id: 'all', label: 'All' },
  { id: 'somafm', label: 'SomaFM' },
  { id: 'rp', label: 'Paradise' },
  { id: 'lainon', label: 'Lainon' },
  { id: 'other', label: 'Other' },
  { id: 'fav', label: 'Fav', icon: Star },
];

export function Filters() {
  const value = useUIStore((s) => s.activeSourceFilter);
  const setValue = useUIStore((s) => s.setActiveSourceFilter);
  const favorites = useLibraryStore((s) => s.favorites);

  const counts = useMemo(() => {
    const out: Record<string, number> = {
      all: STATIONS.length,
      somafm: STATIONS.filter((s) => s.source === 'somafm').length,
      rp: STATIONS.filter((s) => s.source === 'rp').length,
      lainon: STATIONS.filter((s) => s.source === 'lainon').length,
      other: STATIONS.filter((s) => s.source === 'other').length,
      fav: favorites.length,
    };
    return out;
  }, [favorites.length]);

  return (
    <div
      className="flex gap-1 px-3 pb-2 overflow-x-auto scrollbar-thin"
      role="tablist"
      aria-label="Filter by source"
    >
      {OPTIONS.map((option) => {
        const active = option.id === value;
        const Icon = option.icon;
        const count = counts[option.id] ?? 0;
        return (
          <button
            key={option.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => setValue(option.id)}
            className={cn(
              'relative shrink-0 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1.5',
              active
                ? 'text-white'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
            )}
          >
            {active && (
              <motion.span
                layoutId="source-filter-pill"
                className="absolute inset-0 rounded-full"
                style={{
                  background: 'var(--gradient-primary)',
                  boxShadow:
                    '0 0 0 1px rgba(168,85,247,0.4), 0 6px 18px -4px rgba(168,85,247,0.55), inset 0 1px 0 rgba(255,255,255,0.15)',
                }}
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                aria-hidden="true"
              />
            )}
            {!active && (
              <span
                className="absolute inset-0 rounded-full border border-[var(--border-strong)] hover:border-[var(--border-hover)] transition-colors"
                aria-hidden="true"
              />
            )}
            {Icon && (
              <Icon size={11} fill={active ? 'currentColor' : 'none'} className="relative z-10" />
            )}
            <span className="relative z-10">{option.label}</span>
            {count > 0 && (
              <span
                className={cn(
                  'relative z-10 font-mono text-[9px] tabular-nums',
                  active ? 'opacity-80' : 'opacity-50',
                )}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
