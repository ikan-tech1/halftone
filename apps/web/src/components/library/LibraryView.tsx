import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart3,
  Bookmark,
  CalendarDays,
  Clock,
  Compass,
  Download,
  Heart,
  ListMusic,
  Mic,
  Play,
  Plus,
  Sparkles,
  Trash2,
  Trophy,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { STATIONS } from '../../data/stations';
import { useAchievementsStore } from '../../stores/achievementsStore';
import { useLibraryStore } from '../../stores/libraryStore';
import { usePlayerStore } from '../../stores/playerStore';
import { useUIStore } from '../../stores/uiStore';
import { cn } from '../../utils/cn';
import { formatDuration } from '../../utils/formatTime';
import { EmptyState } from '../shared/EmptyState';
import { RelativeTime } from '../shared/RelativeTime';
import { StationCard } from '../shared/StationCard';
import { AchievementsList } from './AchievementsList';
import { ListeningTimeline } from './ListeningTimeline';
import { RecordingsList } from './RecordingsList';
import { SmartPlaylists } from './SmartPlaylists';

const TABS = [
  { id: 'favorites' as const, label: 'Favorites', icon: Heart },
  { id: 'smart' as const, label: 'Smart', icon: Sparkles },
  { id: 'achievements' as const, label: 'Achievements', icon: Trophy },
  { id: 'history' as const, label: 'History', icon: Clock },
  { id: 'saved' as const, label: 'Saved', icon: Bookmark },
  { id: 'recordings' as const, label: 'Recordings', icon: Mic },
  { id: 'playlists' as const, label: 'Playlists', icon: ListMusic },
  { id: 'timeline' as const, label: 'Timeline', icon: CalendarDays },
];

