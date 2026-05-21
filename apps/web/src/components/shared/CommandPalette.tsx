import type { Station, ThemeName, VisualizerMode } from '@halftone/state';
import { usePrefersReducedMotion } from '@halftone/util';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bookmark,
  ChevronRight,
  Clock,
  Cloud,
  Command,
  Compass,
  Eye,
  Heart,
  HelpCircle,
  Library,
  ListMusic,
  Moon,
  Palette,
  Pause,
  Play,
  Radio,
  Search,
  Settings as SettingsIcon,
  Shuffle,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ComponentType } from 'react';
import { MOODS } from '../../data/moods';
import { STATIONS } from '../../data/stations';
import { useLibraryStore } from '../../stores/libraryStore';
import { usePlayerStore } from '../../stores/playerStore';
import { useUIStore } from '../../stores/uiStore';
import { cn } from '../../utils/cn';
import { Tooltip } from './Tooltip';

type Category =
  | 'Stations'
  | 'Playback'
  | 'Library'
  | 'View'
  | 'Audio'
  | 'Navigation'
  | 'Moods'
  | 'Theme'
  | 'Visualizer'
  | 'Tools';

interface CommandItem {
  id: string;
  label: string;
  description?: string;
  keys?: string[];
  category: Category;
  icon: ComponentType<{ size?: number; className?: string }>;
  iconColor?: string;
  emoji?: string;
  /** Score used to bias certain items higher when search query matches. */
  bonus?: number;
  /** Returns false to skip rendering. */
  visible?: () => boolean;
  run: () => void;
}

const THEMES: Array<{ id: ThemeName; label: string }> = [
  { id: 'newsprint', label: 'Newsprint canvas' },
  { id: 'press-black', label: 'Press Black canvas' },
  { id: 'bruise', label: 'Bruise canvas' },
  { id: 'adaptive', label: 'Adaptive canvas (track-driven)' },
];

const VISUALIZERS: Array<{ id: VisualizerMode; label: string }> = [
  { id: 'waveform', label: 'Waveform visualizer' },
  { id: 'spectrum', label: 'Spectrum visualizer' },
  { id: 'circular', label: 'Circular visualizer' },
  { id: 'particles', label: 'Particles visualizer' },
  { id: 'webgl-galaxy', label: 'Galaxy visualizer' },
  { id: 'webgl-tunnel', label: 'Tunnel visualizer' },
  { id: 'minimal', label: 'Minimal visualizer' },
  { id: 'off', label: 'Visualizer off' },
];

