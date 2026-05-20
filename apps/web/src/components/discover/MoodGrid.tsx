import type { Station } from '@halftone/state';
import { AnimatePresence, motion } from 'framer-motion';
import { Play, Shuffle } from 'lucide-react';
import { useRef, useState } from 'react';
import { MOODS } from '../../data/moods';
import type { MoodDefinition } from '../../data/moods';
import { STATIONS } from '../../data/stations';
import { usePlayerStore } from '../../stores/playerStore';
import { useUIStore } from '../../stores/uiStore';
import { cn } from '../../utils/cn';

const LONG_PRESS_MS = 450;

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function MoodGrid() {
  const filter = useUIStore((s) => s.discoverFilter);
  const setFilter = useUIStore((s) => s.setDiscoverFilter);
  const setStation = usePlayerStore((s) => s.setStation);
  const clearQueue = usePlayerStore((s) => s.clearQueue);
  const addToQueue = usePlayerStore((s) => s.addToQueue);
  const pushToast = useUIStore((s) => s.pushToast);
  const [contextMood, setContextMood] = useState<MoodDefinition | null>(null);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const pressTimer = useRef<number | null>(null);

  const playAll = (mood: MoodDefinition): void => {
    const stations = STATIONS.filter((s) => s.moods.includes(mood.id));
    if (stations.length === 0) return;
    const order = shuffle(stations);
    const [first, ...rest] = order;
    clearQueue();
    setStation(first);
    rest.forEach((s) => addToQueue(s));
    pushToast({
      message: `${mood.icon} Playing all ${mood.label} stations`,
      description: `${stations.length} stations queued · shuffled`,
      tone: 'success',
    });
  };

  const openContextMenu = (e: React.MouseEvent, mood: MoodDefinition): void => {
    e.preventDefault();
    setContextMood(mood);
    setPos({ x: e.clientX, y: e.clientY });
  };

  const handlePointerDown = (e: React.PointerEvent, mood: MoodDefinition): void => {
    if (e.pointerType !== 'touch') return;
    pressTimer.current = window.setTimeout(() => {
      const rect = (e.target as HTMLElement).getBoundingClientRect();
      setContextMood(mood);
      setPos({ x: rect.left + rect.width / 2, y: rect.top + rect.height });
    }, LONG_PRESS_MS);
  };

  const cancelPress = (): void => {
    if (pressTimer.current !== null) {
      window.clearTimeout(pressTimer.current);
      pressTimer.current = null;
    }
  };

  const closeContext = (): void => {
    setContextMood(null);
    setPos(null);
  };

  return (
    <section aria-label="Browse by mood" className="mb-8">
      <h3 className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--text-tertiary)] mb-3">
        Moods
      </h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {MOODS.map((mood, i) => {
          const matches: Station[] = STATIONS.filter((s) => s.moods.includes(mood.id));
          const count = matches.length;
          const active = filter.type === 'mood' && filter.id === mood.id;
          return (
            <motion.div
              key={mood.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.03 }}
              className="relative group"
            >
              <motion.button
                type="button"
                whileHover={{ scale: 1.04, y: -3 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setFilter(active ? { type: 'none' } : { type: 'mood', id: mood.id })}
                onContextMenu={(e) => openContextMenu(e, mood)}
                onPointerDown={(e) => handlePointerDown(e, mood)}
                onPointerUp={cancelPress}
                onPointerLeave={cancelPress}
                onPointerCancel={cancelPress}
                aria-pressed={active}
                aria-label={`Filter by ${mood.label} mood — ${count} stations`}
                className={cn(
                  'relative overflow-hidden rounded-[20px] border p-5 text-left transition-all w-full min-h-[160px] flex flex-col justify-end',
                  active
                    ? 'border-transparent'
                    : 'border-[var(--border-strong)] hover:border-[var(--border-hover)]',
                )}
                style={{
                  background: active
                    ? `linear-gradient(135deg, ${mood.color}, ${mood.color}55)`
                    : `linear-gradient(135deg, ${mood.color}33, ${mood.color}0a 70%, transparent)`,
                  color: active ? '#fff' : undefined,
                  boxShadow: active
                    ? `0 14px 44px -14px ${mood.color}`
                    : `0 4px 16px -8px ${mood.color}66`,
                }}
              >
                <span
                  className="text-[36px] mb-3 block drop-shadow-[0_2px_10px_rgba(0,0,0,0.4)] leading-none"
                  aria-hidden="true"
                >
                  {mood.icon}
                </span>
                <p
                  className="font-display text-base font-bold mb-1"
                  style={{ letterSpacing: '-0.01em' }}
                >
                  {mood.label}
                </p>
                <p className="text-[11px] opacity-80 mb-2 leading-snug">{mood.description}</p>
                <p className="font-mono text-[10px] uppercase tracking-wider opacity-75">
                  {count} station{count === 1 ? '' : 's'} · {mood.hotkey}
                </p>
              </motion.button>

              {/* "Play all" button reveals on hover; always visible on touch. */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  playAll(mood);
                }}
                aria-label={`Play all ${mood.label} stations`}
                className={cn(
                  'absolute top-2 right-2 z-10 flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-medium transition-all',
                  'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100',
                  'translate-y-1 group-hover:translate-y-0',
                )}
                style={{
                  background: `${mood.color}d0`,
                  color: '#fff',
                  boxShadow: `0 6px 18px -6px ${mood.color}`,
                }}
              >
                <Shuffle size={10} />
                Play all
              </button>
            </motion.div>
          );
        })}
      </div>

      <AnimatePresence>
        {contextMood && pos && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.14 }}
            className="fixed z-50 min-w-[200px] glass-surface rounded-[var(--radius)] border border-[var(--border-hover)] py-1 shadow-2xl"
            style={{ top: pos.y, left: pos.x }}
            onMouseLeave={closeContext}
            role="menu"
            aria-label={`${contextMood.label} actions`}
          >
            <button
              type="button"
              onClick={() => {
                playAll(contextMood);
                closeContext();
              }}
              role="menuitem"
              className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] text-left"
            >
              <Shuffle size={12} className="text-[var(--text-secondary)]" />
              <span className="flex-1">Play all {contextMood.label} stations</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setFilter({ type: 'mood', id: contextMood.id });
                closeContext();
              }}
              role="menuitem"
              className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] text-left"
            >
              <Play size={12} className="text-[var(--text-secondary)]" />
              <span className="flex-1">Filter by {contextMood.label}</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Click-away to close the context menu. */}
      {contextMood && (
        <div onClick={closeContext} className="fixed inset-0 z-40" aria-hidden="true" />
      )}
    </section>
  );
}
