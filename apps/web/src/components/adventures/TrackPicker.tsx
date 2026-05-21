/**
 * TrackPicker — autocomplete input for "From" / "To" track selection.
 *
 * Reads from the in-memory catalog (instant, zero network) and renders up to
 * 5 results as inline cards. Spec §4.8 calls these "start/destination
 * pickers"; they are the most important inputs on the surface so they earn
 * generous touch targets and clear focus.
 *
 * The picker has three visible states:
 *   1. Empty (no track picked, no query) — caption + input
 *   2. Searching (query > 1 char) — results list under input
 *   3. Selected (track picked) — token card with cover + clear button
 */

import { motion } from 'framer-motion';
import { Music, Search, X } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useCatalog } from '../../hooks/useCatalog';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import type { CatalogTrack } from '../../stores/playerStore';

interface TrackPickerProps {
  label: 'FROM' | 'TO';
  helper: string;
  selected: CatalogTrack | null;
  onSelect: (track: CatalogTrack) => void;
  onClear: () => void;
}

const MAX_RESULTS = 5;

function scoreTrack(t: CatalogTrack, terms: string[]): number {
  const title = t.title.toLowerCase();
  const artist = t.artist.toLowerCase();
  const album = (t.album ?? '').toLowerCase();
  let score = 0;
  for (const term of terms) {
    if (title.includes(term)) score += 3;
    if (artist.includes(term)) score += 2;
    if (album.includes(term)) score += 1;
  }
  return score;
}