function buildCommands(): CommandItem[] {
  const player = usePlayerStore.getState();
  const ui = useUIStore.getState();
  const library = useLibraryStore.getState();

  const stationCommands: CommandItem[] = STATIONS.map((station) => ({
    id: `station-${station.id}`,
    label: station.name,
    description: station.genre,
    category: 'Stations',
    icon: Radio,
    iconColor: station.color,
    emoji: station.icon,
    run: () => {
      player.setStation(station);
      ui.setShowDetail(false);
      ui.setActiveSection('stations');
    },
  }));

  const playback: CommandItem[] = [
    {
      id: 'play-pause',
      label: player.isPlaying ? 'Pause' : 'Play',
      description: player.currentStation ? player.currentStation.name : 'No station selected',
      keys: ['Space'],
      category: 'Playback',
      icon: player.isPlaying ? Pause : Play,
      run: () => player.togglePlay(),
    },
    {
      id: 'next-station',
      label: 'Next station',
      keys: ['→'],
      category: 'Playback',
      icon: ChevronRight,
      run: () => player.next(),
    },
    {
      id: 'prev-station',
      label: 'Previous station',
      keys: ['←'],
      category: 'Playback',
      icon: ChevronRight,
      run: () => player.prev(),
    },
    {
      id: 'random',
      label: 'Random station',
      keys: ['R'],
      category: 'Playback',
      icon: Shuffle,
      run: () => player.random(),
    },
    {
      id: 'volume-up',
      label: 'Volume up',
      keys: ['↑'],
      category: 'Audio',
      icon: Volume2,
      run: () => player.setVolume(Math.min(1, player.volume + 0.05)),
    },
    {
      id: 'volume-down',
      label: 'Volume down',
      keys: ['↓'],
      category: 'Audio',
      icon: Volume2,
      run: () => player.setVolume(Math.max(0, player.volume - 0.05)),
    },
    {
      id: 'mute',
      label: player.isMuted ? 'Unmute' : 'Mute',
      keys: ['M'],
      category: 'Audio',
      icon: player.isMuted ? VolumeX : Volume2,
      run: () => player.toggleMute(),
    },
  ];

  const libraryCommands: CommandItem[] = [
    {
      id: 'favorite-current',
      label: library.favorites.includes(player.currentStation?.id ?? '')
        ? 'Remove from favorites'
        : 'Favorite current station',
      keys: ['F'],
      category: 'Library',
      icon: Heart,
      visible: () => !!player.currentStation,
      run: () => {
        if (player.currentStation) library.toggleFavorite(player.currentStation.id);
      },
    },
    {
      id: 'save-song',
      label: 'Save current song',
      keys: ['S'],
      category: 'Library',
      icon: Bookmark,
      visible: () => !!player.currentStation,
      run: () => {
        const s = player.currentStation;
        if (!s) return;
        library.addSavedSong({
          stationName: s.name,
          genre: s.genre,
          icon: s.icon,
          color: s.color,
        });
      },
    },
    {
      id: 'queue-panel',
      label: 'Toggle queue panel',
      keys: ['Q'],
      category: 'Library',
      icon: ListMusic,
      run: () => ui.togglePanel('queue'),
    },
    {
      id: 'history-panel',
      label: 'Show history',
      keys: ['H'],
      category: 'Library',
      icon: Clock,
      run: () => ui.togglePanel('history'),
    },
    {
      id: 'saved-panel',
      label: 'Show saved songs',
      category: 'Library',
      icon: Bookmark,
      run: () => ui.togglePanel('saved'),
    },
    {
      id: 'achievements-panel',
      label: 'Show achievements',
      category: 'Library',
      icon: Trophy,
      run: () => {
        ui.setActiveSection('library');
        ui.setLibraryTab('achievements');
      },
    },
  ];

  const navigation: CommandItem[] = [
    {
      id: 'go-discover',
      label: 'Open Discover',
      keys: ['D'],
      category: 'Navigation',
      icon: Compass,
      run: () => ui.setActiveSection('discover'),
    },
    {
      id: 'go-stations',
      label: 'Open Stations (now playing)',
      category: 'Navigation',
      icon: Radio,
      run: () => ui.setActiveSection('stations'),
    },
    {
      id: 'go-library',
      label: 'Open Library',
      keys: ['L'],
      category: 'Navigation',
      icon: Library,
      run: () => ui.setActiveSection('library'),
    },
  ];

  const view: CommandItem[] = [
    {
      id: 'sleep-timer',
      label: 'Sleep timer',
      description: '15m · 30m · 45m · 1h · 2h',
      category: 'Tools',
      icon: Moon,
      run: () => ui.togglePanel('settings'),
    },
    {
      id: 'ambient',
      label: 'Ambient mixer',
      description: 'Rain · ocean · noise · fire',
      category: 'Tools',
      icon: Cloud,
      run: () => ui.togglePanel('ambient'),
    },
    {
      id: 'alarm',
      label: 'Alarm clock',
      category: 'Tools',
      icon: Clock,
      run: () => ui.togglePanel('alarm'),
    },
    {
      id: 'stats',
      label: 'Listening statistics',
      category: 'Tools',
      icon: Sparkles,
      run: () => ui.togglePanel('stats'),
    },
    {
      id: 'settings',
      label: 'Open settings',
      keys: [','],
      category: 'View',
      icon: SettingsIcon,
      run: () => ui.togglePanel('settings'),
    },
    {
      id: 'shortcuts-help',
      label: 'Show all keyboard shortcuts',
      keys: ['?'],
      category: 'View',
      icon: HelpCircle,
      run: () => ui.setShowHelp(true),
    },
    {
      id: 'mini-mode',
      label: ui.miniMode ? 'Exit mini player' : 'Mini player mode',
      keys: ['0'],
      category: 'View',
      icon: Eye,
      run: () => ui.toggleMiniMode(),
    },
    {
      id: 'cycle-visualizer',
      label: 'Cycle visualizer mode',
      keys: ['T'],
      category: 'View',
      icon: Sparkles,
      run: () => player.cycleVisualizer(),
    },
  ];

  const moods: CommandItem[] = MOODS.map((mood) => ({
    id: `mood-${mood.id}`,
    label: `${mood.label} mood`,
    description: mood.description,
    keys: [mood.hotkey],
    category: 'Moods',
    icon: Sparkles,
    iconColor: mood.color,
    emoji: mood.icon,
    run: () => {
      ui.setActiveMoodFilter(ui.activeMoodFilter === mood.id ? null : mood.id);
      ui.setActiveSection('discover');
    },
  }));

  const themes: CommandItem[] = THEMES.map((theme) => ({
    id: `theme-${theme.id}`,
    label: theme.label,
    description: ui.theme === theme.id ? 'Active' : 'Switch theme',
    category: 'Theme',
    icon: Palette,
    run: () => ui.setTheme(theme.id),
  }));

  const visualizers: CommandItem[] = VISUALIZERS.map((v) => ({
    id: `viz-${v.id}`,
    label: v.label,
    description: player.visualizerMode === v.id ? 'Active' : 'Switch visualizer',
    category: 'Visualizer',
    icon: Sparkles,
    run: () => player.setVisualizerMode(v.id),
  }));

  return [
    ...stationCommands,
    ...playback,
    ...libraryCommands,
    ...navigation,
    ...view,
    ...moods,
    ...themes,
    ...visualizers,
  ];
}

