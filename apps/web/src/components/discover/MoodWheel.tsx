import { motion } from 'framer-motion';
import { Shuffle } from 'lucide-react';
import { MOODS } from '../../data/moods';
import { STATIONS } from '../../data/stations';
import { usePlayerStore } from '../../stores/playerStore';
import { useUIStore } from '../../stores/uiStore';
import { cn } from '../../utils/cn';

const WHEEL_SIZE = 320;
const INNER_BUTTON_SIZE = 100;
const PETAL_SIZE = 84;

export function MoodWheel() {
  const filter = useUIStore((s) => s.discoverFilter);
  const setFilter = useUIStore((s) => s.setDiscoverFilter);
  const setStation = usePlayerStore((s) => s.setStation);

  const radius = (WHEEL_SIZE - PETAL_SIZE) / 2 - 6;
  const moods = MOODS;
  const count = moods.length;

  const handleAll = (): void => {
    setFilter({ type: 'none' });
    const pick = STATIONS[Math.floor(Math.random() * STATIONS.length)];
    if (pick) setStation(pick);
  };

  return (
    <section aria-label="Mood wheel" className="mb-10 flex flex-col items-center">
      <h3 className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--text-tertiary)] mb-4">
        Mood Wheel
      </h3>
      <div className="relative" style={{ width: WHEEL_SIZE, height: WHEEL_SIZE }}>
        {/* Soft conic gradient backdrop ringing the wheel. */}
        <span
          className="absolute inset-0 rounded-full blur-2xl opacity-50 pointer-events-none animate-ambient-drift"
          style={{
            background: `conic-gradient(from 0deg, ${moods.map((m) => m.color).join(', ')}, ${moods[0]?.color})`,
          }}
          aria-hidden="true"
        />
        {/* Subtle ring decoration */}
        <span
          className="absolute inset-0 rounded-full"
          style={{
            border: '1px dashed rgba(255,255,255,0.06)',
          }}
          aria-hidden="true"
        />
        <span
          className="absolute rounded-full pointer-events-none animate-spin-slow"
          style={{
            inset: PETAL_SIZE / 2,
            border: '1px dashed rgba(255,255,255,0.06)',
            animationDuration: '60s',
          }}
          aria-hidden="true"
        />

        {moods.map((mood, i) => {
          const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius;
          const active = filter.type === 'mood' && filter.id === mood.id;
          return (
            <motion.button
              key={mood.id}
              type="button"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.05 + i * 0.05, type: 'spring', stiffness: 220, damping: 18 }}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => setFilter(active ? { type: 'none' } : { type: 'mood', id: mood.id })}
              aria-pressed={active}
              aria-label={`Filter by ${mood.label}`}
              className={cn(
                'absolute flex flex-col items-center justify-center rounded-full border text-center',
                active
                  ? 'border-transparent shadow-lg'
                  : 'border-[var(--border-strong)] hover:border-[var(--border-hover)]',
              )}
              style={{
                width: PETAL_SIZE,
                height: PETAL_SIZE,
                left: WHEEL_SIZE / 2 + x - PETAL_SIZE / 2,
                top: WHEEL_SIZE / 2 + y - PETAL_SIZE / 2,
                background: active
                  ? `linear-gradient(135deg, ${mood.color}, ${mood.color}66)`
                  : `radial-gradient(circle at 30% 30%, ${mood.color}33, ${mood.color}0a 65%, transparent 80%)`,
                color: active ? '#fff' : 'var(--text-primary)',
                boxShadow: active
                  ? `0 18px 40px -10px ${mood.color}, 0 0 0 2px ${mood.color}77, inset 0 0 20px ${mood.color}66`
                  : `0 0 0 1px ${mood.color}22`,
                backdropFilter: 'blur(8px)',
                WebkitBackdropFilter: 'blur(8px)',
              }}
            >
              <span className="text-2xl" aria-hidden="true">
                {mood.icon}
              </span>
              <span className="text-[10px] font-display font-semibold tracking-wide mt-0.5">
                {mood.label}
              </span>
              {active && (
                <span
                  className="absolute inset-0 rounded-full pointer-events-none"
                  style={{
                    boxShadow: `0 0 0 6px ${mood.color}22`,
                  }}
                  aria-hidden="true"
                />
              )}
            </motion.button>
          );
        })}

        {/* Center "All" button */}
        <motion.button
          type="button"
          onClick={handleAll}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.94 }}
          aria-label="Random station — all moods"
          className="absolute flex flex-col items-center justify-center rounded-full text-white animate-float-y"
          style={{
            width: INNER_BUTTON_SIZE,
            height: INNER_BUTTON_SIZE,
            left: WHEEL_SIZE / 2 - INNER_BUTTON_SIZE / 2,
            top: WHEEL_SIZE / 2 - INNER_BUTTON_SIZE / 2,
            background: 'var(--gradient-primary)',
            boxShadow: 'var(--shadow-glow), 0 0 0 6px rgba(168, 85, 247, 0.12)',
          }}
        >
          <Shuffle size={22} aria-hidden="true" />
          <span className="text-[10px] font-display font-semibold mt-1 uppercase tracking-[0.15em]">
            Surprise
          </span>
        </motion.button>
      </div>
    </section>
  );
}