export function TrackPicker({ label, helper, selected, onSelect, onClear }: TrackPickerProps) {
  const { tracks } = useCatalog();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const debounced = useDebouncedValue(query.trim(), 160);
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();

  const results = useMemo<CatalogTrack[]>(() => {
    if (debounced.length < 2) return [];
    const terms = debounced.toLowerCase().split(/\s+/).filter(Boolean);
    if (terms.length === 0) return [];
    return tracks
      .map((t) => ({ t, s: scoreTrack(t, terms) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, MAX_RESULTS)
      .map((x) => x.t);
  }, [debounced, tracks]);

  // Reset highlight whenever the query changes — keeps the first result
  // pre-selected for Enter-to-pick ergonomics.
  // biome-ignore lint/correctness/useExhaustiveDependencies: we want to reset on every input
  useEffect(() => {
    setActiveIdx(0);
  }, [debounced]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      if (results.length > 0) {
        setActiveIdx((i) => (i + 1) % results.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (results.length > 0) {
        setActiveIdx((i) => (i - 1 + results.length) % results.length);
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const pick = results[activeIdx];
      if (pick) {
        onSelect(pick);
        setQuery('');
        setOpen(false);
      }
    } else if (e.key === 'Escape') {
      setOpen(false);
      inputRef.current?.blur();
    }
  };

  // Selected token view
  if (selected) {
    return (
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <span
            style={{
              fontFamily: 'var(--ht-font-mono)',
              fontSize: '11px',
              letterSpacing: '0.08em',
              color: 'var(--ht-text-muted)',
              textTransform: 'uppercase',
            }}
          >
            {label}
          </span>
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 transition-colors"
            style={{
              fontFamily: 'var(--ht-font-mono)',
              fontSize: '10px',
              letterSpacing: '0.08em',
              color: 'var(--ht-text-muted)',
              textTransform: 'uppercase',
            }}
            aria-label={`Change ${label.toLowerCase()} track`}
          >
            CHANGE
            <X size={11} aria-hidden="true" />
          </button>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.16, 1.04, 0.32, 1.02] }}
          className="flex items-center gap-3 p-3"
          style={{
            background: 'var(--ht-surface-lift)',
            border: '1px solid var(--ht-rule-strong)',
          }}
        >
          <Artwork track={selected} size={56} />
          <div className="flex-1 min-w-0">
            <p
              className="italic truncate"
              style={{
                fontFamily: 'var(--ht-font-display)',
                fontSize: '20px',
                lineHeight: 1.1,
                color: 'var(--ht-text)',
                letterSpacing: '-0.01em',
              }}
            >
              {selected.title}
            </p>
            <p
              className="mt-1 truncate"
              style={{
                fontFamily: 'var(--ht-font-mono)',
                fontSize: '11px',
                letterSpacing: '0.06em',
                color: 'var(--ht-text-muted)',
                textTransform: 'uppercase',
              }}
            >
              {selected.artist}
              {selected.year ? ` -- ${selected.year}` : ''}
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div>
      <label htmlFor={`${listboxId}-input`} className="flex items-baseline justify-between mb-1.5">
        <span
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: '11px',
            letterSpacing: '0.08em',
            color: 'var(--ht-text-muted)',
            textTransform: 'uppercase',
          }}
        >
          {label}
        </span>
        <span
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: '10px',
            color: 'var(--ht-text-muted)',
            opacity: 0.7,
          }}
        >
          {helper}
        </span>
      </label>
      <div className="relative">
        <Search
          size={14}
          aria-hidden="true"
          className="absolute left-3 top-1/2 -translate-y-1/2"
          style={{ color: 'var(--ht-text-muted)' }}
        />
        <input
          id={`${listboxId}-input`}
          ref={inputRef}
          type="search"
          role="combobox"
          aria-expanded={open && results.length > 0}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={
            open && results.length > 0 ? `${listboxId}-opt-${activeIdx}` : undefined
          }
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => {
            // Delay so a click on a result still registers
            window.setTimeout(() => setOpen(false), 120);
          }}
          onKeyDown={handleKeyDown}
          placeholder={`Search for a ${label === 'FROM' ? 'starting' : 'destination'} track`}
          className="w-full pl-9 pr-3 py-3 focus:outline-none transition-colors"
          style={{
            fontFamily: 'var(--ht-font-body)',
            fontSize: '15px',
            background: 'var(--ht-surface-lift)',
            color: 'var(--ht-text)',
            border: '1px solid var(--ht-rule-strong)',
          }}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
        />
      </div>

      {open && debounced.length >= 2 && (
        <div
          id={listboxId}
          role="listbox"
          aria-label={`${label} track results`}
          tabIndex={-1}
          className="mt-1"
          style={{
            background: 'var(--ht-surface-lift)',
            border: '1px solid var(--ht-rule-strong)',
            borderTop: 'none',
          }}
        >
          {results.length === 0 && (
            <p
              className="px-3 py-3"
              style={{
                fontFamily: 'var(--ht-font-mono)',
                fontSize: '11px',
                letterSpacing: '0.06em',
                color: 'var(--ht-text-muted)',
                textTransform: 'uppercase',
              }}
              aria-live="polite"
            >
              No matches in the catalog
            </p>
          )}
          {results.map((track, i) => {
            const active = i === activeIdx;
            return (
              <button
                key={track.id}
                id={`${listboxId}-opt-${i}`}
                type="button"
                role="option"
                aria-selected={active}
                tabIndex={-1}
                onMouseEnter={() => setActiveIdx(i)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  onSelect(track);
                  setQuery('');
                  setOpen(false);
                }}
                className="w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors"
                style={{
                  background: active ? 'var(--ht-surface-sunk)' : 'transparent',
                  borderTop: i === 0 ? 'none' : '1px solid var(--ht-rule)',
                }}
              >
                <Artwork track={track} size={36} />
                <div className="flex-1 min-w-0">
                  <p
                    className="truncate"
                    style={{
                      fontFamily: 'var(--ht-font-body)',
                      fontSize: '14px',
                      color: 'var(--ht-text)',
                    }}
                  >
                    {track.title}
                  </p>
                  <p
                    className="mt-0.5 truncate"
                    style={{
                      fontFamily: 'var(--ht-font-mono)',
                      fontSize: '10px',
                      letterSpacing: '0.06em',
                      color: 'var(--ht-text-muted)',
                      textTransform: 'uppercase',
                    }}
                  >
                    {track.artist}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

interface ArtworkProps {
  track: CatalogTrack;
  size: number;
}

function Artwork({ track, size }: ArtworkProps) {
  const fallback = track.accentColor ?? 'var(--ht-bruise)';
  return (
    <div
      className="flex-shrink-0 relative overflow-hidden"
      style={{ width: size, height: size, background: fallback }}
      aria-hidden="true"
    >
      {track.artworkUrl ? (
        <img
          src={track.artworkUrl}
          alt=""
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center">
          <Music size={Math.max(12, size / 3)} style={{ color: 'var(--ht-paper)', opacity: 0.7 }} />
        </div>
      )}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: 'radial-gradient(circle, rgba(244,239,230,0.18) 1px, transparent 1px)',
          backgroundSize: '8px 8px',
          mixBlendMode: 'overlay',
        }}
      />
    </div>
  );
}
