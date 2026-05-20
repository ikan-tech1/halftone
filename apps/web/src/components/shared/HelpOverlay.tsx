import { usePrefersReducedMotion } from '@halftone/util';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useUIStore } from '../../stores/uiStore';
import { Tooltip } from './Tooltip';

interface Shortcut {
  keys: string[];
  label: string;
}

const SHORTCUT_GROUPS: Array<{ title: string; shortcuts: Shortcut[] }> = [
  {
    title: 'Playback',
    shortcuts: [
      { keys: ['Space'], label: 'Play / Pause' },
      { keys: ['←'], label: 'Previous station' },
      { keys: ['→'], label: 'Next station' },
      { keys: ['R'], label: 'Random station' },
    ],
  },
  {
    title: 'Volume',
    shortcuts: [
      { keys: ['↑'], label: 'Volume up' },
      { keys: ['↓'], label: 'Volume down' },
      { keys: ['M'], label: 'Mute toggle' },
    ],
  },
  {
    title: 'Library',
    shortcuts: [
      { keys: ['F'], label: 'Toggle favorite' },
      { keys: ['S'], label: 'Save current song' },
      { keys: ['Q'], label: 'Toggle queue' },
      { keys: ['H'], label: 'Show history' },
    ],
  },
  {
    title: 'Navigation',
    shortcuts: [
      { keys: ['D'], label: 'Toggle discover' },
      { keys: ['L'], label: 'Toggle library' },
      { keys: ['0'], label: 'Toggle mini player' },
      { keys: ['⇧', 'M'], label: 'Mini player mode' },
      { keys: ['⌘', 'K'], label: 'Command palette' },
    ],
  },
  {
    title: 'View',
    shortcuts: [
      { keys: ['T'], label: 'Cycle visualizer' },
      { keys: [','], label: 'Open settings' },
      { keys: ['?'], label: 'Show this help' },
      { keys: ['Esc'], label: 'Close panel / Clear search' },
    ],
  },
  {
    title: 'Moods',
    shortcuts: [
      { keys: ['1'], label: '😌 Chill' },
      { keys: ['2'], label: '🎯 Focus' },
      { keys: ['3'], label: '🌙 Sleep' },
      { keys: ['4'], label: '🌀 Trippy' },
      { keys: ['5'], label: '⚡ Energy' },
    ],
  },
];

export function HelpOverlay() {
  const show = useUIStore((s) => s.showHelp);
  const setShowHelp = useUIStore((s) => s.setShowHelp);
  const [query, setQuery] = useState<string>('');
  const prefersReduced = usePrefersReducedMotion();

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SHORTCUT_GROUPS;
    return SHORTCUT_GROUPS.map((group) => ({
      ...group,
      shortcuts: group.shortcuts.filter(
        (s) =>
          s.label.toLowerCase().includes(q) ||
          group.title.toLowerCase().includes(q) ||
          s.keys.some((k) => k.toLowerCase().includes(q)),
      ),
    })).filter((g) => g.shortcuts.length > 0);
  }, [query]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={prefersReduced ? false : { opacity: 0 }}
          animate={prefersReduced ? { opacity: 1 } : { opacity: 1 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0 }}
          transition={prefersReduced ? { duration: 0 } : { duration: 0.2 }}
          onClick={() => setShowHelp(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/70 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Keyboard shortcuts"
        >
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, scale: 0.96, y: 16 }}
            animate={
              prefersReduced ? { opacity: 1, scale: 1, y: 0 } : { opacity: 1, scale: 1, y: 0 }
            }
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 16 }}
            transition={
              prefersReduced ? { duration: 0 } : { duration: 0.25, ease: [0.4, 0, 0.2, 1] }
            }
            onClick={(e) => e.stopPropagation()}
            className="glass-surface relative w-full max-w-2xl max-h-[80vh] overflow-y-auto rounded-[var(--radius-xl)] p-8"
            style={{ background: 'rgba(14, 14, 22, 0.85)' }}
          >
            <Tooltip content="Close (Esc)" position="left">
              <button
                type="button"
                onClick={() => setShowHelp(false)}
                aria-label="Close help"
                className="absolute top-4 right-4 p-2 rounded-full text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </Tooltip>

            <div className="mb-5">
              <h2 className="font-display text-2xl font-semibold gradient-text mb-1">
                Keyboard Shortcuts
              </h2>
              <p className="text-[var(--text-secondary)] text-sm">Move faster. Listen deeper.</p>
            </div>

            <div
              className="flex items-center gap-2 mb-5 px-3 py-2 rounded-[var(--radius)] border border-[var(--border-strong)]"
              style={{ background: 'var(--bg-surface)' }}
            >
              <Search size={14} className="text-[var(--text-tertiary)]" aria-hidden="true" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter shortcuts…"
                aria-label="Filter shortcuts"
                className="flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] outline-none"
              />
              {query && (
                <Tooltip content="Clear filter">
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear filter"
                    className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
                  >
                    <X size={12} aria-hidden="true" />
                  </button>
                </Tooltip>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
              {filteredGroups.length === 0 ? (
                <p className="text-sm text-[var(--text-secondary)] col-span-2 text-center py-6">
                  No shortcuts match "{query}".
                </p>
              ) : (
                filteredGroups.map((group) => (
                  <div key={group.title}>
                    <h3 className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-tertiary)] mb-3">
                      {group.title}
                    </h3>
                    <ul className="space-y-2">
                      {group.shortcuts.map((s) => (
                        <li key={s.label} className="flex items-center justify-between gap-3">
                          <span className="text-sm text-[var(--text-primary)]">{s.label}</span>
                          <span className="flex gap-1">
                            {s.keys.map((k) => (
                              <kbd
                                key={k}
                                className="kbd-physical font-mono text-[11px] px-2 py-1 rounded-md text-[var(--text-primary)] min-w-[28px] text-center"
                              >
                                {k}
                              </kbd>
                            ))}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))
              )}
            </div>

            <div className="mt-8 pt-6 border-t border-[var(--border-strong)] text-center">
              <p className="text-xs text-[var(--text-tertiary)] font-mono">
                Press{' '}
                <kbd className="px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-strong)]">
                  Esc
                </kbd>{' '}
                or click outside to close
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
