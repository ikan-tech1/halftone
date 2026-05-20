import { motion } from 'framer-motion';
import { MOODS } from '../../data/moods';
import { useUIStore } from '../../stores/uiStore';
import { cn } from '../../utils/cn';

export function MoodFilters() {
  const value = useUIStore((s) => s.activeMoodFilter);
  const setValue = useUIStore((s) => s.setActiveMoodFilter);

  return (
    <div className="grid grid-cols-5 gap-1.5 px-3 pb-3" role="group" aria-label="Filter by mood">
      {MOODS.map((mood) => {
        const active = value === mood.id;
        return (
          <motion.button
            key={mood.id}
            type="button"
            onClick={() => setValue(active ? null : mood.id)}
            aria-pressed={active}
            aria-label={`${mood.label} mood — press ${mood.hotkey}`}
            title={`${mood.label} (${mood.hotkey})`}
            whileHover={{ scale: 1.04, y: -1 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 24 }}
            className={cn(
              'group relative flex flex-col items-center justify-center py-2 px-1 rounded-[var(--radius)] border text-[10px] font-medium uppercase tracking-wider transition-all overflow-hidden',
              active
                ? 'border-transparent text-white'
                : 'bg-[var(--bg-surface)] border-[var(--border-strong)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]',
            )}
            style={
              active
                ? {
                    background: `linear-gradient(135deg, ${mood.color}, var(--accent-purple))`,
                    boxShadow: `0 8px 24px -6px ${mood.color}99, 0 0 0 1px ${mood.color}66, inset 0 1px 0 rgba(255,255,255,0.18)`,
                  }
                : undefined
            }
          >
            {active && (
              <span
                className="pointer-events-none absolute inset-0 opacity-50"
                style={{
                  background: `radial-gradient(circle at 50% 0%, ${mood.color}88, transparent 60%)`,
                  mixBlendMode: 'screen',
                }}
                aria-hidden="true"
              />
            )}
            <span className="relative text-base leading-none mb-1" aria-hidden="true">
              {mood.icon}
            </span>
            <span className="relative">{mood.label}</span>
            {/* Subtle keyboard hint dot */}
            <span
              className={cn(
                'absolute top-1 right-1 font-mono text-[8px] tabular-nums opacity-0 transition-opacity',
                active ? 'opacity-70' : 'group-hover:opacity-60',
              )}
              aria-hidden="true"
            >
              {mood.hotkey}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}