export function LibraryView() {
  const tab = useUIStore((s) => s.libraryTab);
  const setTab = useUIStore((s) => s.setLibraryTab);
  const openPanel = useUIStore((s) => s.openPanel);
  const setActiveSection = useUIStore((s) => s.setActiveSection);

  const discoverAction = (
    <button
      type="button"
      onClick={() => setActiveSection('discover')}
      className="inline-flex items-center gap-2 px-6 rounded-full text-sm font-bold text-white transition-transform hover:scale-105"
      style={{
        background: 'var(--gradient-primary)',
        boxShadow: '0 14px 36px -10px rgba(168,85,247,0.65), 0 0 24px rgba(168,85,247,0.3)',
        minHeight: '48px',
      }}
    >
      <Compass size={16} />
      Discover stations
    </button>
  );
  const favorites = useLibraryStore((s) => s.favorites);
  const recentlyPlayed = useLibraryStore((s) => s.recentlyPlayed);
  const savedSongs = useLibraryStore((s) => s.savedSongs);
  const playlists = useLibraryStore((s) => s.playlists);
  const recordings = useLibraryStore((s) => s.recordings);
  const stats = useLibraryStore((s) => s.stats);
  const unlockedAchievements = useAchievementsStore((s) => s.unlocked);
  const createPlaylist = useLibraryStore((s) => s.createPlaylist);
  const deletePlaylist = useLibraryStore((s) => s.deletePlaylist);
  const renamePlaylist = useLibraryStore((s) => s.renamePlaylist);
  const removeFromPlaylist = useLibraryStore((s) => s.removeFromPlaylist);
  const removeSavedSong = useLibraryStore((s) => s.removeSavedSong);
  const exportSavedSongs = useLibraryStore((s) => s.exportSavedSongs);
  const setStation = usePlayerStore((s) => s.setStation);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState<string>('');

  const favoriteStations = useMemo(
    () =>
      favorites
        .map((id) => STATIONS.find((s) => s.id === id))
        .filter((s): s is NonNullable<typeof s> => Boolean(s)),
    [favorites],
  );

  const handleExport = (): void => {
    const text = exportSavedSongs();
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `saved-songs-${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCreatePlaylist = (): void => {
    const name = window.prompt('Name your playlist');
    if (name && name.trim()) createPlaylist(name.trim());
  };

  const handleRenameSubmit = (id: string): void => {
    if (renameValue.trim()) renamePlaylist(id, renameValue.trim());
    setRenamingId(null);
  };

  return (
    <div className="relative z-10 flex-1 overflow-y-auto">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 sm:py-10">
        <header className="mb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.25em] font-mono text-[var(--text-tertiary)] mb-2">
              Library
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] leading-tight">
              Your <span className="gradient-text">collection</span>
            </h1>
          </div>

          <button
            type="button"
            onClick={() => openPanel('stats')}
            className="self-start sm:self-auto inline-flex items-center gap-2 px-3 py-2 rounded-full text-xs font-medium border border-[var(--border-strong)] hover:border-[var(--border-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            aria-label="Open listening stats"
          >
            <BarChart3 size={12} />
            <span>{formatDuration(stats.totalListenSeconds)} listened</span>
            <span className="opacity-50">·</span>
            <span className="font-mono">{stats.streak}d streak</span>
          </button>
        </header>

        <nav
          className="relative flex gap-1 mb-6 overflow-x-auto p-1 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)]/60 backdrop-blur-md w-fit"
          aria-label="Library sections"
        >
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            const count =
              t.id === 'favorites'
                ? favoriteStations.length
                : t.id === 'history'
                  ? recentlyPlayed.length
                  : t.id === 'saved'
                    ? savedSongs.length
                    : t.id === 'playlists'
                      ? playlists.length
                      : t.id === 'recordings'
                        ? recordings.length
                        : t.id === 'achievements'
                          ? Object.keys(unlockedAchievements).length
                          : 0;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                aria-pressed={active}
                className={cn(
                  'relative flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium transition-colors whitespace-nowrap',
                  active
                    ? 'text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                )}
              >
                {active && (
                  <motion.span
                    layoutId="library-tab-pill"
                    className="absolute inset-0 rounded-full"
                    style={{
                      background: 'var(--gradient-primary)',
                      opacity: 0.18,
                      boxShadow: '0 0 0 1px rgba(168,85,247,0.35), 0 0 18px rgba(168,85,247,0.25)',
                    }}
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                <Icon size={13} className="relative z-10" />
                <span className="relative z-10">{t.label}</span>
                <span
                  className={cn(
                    'relative z-10 font-mono text-[10px]',
                    active ? 'opacity-80' : 'opacity-50',
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </nav>

        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            {tab === 'smart' && <SmartPlaylists />}

            {tab === 'achievements' && <AchievementsList />}

            {tab === 'recordings' && <RecordingsList />}

            {tab === 'timeline' && <ListeningTimeline />}

            {tab === 'favorites' &&
              (favoriteStations.length === 0 ? (
                <EmptyState
                  illustration="favorites"
                  icon="💜"
                  title="No favorites yet"
                  description="Click the heart on any station to add it here. Press F while a station is playing for instant favoriting."
                  action={discoverAction}
                />
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 card-mount-stagger">
                  {favoriteStations.map((s) => (
                    <StationCard key={s.id} station={s} size="sm" />
                  ))}
                </div>
              ))}

            {tab === 'history' &&
              (recentlyPlayed.length === 0 ? (
                <EmptyState
                  illustration="history"
                  icon="⏱"
                  title="No listening history yet"
                  description="Play to a station and your journey will appear here so you can rediscover it later."
                  action={discoverAction}
                />
              ) : (
                <ul className="flex flex-col gap-1.5" aria-label="Recently played">
                  {recentlyPlayed.map((entry, idx) => {
                    const station = STATIONS.find((s) => s.id === entry.stationId);
                    return (
                      <li key={`${entry.stationId}-${entry.timestamp}-${idx}`}>
                        <button
                          type="button"
                          onClick={() => station && setStation(station)}
                          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-[var(--radius)] border border-transparent hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface)] transition-all text-left"
                          aria-label={`Replay ${entry.stationName}`}
                          disabled={!station}
                        >
                          <span
                            className="w-10 h-10 rounded-[12px] flex items-center justify-center text-lg shrink-0"
                            style={{
                              background: `linear-gradient(135deg, ${entry.color}33, ${entry.color}11)`,
                              border: `1px solid ${entry.color}33`,
                            }}
                            aria-hidden="true"
                          >
                            {entry.icon}
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className="font-display text-sm text-[var(--text-primary)] truncate">
                              {entry.stationName}
                            </p>
                            <RelativeTime
                              timestamp={entry.timestamp}
                              className="text-[11px] text-[var(--text-tertiary)] font-mono"
                            />
                          </div>
                          {station && (
                            <Play
                              size={12}
                              className="text-[var(--text-tertiary)]"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ))}

            {tab === 'saved' &&
              (savedSongs.length === 0 ? (
                <EmptyState
                  illustration="saved"
                  icon="🔖"
                  title="No saved songs yet"
                  description="Press S while listening to bookmark a moment. You'll find every bookmark here."
                  action={discoverAction}
                />
              ) : (
                <>
                  <div className="flex justify-end mb-3">
                    <button
                      type="button"
                      onClick={handleExport}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border border-[var(--border-strong)] hover:border-[var(--border-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      aria-label="Export saved songs"
                    >
                      <Download size={12} />
                      Export
                    </button>
                  </div>
                  <ul className="flex flex-col gap-1.5" aria-label="Saved songs">
                    {savedSongs.map((song) => (
                      <li
                        key={song.id}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-[var(--radius)] border border-[var(--border-strong)] bg-[var(--bg-surface)]"
                      >
                        <span
                          className="w-10 h-10 rounded-[12px] flex items-center justify-center text-lg shrink-0"
                          style={{
                            background: `linear-gradient(135deg, ${song.color}33, ${song.color}11)`,
                            border: `1px solid ${song.color}33`,
                          }}
                          aria-hidden="true"
                        >
                          {song.icon}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="font-display text-sm text-[var(--text-primary)] truncate">
                            {song.stationName}
                          </p>
                          <p className="text-[11px] text-[var(--text-secondary)] truncate">
                            {song.genre}
                          </p>
                          <RelativeTime
                            timestamp={song.savedAt}
                            className="text-[10px] text-[var(--text-tertiary)] font-mono"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => removeSavedSong(song.id)}
                          aria-label={`Remove ${song.stationName} from saved`}
                          className="p-1.5 rounded-full text-[var(--text-tertiary)] hover:text-[var(--accent-red)] transition-colors"
                        >
                          <Trash2 size={13} />
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              ))}

            {tab === 'playlists' && (
              <>
                <div className="flex justify-end mb-3">
                  <button
                    type="button"
                    onClick={handleCreatePlaylist}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-[var(--accent-primary)] text-white hover:scale-105 transition-transform"
                    aria-label="Create playlist"
                  >
                    <Plus size={12} />
                    New playlist
                  </button>
                </div>
                {playlists.length === 0 ? (
                  <EmptyState
                    illustration="playlists"
                    icon="🎶"
                    title="No playlists yet"
                    description="Group your favorite stations into custom collections — perfect for morning rituals or late-night sets."
                    action={
                      <button
                        type="button"
                        onClick={handleCreatePlaylist}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-[var(--accent-primary)] text-white"
                      >
                        <Plus size={12} />
                        Create your first playlist
                      </button>
                    }
                  />
                ) : (
                  <ul className="flex flex-col gap-3" aria-label="Playlists">
                    {playlists.map((p) => {
                      const items = p.stationIds
                        .map((id) => STATIONS.find((s) => s.id === id))
                        .filter((s): s is NonNullable<typeof s> => Boolean(s));
                      const isRenaming = renamingId === p.id;
                      return (
                        <li
                          key={p.id}
                          className="rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4"
                        >
                          <div className="flex items-center justify-between gap-3 mb-3">
                            {isRenaming ? (
                              <input
                                type="text"
                                value={renameValue}
                                onChange={(e) => setRenameValue(e.target.value)}
                                onBlur={() => handleRenameSubmit(p.id)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') handleRenameSubmit(p.id);
                                  if (e.key === 'Escape') setRenamingId(null);
                                }}
                                autoFocus
                                className="flex-1 px-2 py-1 rounded bg-[var(--bg-surface-hover)] border border-[var(--border-hover)] text-sm text-[var(--text-primary)]"
                                aria-label={`Rename ${p.name}`}
                              />
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setRenamingId(p.id);
                                  setRenameValue(p.name);
                                }}
                                className="font-display text-base font-semibold text-[var(--text-primary)] hover:underline text-left"
                                aria-label={`Rename ${p.name}`}
                              >
                                {p.name}
                              </button>
                            )}
                            <div className="flex items-center gap-1">
                              {items.length > 0 && (
                                <button
                                  type="button"
                                  onClick={() => items[0] && setStation(items[0])}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium border border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                                  aria-label={`Play first station in ${p.name}`}
                                >
                                  <Play size={10} fill="currentColor" />
                                  Play
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  if (window.confirm(`Delete playlist "${p.name}"?`))
                                    deletePlaylist(p.id);
                                }}
                                aria-label={`Delete playlist ${p.name}`}
                                className="p-1.5 rounded-full text-[var(--text-tertiary)] hover:text-[var(--accent-red)]"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </div>
                          <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-tertiary)] mb-2">
                            {items.length} station{items.length === 1 ? '' : 's'}
                          </p>
                          {items.length === 0 ? (
                            <p className="text-xs text-[var(--text-secondary)]">
                              Empty — add stations from the Discover or Stations view.
                            </p>
                          ) : (
                            <ul className="flex flex-col gap-1">
                              {items.map((s) => (
                                <li
                                  key={s.id}
                                  className="flex items-center gap-2 px-2 py-1.5 rounded-[10px] hover:bg-[var(--bg-surface-hover)]"
                                >
                                  <button
                                    type="button"
                                    onClick={() => setStation(s)}
                                    className="flex items-center gap-2 flex-1 min-w-0 text-left"
                                    aria-label={`Play ${s.name}`}
                                  >
                                    <span
                                      className="w-7 h-7 rounded-md flex items-center justify-center text-sm shrink-0"
                                      style={{ background: `${s.color}33` }}
                                      aria-hidden="true"
                                    >
                                      {s.icon}
                                    </span>
                                    <span className="truncate text-xs text-[var(--text-primary)]">
                                      {s.name}
                                    </span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => removeFromPlaylist(p.id, s.id)}
                                    aria-label={`Remove ${s.name} from ${p.name}`}
                                    className="p-1 rounded-full text-[var(--text-tertiary)] hover:text-[var(--accent-red)]"
                                  >
                                    <Trash2 size={10} />
                                  </button>
                                </li>
                              ))}
                            </ul>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
