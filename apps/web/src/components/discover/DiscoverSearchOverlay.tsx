import { AnimatePresence, motion } from 'framer-motion';
import { Clock, Compass, Music, Search, Sparkles, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { STATIONS } from '../../data/stations';
import { useRecentSearches } from '../../hooks/useRecentSearches';
import { usePlayerStore } from '../../stores/playerStore';
import { useUIStore } from '../../stores/uiStore';
import { overlayBackdrop, scaleIn } from '../../utils/animations';
import { cn } from '../../utils/cn';
import { getSearchSuggestions } from '../../utils/filterStations';
import { StationCard } from '../shared/StationCard';

const VIBE_HINTS = [
  'rainy day coding',
  'late night cosmic trip',
  'workout energy boost',
  'mellow focus session',
];

interface Props {
  open: boolean;
  onClose: () => void;
}

export function DiscoverSearchOverlay({ open, onClose }: Props) {
  const setQuery = useUIStore((s) => s.setSearchQuery);
  const searchQuery = useUIStore((s) => s.searchQuery);
  const setStation = usePlayerStore((s) => s.setStation);
  const { recent, push, remove, clear } = useRecentSearches();
  const [localQuery, setLocalQuery] = useState<string>(searchQuery);
  const [hintIndex, setHintIndex] = useState<number>(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setLocalQuery(searchQuery);
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [open, searchQuery]);

  useEffect(() => {
    if (!open) return;
    const id = window.setInterval(() => {
      setHintIndex((i) => (i + 1) % VIBE_HINTS.length);
    }, 3200);
    return () => window.clearInterval(id);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  const suggestions = useMemo(() => getSearchSuggestions(STATIONS, localQuery, 8), [localQuery]);

  const matchedStations = useMemo(() => {
    const q = localQuery.trim().toLowerCase();
    if (!q) return [];
    return STATIONS.filter((s) =>
      [s.name, s.genre, s.description, ...s.tags, ...s.moods].join(' ').toLowerCase().includes(q),
    ).slice(0, 12);
  }, [localQuery]);

  const commit = (term: string): void => {
    const trimmed = term.trim();
    setQuery(trimmed);
    setLocalQuery(trimmed);
    if (trimmed) push(trimmed);
  };

  const handleSubmit = (e: React.FormEvent): void => {
    e.preventDefault();
    commit(localQuery);
  };

  const handlePickStation = (id: string): void => {
    const station = STATIONS.find((s) => s.id === id);
    if (!station) return;
    setStation(station);
    if (localQuery.trim()) push(localQuery.trim());
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button
            type="button"
            aria-label="Close search"
            variants={overlayBackdrop}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/70 backdrop-blur-xl"
          />
          <motion.div
            variants={scaleIn}
            initial="hidden"
            animate="visible"
            exit="exit"
            role="dialog"
            aria-modal="true"
            aria-label="Search stations"
            className="fixed inset-x-4 top-12 bottom-12 sm:inset-x-12 sm:top-16 sm:bottom-16 z-50 max-w-3xl mx-auto rounded-[var(--radius-xl)] glass-surface flex flex-col overflow-hidden"
            style={{ background: 'rgba(10, 10, 16, 0.94)' }}
          >
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-3 px-5 py-4 border-b border-[var(--border-strong)]"
            >
              <Search
                size={20}
                className="text-[var(--text-secondary)] shrink-0"
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                type="text"
                value={localQuery}
                onChange={(e) => setLocalQuery(e.target.value)}
                placeholder={`Try "${VIBE_HINTS[hintIndex]}"`}
                aria-label="Search stations, moods, genres"
                className="flex-1 bg-transparent text-lg font-display text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)]"
              />
              {localQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setLocalQuery('');
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  className="p-1.5 rounded-full text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
                >
                  <X size={16} />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="px-3 py-1.5 text-xs font-mono uppercase tracking-wider rounded-full border border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-hover)]"
              >
                Esc
              </button>
            </form>

            <div className="flex-1 overflow-y-auto px-5 py-5">
              {!localQuery.trim() ? (
                <div className="space-y-6">
                  {recent.length > 0 && (
                    <section aria-label="Recent searches">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--text-tertiary)]">
                          <Clock size={11} /> Recent
                        </h3>
                        <button
                          type="button"
                          onClick={clear}
                          className="text-[10px] uppercase tracking-wider font-mono text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
                        >
                          Clear all
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {recent.map((term) => (
                          <span
                            key={term}
                            className="group inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs bg-[var(--bg-surface)] border border-[var(--border-strong)] hover:border-[var(--border-hover)] transition-colors"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setLocalQuery(term);
                                commit(term);
                              }}
                              className="text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]"
                            >
                              {term}
                            </button>
                            <button
                              type="button"
                              onClick={() => remove(term)}
                              aria-label={`Remove ${term} from recent searches`}
                              className="text-[var(--text-tertiary)] hover:text-[var(--accent-red)]"
                            >
                              <X size={11} />
                            </button>
                          </span>
                        ))}
                      </div>
                    </section>
                  )}

                  <section aria-label="Try these">
                    <h3 className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--text-tertiary)] mb-3">
                      <Sparkles size={11} /> Try these
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {VIBE_HINTS.map((hint) => (
                        <button
                          key={hint}
                          type="button"
                          onClick={() => {
                            setLocalQuery(hint);
                            commit(hint);
                          }}
                          className="px-3 py-1.5 rounded-full text-xs text-[var(--text-secondary)] bg-[var(--bg-surface)] border border-[var(--border-strong)] hover:text-[var(--text-primary)] hover:border-[var(--border-hover)] transition-colors"
                        >
                          {hint}
                        </button>
                      ))}
                    </div>
                  </section>
                </div>
              ) : (
                <div className="space-y-6">
                  {suggestions.length > 0 && (
                    <section aria-label="Suggestions">
                      <h3 className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--text-tertiary)] mb-2">
                        Suggestions
                      </h3>
                      <div className="flex flex-col">
                        {suggestions.map((s, i) => (
                          <button
                            key={`${s.type}-${s.text}-${i}`}
                            type="button"
                            onClick={() => {
                              if (s.type === 'station') {
                                const station = STATIONS.find((st) => st.name === s.text);
                                if (station) {
                                  setStation(station);
                                  push(s.text);
                                  onClose();
                                  return;
                                }
                              }
                              setLocalQuery(s.text);
                              commit(s.text);
                            }}
                            className="w-full text-left px-3 py-2 rounded-[10px] flex items-center gap-2 hover:bg-[var(--bg-surface-hover)] transition-colors"
                          >
                            <SuggestionLeading type={s.type} />
                            <span className="flex-1 text-sm text-[var(--text-primary)] truncate">
                              {s.label}
                            </span>
                            <span className="font-mono text-[9px] uppercase tracking-wider text-[var(--text-tertiary)]">
                              {s.type}
                            </span>
                          </button>
                        ))}
                      </div>
                    </section>
                  )}

                  <section aria-label="Matching stations">
                    <h3 className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--text-tertiary)] mb-3">
                      Stations · {matchedStations.length}
                    </h3>
                    {matchedStations.length > 0 ? (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {matchedStations.map((s) => (
                          <div key={s.id} onClick={() => handlePickStation(s.id)}>
                            <StationCard station={s} size="sm" />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <EmptyState query={localQuery} />
                    )}
                  </section>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function SuggestionLeading({ type }: { type: string }) {
  const iconCls = 'text-[var(--text-secondary)] shrink-0';
  if (type === 'mood') return <Compass size={13} className={iconCls} />;
  if (type === 'station') return <Music size={13} className={iconCls} />;
  return <Sparkles size={13} className={iconCls} />;
}

function EmptyState({ query }: { query: string }) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center py-10 px-6 rounded-[var(--radius-lg)]',
        'border border-dashed border-[var(--border-strong)]',
      )}
    >
      <div
        className="w-20 h-20 rounded-full flex items-center justify-center text-3xl mb-4 relative"
        style={{
          background: 'radial-gradient(circle, rgba(168,85,247,0.18), transparent 70%)',
        }}
        aria-hidden="true"
      >
        <span className="relative">🛰️</span>
        <span
          className="absolute inset-0 rounded-full"
          style={{
            border: '1px dashed rgba(168,85,247,0.3)',
            animation: 'spin-slow 18s linear infinite',
          }}
        />
      </div>
      <p className="font-display text-base text-[var(--text-primary)] mb-1">
        Nothing matched "{query}"
      </p>
      <p className="text-xs text-[var(--text-secondary)] max-w-sm">
        Try a different search — a mood like "trippy", a genre like "ambient", or a vibe like "late
        night driving".
      </p>
    </div>
  );
}
