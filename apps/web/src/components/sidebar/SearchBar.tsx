import type { Station } from '@halftone/state';
import { usePrefersReducedMotion } from '@halftone/util';
import { AnimatePresence, motion } from 'framer-motion';
import { Clock, Compass, Heart, Music, Play, Search, Sparkles, Tag, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { STATIONS } from '../../data/stations';
import { useRecentSearches } from '../../hooks/useRecentSearches';
import { usePlayerStore } from '../../stores/playerStore';
import { useUIStore } from '../../stores/uiStore';
import { cn } from '../../utils/cn';
import { getSearchSuggestions } from '../../utils/filterStations';
import type { SearchSuggestion } from '../../utils/filterStations';
import { Tooltip } from '../shared/Tooltip';

const VIBE_HINTS = [
  'rainy day coding music',
  'late night cosmic trip',
  'workout energy boost',
  'mellow focus session',
];

type RichSuggestion =
  | (SearchSuggestion & { kind: 'base' })
  | { kind: 'play'; station: Station }
  | { kind: 'similar'; station: Station };

export function SearchBar() {
  const query = useUIStore((s) => s.searchQuery);
  const setQuery = useUIStore((s) => s.setSearchQuery);
  const setActiveMoodFilter = useUIStore((s) => s.setActiveMoodFilter);
  const setStation = usePlayerStore((s) => s.setStation);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [focused, setFocused] = useState(false);
  const [hintIndex, setHintIndex] = useState(0);
  const [highlighted, setHighlighted] = useState<number>(0);
  const prefersReduced = usePrefersReducedMotion();
  const {
    recent,
    push: pushRecent,
    remove: removeRecent,
    clear: clearRecent,
  } = useRecentSearches();

  // Remember the query after the user pauses typing (debounced) so the most
  // active terms become recent searches without spamming localStorage.
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) return;
    const id = window.setTimeout(() => {
      pushRecent(trimmed);
    }, 800);
    return () => window.clearTimeout(id);
  }, [query, pushRecent]);

  useEffect(() => {
    const handler = (event: KeyboardEvent): void => {
      // Focus the search input on plain "/" too — like GitHub.
      if (
        event.key === '/' &&
        !event.metaKey &&
        !event.ctrlKey &&
        !(event.target instanceof HTMLInputElement) &&
        !(event.target instanceof HTMLTextAreaElement)
      ) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  useEffect(() => {
    if (focused || query) return;
    const id = window.setInterval(() => {
      setHintIndex((i) => (i + 1) % VIBE_HINTS.length);
    }, 4500);
    return () => window.clearInterval(id);
  }, [focused, query]);

  useEffect(() => {
    if (!focused) return;
    const handle = (e: MouseEvent): void => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setFocused(false);
      }
    };
    window.addEventListener('mousedown', handle);
    return () => window.removeEventListener('mousedown', handle);
  }, [focused]);

  // Build a richer suggestion list: base suggestions + a "play [station]" entry
  // for the top station match + a "similar to [station]" entry.
  const suggestions = useMemo<RichSuggestion[]>(() => {
    if (!query) return [];
    const base = getSearchSuggestions(STATIONS, query).map(
      (s): RichSuggestion => ({ ...s, kind: 'base' }),
    );

    const topStation = base.find(
      (s): s is SearchSuggestion & { kind: 'base'; type: 'station' } =>
        s.kind === 'base' && s.type === 'station',
    );
    const stationObj = topStation ? STATIONS.find((st) => st.name === topStation.text) : undefined;

    const enriched: RichSuggestion[] = [];
    if (stationObj) {
      enriched.push({ kind: 'play', station: stationObj });
    }
    enriched.push(...base);
    if (stationObj) {
      enriched.push({ kind: 'similar', station: stationObj });
    }
    return enriched.slice(0, 10);
  }, [query]);

  // Reset highlight whenever the suggestion list changes.
  useEffect(() => {
    setHighlighted(0);
  }, [suggestions.length, query]);

  const applySuggestion = (s: RichSuggestion): void => {
    if (s.kind === 'play') {
      setStation(s.station);
      setQuery('');
      inputRef.current?.blur();
      setFocused(false);
      return;
    }
    if (s.kind === 'similar') {
      // Pick a random station that shares at least one mood/tag with the seed.
      const seed = s.station;
      const candidates = STATIONS.filter(
        (st) =>
          st.id !== seed.id &&
          (st.moods.some((m) => seed.moods.includes(m)) ||
            st.tags.some((t) => seed.tags.includes(t))),
      );
      const pick = candidates[Math.floor(Math.random() * candidates.length)];
      if (pick) setStation(pick);
      setQuery('');
      inputRef.current?.blur();
      setFocused(false);
      return;
    }
    if (s.type === 'mood') {
      setActiveMoodFilter(s.text);
      setQuery('');
      inputRef.current?.blur();
      setFocused(false);
      return;
    }
    if (s.type === 'station') {
      const station = STATIONS.find((st) => st.name === s.text);
      if (station) {
        setStation(station);
        setQuery('');
        inputRef.current?.blur();
        setFocused(false);
        return;
      }
    }
    setQuery(s.text);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>): void => {
    if (!focused || suggestions.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlighted((h) => (h + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlighted((h) => (h - 1 + suggestions.length) % suggestions.length);
    } else if (e.key === 'Enter') {
      const picked = suggestions[highlighted];
      if (picked) {
        e.preventDefault();
        applySuggestion(picked);
      }
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <div
        className={cn(
          'relative flex items-center px-4 py-3 mx-3 my-2 rounded-[var(--radius)] bg-[var(--bg-surface)] border transition-all duration-300',
          focused
            ? 'border-[var(--accent-purple)]/60'
            : 'border-[var(--border-strong)] hover:border-[var(--border-hover)]',
        )}
        style={{
          boxShadow: focused
            ? '0 0 0 4px rgba(168, 85, 247, 0.10), 0 8px 24px -10px rgba(168, 85, 247, 0.45)'
            : undefined,
        }}
      >
        <Search
          size={16}
          className={cn(
            'shrink-0 transition-colors',
            focused ? 'text-[var(--accent-purple)]' : 'text-[var(--text-tertiary)]',
          )}
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          onKeyDown={handleKeyDown}
          placeholder={`Try "${VIBE_HINTS[hintIndex]}"`}
          aria-label="Search stations"
          aria-autocomplete="list"
          aria-controls="search-suggestions"
          aria-activedescendant={
            focused && suggestions.length > 0 ? `search-suggestion-${highlighted}` : undefined
          }
          className="flex-1 ml-3 bg-transparent text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] text-sm min-w-0"
        />
        {query ? (
          <Tooltip content="Clear search">
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)] ml-2 shrink-0"
            >
              <X size={14} aria-hidden="true" />
            </button>
          </Tooltip>
        ) : (
          <kbd className="hidden sm:inline-flex font-mono text-[10px] text-[var(--text-tertiary)] ml-2 px-1.5 py-0.5 rounded border border-[var(--border-strong)]">
            /
          </kbd>
        )}
      </div>

      <AnimatePresence>
        {focused && query && suggestions.length > 0 && (
          <motion.div
            id="search-suggestions"
            initial={prefersReduced ? false : { opacity: 0, y: -6 }}
            animate={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={prefersReduced ? { duration: 0 } : { duration: 0.15 }}
            className="absolute left-3 right-3 z-30 glass-surface rounded-[var(--radius)] border border-[var(--border-hover)] shadow-2xl py-1 mt-0.5 overflow-hidden"
            role="listbox"
            aria-label="Search suggestions"
          >
            <div className="px-3 py-1.5 flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] font-mono text-[var(--text-tertiary)]">
              <Sparkles size={10} />
              Suggestions
              <span className="ml-auto opacity-70">
                <kbd className="px-1 py-0.5 rounded bg-[var(--bg-surface)] text-[9px]">↑↓</kbd>{' '}
                <kbd className="px-1 py-0.5 rounded bg-[var(--bg-surface)] text-[9px]">↵</kbd>
              </span>
            </div>
            {suggestions.map((s, i) => (
              <SuggestionRow
                key={suggestionKey(s, i)}
                id={`search-suggestion-${i}`}
                suggestion={s}
                query={query}
                highlighted={i === highlighted}
                onMouseEnter={() => setHighlighted(i)}
                onSelect={() => applySuggestion(s)}
              />
            ))}
          </motion.div>
        )}
        {focused && !query && recent.length > 0 && (
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: -6 }}
            animate={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={prefersReduced ? { duration: 0 } : { duration: 0.15 }}
            className="absolute left-3 right-3 z-30 glass-surface rounded-[var(--radius)] border border-[var(--border-hover)] shadow-2xl py-1 mt-0.5 overflow-hidden"
            role="listbox"
            aria-label="Recent searches"
          >
            <div className="px-3 py-1.5 flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] font-mono text-[var(--text-tertiary)]">
              <Clock size={10} />
              Recent
              <button
                type="button"
                onClick={() => clearRecent()}
                className="ml-auto text-[9px] uppercase tracking-wider text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors"
              >
                Clear
              </button>
            </div>
            {recent.map((term) => (
              <div
                key={term}
                className="flex items-center gap-2 px-3 py-2 text-xs text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors group/recent"
              >
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setQuery(term);
                    inputRef.current?.focus();
                  }}
                  className="flex-1 flex items-center gap-2 text-left min-w-0"
                  aria-label={`Search for ${term}`}
                >
                  <Clock size={11} className="text-[var(--text-tertiary)] shrink-0" />
                  <span className="truncate">{term}</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    removeRecent(term);
                  }}
                  aria-label={`Remove ${term} from recent searches`}
                  className="opacity-0 group-hover/recent:opacity-100 transition-opacity p-0.5 rounded text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
                >
                  <X size={11} />
                </button>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function suggestionKey(s: RichSuggestion, i: number): string {
  if (s.kind === 'base') return `base-${s.type}-${s.text}-${i}`;
  if (s.kind === 'play') return `play-${s.station.id}`;
  return `similar-${s.station.id}`;
}

interface SuggestionRowProps {
  id: string;
  suggestion: RichSuggestion;
  query: string;
  highlighted: boolean;
  onMouseEnter: () => void;
  onSelect: () => void;
}

function SuggestionRow({
  id,
  suggestion,
  query,
  highlighted,
  onMouseEnter,
  onSelect,
}: SuggestionRowProps) {
  const { label, type, leading } = renderSuggestion(suggestion);
  return (
    <button
      id={id}
      type="button"
      onMouseDown={(e) => {
        e.preventDefault();
        onSelect();
      }}
      onMouseEnter={onMouseEnter}
      role="option"
      aria-selected={highlighted}
      className={cn(
        'w-full text-left px-3 py-2 text-xs transition-colors flex items-center gap-2',
        highlighted
          ? 'bg-[var(--bg-surface-hover)] text-[var(--text-primary)]'
          : 'text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]',
      )}
    >
      <span className="shrink-0 w-5 h-5 flex items-center justify-center text-[var(--text-secondary)]">
        {leading}
      </span>
      <span className="flex-1 min-w-0 truncate">{highlightMatch(label, query)}</span>
      <span className="font-mono text-[9px] uppercase text-[var(--text-tertiary)]">{type}</span>
    </button>
  );
}

function renderSuggestion(s: RichSuggestion): {
  label: string;
  type: string;
  leading: React.ReactNode;
} {
  if (s.kind === 'play') {
    return {
      label: `Play ${s.station.name}`,
      type: 'action',
      leading: <Play size={11} />,
    };
  }
  if (s.kind === 'similar') {
    return {
      label: `Similar to ${s.station.name}`,
      type: 'mix',
      leading: <Compass size={11} />,
    };
  }
  if (s.type === 'station') {
    return {
      label: s.label,
      type: 'station',
      leading: <Music size={11} />,
    };
  }
  if (s.type === 'mood') {
    return {
      label: s.label,
      type: 'mood',
      leading: <Heart size={11} />,
    };
  }
  if (s.type === 'genre') {
    return {
      label: s.label,
      type: 'genre',
      leading: <Tag size={11} />,
    };
  }
  return {
    label: s.label,
    type: s.type,
    leading: <Tag size={11} />,
  };
}

function highlightMatch(text: string, query: string): React.ReactNode {
  if (!query) return text;
  const q = query.trim().toLowerCase();
  if (!q) return text;
  const lower = text.toLowerCase();
  const idx = lower.indexOf(q);
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark
        className="bg-transparent text-[var(--accent-primary)] font-semibold"
        style={{ background: 'transparent' }}
      >
        {text.slice(idx, idx + q.length)}
      </mark>
      {text.slice(idx + q.length)}
    </>
  );
}
