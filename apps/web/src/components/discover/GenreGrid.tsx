import { motion } from 'framer-motion';
import { GENRES } from '../../data/genres';
import { STATIONS } from '../../data/stations';
import { useUIStore } from '../../stores/uiStore';
import { cn } from '../../utils/cn';

export function GenreGrid() {
  const filter = useUIStore((s) => s.discoverFilter);
  const setFilter = useUIStore((s) => s.setDiscoverFilter);

  return (
    <section aria-label="Browse by genre">
      <h3 className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--text-tertiary)] mb-3">
        Genres
      </h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {GENRES.map((g, i) => {
          const count = STATIONS.filter(g.match).length;
          const active = filter.type === 'genre' && filter.id === g.id;
          return (
            <motion.button
              key={g.id}
              type="button"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, delay: i * 0.04 }}
              whileHover={{ scale: 1.04, y: -3 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setFilter(active ? { type: 'none' } : { type: 'genre', id: g.id })}
              aria-pressed={active}
              aria-label={`Filter by ${g.label} — ${count} stations`}
              className={cn(
                'relative overflow-hidden rounded-[20px] border p-5 text-left transition-all min-h-[170px] flex flex-col justify-end',
                active
                  ? 'border-[var(--border-hover)]'
                  : 'border-[var(--border-strong)] hover:border-[var(--border-hover)]',
              )}
              style={{
                background: active
                  ? `linear-gradient(135deg, ${g.color}55, ${g.color}18 70%, transparent)`
                  : `linear-gradient(135deg, ${g.color}33, ${g.color}10 70%, transparent)`,
                boxShadow: active ? `0 10px 36px -10px ${g.color}` : `0 4px 16px -8px ${g.color}aa`,
              }}
            >
              <div
                className="absolute -top-10 -right-10 w-40 h-40 rounded-full blur-2xl opacity-60"
                style={{ background: g.color }}
                aria-hidden="true"
              />
              <div className="relative">
                <span
                  className="text-3xl mb-3 block drop-shadow-[0_2px_8px_rgba(0,0,0,0.4)]"
                  aria-hidden="true"
                >
                  {g.icon}
                </span>
                <p
                  className="font-display text-base font-bold text-[var(--text-primary)] mb-1"
                  style={{ letterSpacing: '-0.01em' }}
                >
                  {g.label}
                </p>
                <p className="text-[11px] text-[var(--text-secondary)] mb-2 leading-snug">
                  {g.description}
                </p>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-tertiary)]">
                  {count} station{count === 1 ? '' : 's'}
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