interface ScoredCommand {
  item: CommandItem;
  score: number;
}

function scoreCommand(item: CommandItem, query: string): number {
  if (!query) return 0;
  const q = query.toLowerCase();
  const label = item.label.toLowerCase();
  const desc = (item.description ?? '').toLowerCase();
  const cat = item.category.toLowerCase();

  if (label === q) return 1000;
  if (label.startsWith(q)) return 800;
  if (label.includes(q)) return 500;
  if (desc.includes(q)) return 250;
  if (cat.includes(q)) return 100;

  // Fuzzy "contains all chars in order" — light, no library.
  let pi = 0;
  for (let i = 0; i < label.length && pi < q.length; i += 1) {
    if (label[i] === q[pi]) pi += 1;
  }
  if (pi === q.length) return 60;
  return -1;
}

const CATEGORY_ORDER: Category[] = [
  'Stations',
  'Playback',
  'Audio',
  'Library',
  'Navigation',
  'View',
  'Tools',
  'Moods',
  'Visualizer',
  'Theme',
];

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const [query, setQuery] = useState<string>('');
  const [highlighted, setHighlighted] = useState<number>(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (open) {
      setQuery('');
      setHighlighted(0);
      window.setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  const allCommands = useMemo<CommandItem[]>(() => (open ? buildCommands() : []), [open]);

  const visible = useMemo<CommandItem[]>(
    () => allCommands.filter((c) => (c.visible ? c.visible() : true)),
    [allCommands],
  );

  const filtered = useMemo<CommandItem[]>(() => {
    const q = query.trim();
    if (!q) {
      // Cap stations to 6 when there is no query, but keep all other categories.
      const stationCount: Record<string, number> = {};
      return visible.filter((c) => {
        if (c.category !== 'Stations') return true;
        stationCount[c.category] = (stationCount[c.category] ?? 0) + 1;
        return stationCount[c.category] <= 6;
      });
    }
    const scored: ScoredCommand[] = [];
    for (const item of visible) {
      const score = scoreCommand(item, q);
      if (score >= 0) scored.push({ item, score: score + (item.bonus ?? 0) });
    }
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 50).map((s) => s.item);
  }, [visible, query]);

  useEffect(() => {
    setHighlighted(0);
  }, [query]);

  // Group by category, preserving CATEGORY_ORDER.
  const grouped = useMemo(() => {
    const map = new Map<Category, CommandItem[]>();
    for (const item of filtered) {
      const list = map.get(item.category) ?? [];
      list.push(item);
      map.set(item.category, list);
    }
    const ordered: Array<{ category: Category; items: CommandItem[] }> = [];
    for (const cat of CATEGORY_ORDER) {
      const items = map.get(cat);
      if (items && items.length > 0) ordered.push({ category: cat, items });
    }
    // Append any unknown categories.
    for (const [cat, items] of map) {
      if (!CATEGORY_ORDER.includes(cat)) ordered.push({ category: cat, items });
    }
    return ordered;
  }, [filtered]);

  // Scroll the highlighted row into view as the user navigates.
  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(`[data-cmd-index="${highlighted}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [highlighted]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>): void => {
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
        onClose();
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={prefersReduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={prefersReduced ? { duration: 0 } : { duration: 0.18 }}
          className="fixed inset-0 z-[55] flex items-start justify-center pt-[10vh] px-4 bg-black/70"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
        >
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.95 }}
            transition={
              prefersReduced ? { duration: 0 } : { type: 'spring', stiffness: 320, damping: 28 }
            }
            className="w-full max-w-2xl rounded-[var(--radius-xl)] overflow-hidden  border border-[var(--border-hover)] shadow-2xl"
            style={{ background: 'rgba(10, 10, 16, 0.94)' }}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={handleKeyDown}
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--border-strong)]">
              <Search size={16} className="text-[var(--text-tertiary)]" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search stations, actions, themes…"
                aria-label="Search commands"
                className="flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] outline-none"
              />
              <span className="hidden sm:flex items-center gap-1 text-[10px] text-[var(--text-tertiary)] font-mono">
                <kbd className="px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-strong)]">
                  esc
                </kbd>
                to close
              </span>
              <Tooltip content="Close (Esc)">
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close command palette"
                  className="sm:hidden p-1.5 rounded-full text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
                >
                  <X size={14} aria-hidden="true" />
                </button>
              </Tooltip>
            </div>

            <div
              ref={listRef}
              className="max-h-[60vh] overflow-y-auto py-2"
              role="listbox"
              aria-label="Command results"
            >
              {filtered.length === 0 ? (
                <div className="px-4 py-12 text-center">
                  <Command size={20} className="text-[var(--text-tertiary)] mx-auto mb-2" />
                  <p className="text-sm text-[var(--text-secondary)]">
                    Nothing matches{' '}
                    <span className="text-[var(--text-primary)] font-medium">"{query}"</span>
                  </p>
                </div>
              ) : (
                grouped.map(({ category, items }) => (
                  <div key={category} className="mb-1">
                    <p className="px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-tertiary)]">
                      {category}
                    </p>
                    {items.map((item) => {
                      const index = filtered.indexOf(item);
                      const isActive = index === highlighted;
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          data-cmd-index={index}
                          role="option"
                          aria-selected={isActive}
                          onMouseEnter={() => setHighlighted(index)}
                          onClick={() => {
                            item.run();
                            onClose();
                          }}
                          className={cn(
                            'w-full px-4 py-2.5 flex items-center gap-3 text-left transition-colors',
                            isActive
                              ? 'bg-[var(--bg-surface-hover)] text-[var(--text-primary)]'
                              : 'text-[var(--text-primary)] hover:bg-[var(--bg-surface)]',
                          )}
                        >
                          <span
                            className="w-7 h-7 rounded-md flex items-center justify-center shrink-0 text-base"
                            style={{
                              background: item.iconColor
                                ? `${item.iconColor}22`
                                : 'var(--bg-surface)',
                              color: item.iconColor ?? 'var(--text-secondary)',
                              border: `1px solid ${
                                item.iconColor ? `${item.iconColor}44` : 'var(--border-strong)'
                              }`,
                            }}
                            aria-hidden="true"
                          >
                            {item.emoji ? (
                              <span className="text-sm">{item.emoji}</span>
                            ) : (
                              <Icon size={13} />
                            )}
                          </span>
                          <span className="flex-1 min-w-0">
                            <span className="block text-sm truncate">{item.label}</span>
                            {item.description && (
                              <span className="block text-[11px] text-[var(--text-tertiary)] truncate">
                                {item.description}
                              </span>
                            )}
                          </span>
                          {item.keys && (
                            <span className="flex gap-1 shrink-0">
                              {item.keys.map((k, i) => (
                                <kbd
                                  key={`${k}-${i}`}
                                  className="kbd-physical font-mono text-[11px] px-2 py-0.5 rounded-md text-[var(--text-primary)] min-w-[24px] text-center"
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

            <div className="px-4 py-2.5 border-t border-[var(--border-strong)] flex items-center justify-between text-[10px] text-[var(--text-tertiary)] font-mono">
              <span className="flex items-center gap-1.5">
                <kbd className="px-1 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-strong)]">
                  ↑↓
                </kbd>
                navigate
              </span>
              <span className="flex items-center gap-1.5">
                <kbd className="px-1 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-strong)]">
                  ↵
                </kbd>
                run
              </span>
              <span className="flex items-center gap-1.5">
                <kbd className="px-1 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-strong)]">
                  ⌘K
                </kbd>
                toggle
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// Re-export Station type for callers that need it (kept here to avoid unused import warnings).
export type { Station };
