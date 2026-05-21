/**
 * CommandPalette — the ⌘K overlay.
 *
 * Opened via Cmd/Ctrl+K or the hint chip in TopNav.
 * Closes on ESC or click-outside.
 *
 * HALFTONE_SPEC.md §4.1:
 *   - 480px wide, max-height 60vh
 *   - Centered overlay with dark paper backdrop
 *   - Search input at top
 *   - Results: routes, recent searches, quick actions, tracks
 *   - Arrow-key + Enter keyboard navigation
 *
 * DESIGN_MANIFESTO §3.8 forbidden patterns:
 *   - NO glassmorphism on the panel (no backdrop-blur on the modal)
 *   - Paper surface with 1px ink rule, NOT frosted dark glass
 *   - No generic ChatGPT gradients
 *   - The panel background is var(--ht-surface-lift) — the lifted paper surface
 *
 * The backdrop behind the panel uses a 70% ink overlay (not blur) —
 * ink-on-paper darkness, not macOS frosted pane.
 */

import type { ThemeName } from '@halftone/state';
import { Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLibraryStore } from '../../stores/libraryStore';
import { usePlayerStore } from '../../stores/playerStore';
import { useUIStore } from '../../stores/uiStore';

/* ── Types ──────────────────────────────────────────────────────────────── */

type ResultCategory = 'Navigate' | 'Playback' | 'Canvas' | 'Library' | 'Quick';

interface CommandResult {
  id: string;
  label: string;
  sublabel?: string;
  keys?: string[];
  category: ResultCategory;
  run: () => void;
}

/* ── Canvas options ─────────────────────────────────────────────────────── */

const CANVAS_COMMANDS: Array<{ id: ThemeName; label: string }> = [
  { id: 'newsprint', label: 'Newsprint canvas' },
  { id: 'press-black', label: 'Press Black canvas' },
  { id: 'bruise', label: 'Bruise canvas' },
  { id: 'adaptive', label: 'Adaptive canvas' },
];

/* ── Route shortcuts ─────────────────────────────────────────────────────── */

const ROUTE_COMMANDS = [
  { id: 'nav-home', label: 'Go to Home', path: '/', keys: ['G', 'H'] },
  { id: 'nav-search', label: 'Go to Search', path: '/search', keys: ['G', 'S'] },
  { id: 'nav-library', label: 'Go to Library', path: '/library', keys: ['G', 'L'] },
  { id: 'nav-dj', label: 'Go to DJ', path: '/dj', keys: ['G', 'D'] },
  { id: 'nav-concerts', label: 'Go to Concerts', path: '/concerts', keys: [] },
  { id: 'nav-now-playing', label: 'Go to Now Playing', path: '/now-playing', keys: [] },
];

/* ── Scoring ─────────────────────────────────────────────────────────────── */

function score(item: CommandResult, query: string): number {
  if (!query) return 0;
  const q = query.toLowerCase();
  const label = item.label.toLowerCase();
  const sub = (item.sublabel ?? '').toLowerCase();
  const cat = item.category.toLowerCase();

  if (label === q) return 1000;
  if (label.startsWith(q)) return 800;
  if (label.includes(q)) return 600;
  if (sub.includes(q)) return 300;
  if (cat.includes(q)) return 100;

  // Fuzzy — all query chars in order
  let pi = 0;
  for (let i = 0; i < label.length && pi < q.length; i++) {
    if (label[i] === q[pi]) pi++;
  }
  if (pi === q.length) return 60;
  return -1;
}

const CATEGORY_ORDER: ResultCategory[] = ['Navigate', 'Playback', 'Library', 'Canvas', 'Quick'];

/* ── Component ───────────────────────────────────────────────────────────── */

export interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [highlighted, setHighlighted] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  // Store access
  const setTheme = useUIStore((s) => s.setTheme);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const currentTrack = usePlayerStore((s) => s.currentTrack);
  const togglePanel = useUIStore((s) => s.togglePanel);
  const savedCount = useLibraryStore((s) => s.savedSongs.length);

  // Focus search input when opened.
  useEffect(() => {
    if (open) {
      setQuery('');
      setHighlighted(0);
      const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
      return () => window.clearTimeout(timer);
    }
  }, [open]);

  // Build all available commands each time the palette is open.
  const allCommands = useMemo<CommandResult[]>(() => {
    if (!open) return [];

    const routes: CommandResult[] = ROUTE_COMMANDS.map((r) => ({
      id: r.id,
      label: r.label,
      category: 'Navigate',
      keys: r.keys,
      run: () => {
        navigate(r.path);
        onClose();
      },
    }));

    const playback: CommandResult[] = [
      {
        id: 'playback-toggle',
        label: isPlaying ? 'Pause' : 'Play',
        sublabel: currentTrack?.title ?? undefined,
        category: 'Playback',
        keys: ['Space'],
        run: () => {
          togglePlay();
          onClose();
        },
      },
    ];

    const canvasCommands: CommandResult[] = CANVAS_COMMANDS.map((c) => ({
      id: `canvas-${c.id}`,
      label: c.label,
      category: 'Canvas',
      run: () => {
        setTheme(c.id);
        onClose();
      },
    }));

    const libraryCommands: CommandResult[] = [
      {
        id: 'library-queue',
        label: 'Toggle queue',
        category: 'Library',
        keys: ['Q'],
        run: () => {
          togglePanel('queue');
          onClose();
        },
      },
      {
        id: 'library-history',
        label: 'Show history',
        sublabel: 'Your recent listening',
        category: 'Library',
        keys: ['H'],
        run: () => {
          togglePanel('history');
          onClose();
        },
      },
      {
        id: 'library-saved',
        label: 'Saved songs',
        sublabel: savedCount > 0 ? `${savedCount} saved` : undefined,
        category: 'Library',
        run: () => {
          togglePanel('saved');
          onClose();
        },
      },
      {
        id: 'library-settings',
        label: 'Settings',
        category: 'Library',
        keys: [','],
        run: () => {
          togglePanel('settings');
          onClose();
        },
      },
    ];

    return [...routes, ...playback, ...canvasCommands, ...libraryCommands];
  }, [
    open,
    navigate,
    onClose,
    isPlaying,
    currentTrack,
    togglePlay,
    setTheme,
    togglePanel,
    savedCount,
  ]);

  // Filtered + scored results.
  const filtered = useMemo<CommandResult[]>(() => {
    const q = query.trim();
    if (!q) return allCommands;
    const scored = allCommands
      .map((c) => ({ c, s: score(c, q) }))
      .filter((x) => x.s >= 0)
      .sort((a, b) => b.s - a.s)
      .map((x) => x.c)
      .slice(0, 40);
    return scored;
  }, [allCommands, query]);

  // Group by category.
  const grouped = useMemo(() => {
    const map = new Map<ResultCategory, CommandResult[]>();
    for (const item of filtered) {
      const arr = map.get(item.category) ?? [];
      arr.push(item);
      map.set(item.category, arr);
    }
    const ordered: Array<{ category: ResultCategory; items: CommandResult[] }> = [];
    for (const cat of CATEGORY_ORDER) {
      const items = map.get(cat);
      if (items?.length) ordered.push({ category: cat, items });
    }
    return ordered;
  }, [filtered]);

  // Scroll highlighted item into view.
  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(`[data-idx="${highlighted}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [highlighted]);

  // Reset highlight when query changes.
  useEffect(() => {
    setHighlighted(0);
  }, [query]);

  // Keyboard navigation.
  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>): void {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlighted((h) => Math.min(filtered.length - 1, h + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlighted((h) => Math.max(0, h - 1));
    } else if (e.key === 'Enter') {
      const item = filtered[highlighted];
      if (item) {
        e.preventDefault();
        item.run();
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  }

  if (!open) return null;

  return (
    /* Backdrop — dark ink overlay, not frosted glass */
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 'var(--ht-z-command-palette)',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: 'min(10vh, 80px)',
        paddingLeft: 16,
        paddingRight: 16,
        background: 'rgba(11, 10, 7, 0.72)',
      }}
      onClick={onClose}
      role="presentation"
    >
      {/* Panel — 480px wide, paper-surfaced, ink-ruled */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        style={{
          width: '100%',
          maxWidth: 480,
          maxHeight: '60vh',
          display: 'flex',
          flexDirection: 'column',
          background: 'var(--ht-surface-lift)',
          border: '1px solid var(--ht-rule)',
          borderRadius: 'var(--ht-radius-card)',
          boxShadow: 'var(--ht-elev-sheet)',
          overflow: 'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* ── Search input ─────────────────────────────── */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '12px 16px',
            borderBottom: '1px solid var(--ht-rule)',
            flexShrink: 0,
          }}
        >
          <Search
            size={15}
            aria-hidden="true"
            style={{ color: 'var(--ht-text-muted)', flexShrink: 0 }}
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search routes, actions, canvas…"
            aria-label="Search commands"
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              fontFamily: 'var(--ht-font-body)',
              fontSize: 14,
              color: 'var(--ht-text)',
            }}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            <span
              style={{
                fontFamily: 'var(--ht-font-mono)',
                fontSize: 10,
                letterSpacing: '0.08em',
                color: 'var(--ht-text-muted)',
              }}
            >
              ESC
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close command palette"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 24,
                height: 24,
                border: '1px solid var(--ht-rule)',
                borderRadius: 'var(--ht-radius-sharp)',
                background: 'transparent',
                color: 'var(--ht-text-muted)',
                cursor: 'pointer',
              }}
            >
              <X size={12} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* ── Results list ─────────────────────────────── */}
        <div
          ref={listRef}
          role="listbox"
          aria-label="Command results"
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '6px 0',
          }}
        >
          {filtered.length === 0 ? (
            <div
              style={{
                padding: '48px 24px',
                textAlign: 'center',
              }}
            >
              <p
                style={{
                  fontFamily: 'var(--ht-font-mono)',
                  fontSize: 11,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: 'var(--ht-text-muted)',
                }}
              >
                No results for &ldquo;{query}&rdquo;
              </p>
            </div>
          ) : (
            grouped.map(({ category, items }) => (
              <div key={category}>
                {/* Category heading */}
                <p
                  style={{
                    padding: '8px 16px 4px',
                    fontFamily: 'var(--ht-font-mono)',
                    fontSize: 10,
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    color: 'var(--ht-text-muted)',
                  }}
                >
                  {category}
                </p>
                {items.map((item) => {
                  const idx = filtered.indexOf(item);
                  const isActive = idx === highlighted;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      data-idx={idx}
                      onMouseEnter={() => setHighlighted(idx)}
                      onClick={() => item.run()}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        width: '100%',
                        padding: '9px 16px',
                        border: 'none',
                        background: isActive ? 'var(--ht-surface-sunk)' : 'transparent',
                        cursor: 'pointer',
                        textAlign: 'left',
                        gap: 12,
                        transition: `background var(--ht-dur-micro) var(--ht-ease-poster)`,
                      }}
                    >
                      {/* Label + sublabel */}
                      <span style={{ flex: 1, minWidth: 0 }}>
                        <span
                          style={{
                            display: 'block',
                            fontFamily: 'var(--ht-font-body)',
                            fontSize: 13,
                            color: 'var(--ht-text)',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {item.label}
                        </span>
                        {item.sublabel && (
                          <span
                            style={{
                              display: 'block',
                              fontFamily: 'var(--ht-font-mono)',
                              fontSize: 10,
                              letterSpacing: '0.06em',
                              color: 'var(--ht-text-muted)',
                              marginTop: 1,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {item.sublabel}
                          </span>
                        )}
                      </span>
                      {/* Keyboard hint */}
                      {item.keys && item.keys.length > 0 && (
                        <span
                          style={{
                            display: 'flex',
                            gap: 4,
                            flexShrink: 0,
                          }}
                        >
                          {item.keys.map((k) => (
                            <kbd
                              key={k}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                minWidth: 20,
                                padding: '2px 5px',
                                border: '1px solid var(--ht-rule)',
                                borderRadius: 'var(--ht-radius-sharp)',
                                fontFamily: 'var(--ht-font-mono)',
                                fontSize: 10,
                                color: 'var(--ht-text-muted)',
                                background: 'var(--ht-surface)',
                              }}
                            >
                              {k}
                            </kbd>
                          ))}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        {/* ── Footer hint row ──────────────────────────── */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '8px 16px',
            borderTop: '1px solid var(--ht-rule)',
            flexShrink: 0,
          }}
        >
          {(
            [
              { key: '↑↓', action: 'navigate' },
              { key: '↵', action: 'run' },
              { key: '⌘K', action: 'toggle' },
            ] as const
          ).map(({ key, action }) => (
            <span
              key={key}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                fontFamily: 'var(--ht-font-mono)',
                fontSize: 10,
                letterSpacing: '0.06em',
                color: 'var(--ht-text-muted)',
              }}
            >
              <kbd
                style={{
                  padding: '2px 5px',
                  border: '1px solid var(--ht-rule)',
                  borderRadius: 'var(--ht-radius-sharp)',
                  fontFamily: 'inherit',
                  fontSize: 'inherit',
                  background: 'var(--ht-surface)',
                  color: 'var(--ht-text-muted)',
                }}
              >
                {key}
              </kbd>
              {action}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
