/**
 * Library route — saved tracks, albums, artists, smart playlists, history.
 *
 * DESIGN_MANIFESTO:
 * - Hero motion: cover-wall parallax on scroll
 * - Tabular numerals for track counts, durations
 * - No list clutter — rhythm matters
 */

import { motion } from 'framer-motion';
import { Clock, Disc3, Heart, Library, ListMusic, Mic2, Music, Plus, User } from 'lucide-react';
import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLibraryStore } from '../stores/libraryStore';
import { useUIStore } from '../stores/uiStore';
import { cn } from '../utils/cn';

type LibTab = 'playlists' | 'albums' | 'artists' | 'liked' | 'recent';

const TABS: Array<{ id: LibTab; label: string; icon: typeof Music }> = [
  { id: 'playlists', label: 'Playlists', icon: ListMusic },
  { id: 'albums', label: 'Albums', icon: Disc3 },
  { id: 'artists', label: 'Artists', icon: User },
  { id: 'liked', label: 'Liked', icon: Heart },
  { id: 'recent', label: 'Recent', icon: Clock },
];

// Placeholder colors for procedural playlist art
const PLAYLIST_COLORS = [
  '#1E3FFF',
  '#5B1A1A',
  '#3B0F4A',
  '#E2A93B',
  '#FF4D2E',
  '#0A7A3C',
  '#8B0A3C',
];

function playlistColor(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return PLAYLIST_COLORS[hash % PLAYLIST_COLORS.length] ?? '#1E3FFF';
}

function formatRelativeTime(ms: number): string {
  const diffMs = Date.now() - ms;
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return new Date(ms).toLocaleDateString();
}

function dayLabel(ts: number): string {
  const d = new Date(ts);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
}

// ── New Playlist Modal ──────────────────────────────────────────────────────

interface NewPlaylistModalProps {
  onClose: () => void;
}

function NewPlaylistModal({ onClose }: NewPlaylistModalProps) {
  const [name, setName] = useState('');
  const [creating, setCreating] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const createPlaylist = useLibraryStore((s) => s.createPlaylist);
  const pushToast = useUIStore((s) => s.pushToast);
  const navigate = useNavigate();

  async function handleCreate() {
    const trimmed = name.trim();
    if (!trimmed || creating) return;
    setCreating(true);
    try {
      const id = await createPlaylist(trimmed);
      pushToast({ message: `"${trimmed}" created`, tone: 'success' });
      onClose();
      navigate(`/library/playlists/${id}`);
    } catch {
      pushToast({ message: 'Failed to create playlist', tone: 'error' });
    } finally {
      setCreating(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Create new playlist"
    >
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-[var(--ink)] opacity-60"
        onClick={onClose}
        aria-hidden="true"
      />
      {/* Sheet */}
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8, scale: 0.98 }}
        transition={{ duration: 0.22, ease: [0.16, 1.04, 0.32, 1.02] }}
        className="relative w-full max-w-sm bg-[var(--bg)] border border-[var(--border-strong)] p-6 z-10"
      >
        <h2
          className="font-display italic text-[var(--text-primary)] mb-4"
          style={{ fontSize: '22px', letterSpacing: '-0.01em' }}
        >
          New playlist
        </h2>
        <label
          className="block ht-mono text-[var(--text-tertiary)] uppercase mb-1"
          htmlFor="new-playlist-name"
          style={{ fontSize: '10px', letterSpacing: '0.08em' }}
        >
          Name
        </label>
        <input
          id="new-playlist-name"
          ref={inputRef}
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') void handleCreate();
            if (e.key === 'Escape') onClose();
          }}
          placeholder="Untitled playlist"
          className="w-full bg-transparent border border-[var(--border-strong)] px-3 py-2 text-[var(--text-primary)] focus:outline-none focus:border-[var(--text-primary)] mb-5"
          style={{ fontFamily: 'var(--font-body)', fontSize: '14px' }}
          data-testid="playlist-name-input"
        />
        <div className="flex gap-3 justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--text-primary)] transition-colors"
            style={{ fontFamily: 'var(--font-body)', fontSize: '13px' }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => void handleCreate()}
            disabled={!name.trim() || creating}
            className="px-4 py-2 bg-[var(--text-primary)] text-[var(--bg)] font-semibold disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ fontFamily: 'var(--font-body)', fontSize: '13px' }}
            data-testid="create-playlist-submit"
          >
            {creating ? 'Creating…' : 'Create'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// ── Main Route ──────────────────────────────────────────────────────────────

export default function LibraryRoute() {
  const [activeTab, setActiveTab] = useState<LibTab>('playlists');
  const [showNewPlaylist, setShowNewPlaylist] = useState(false);

  // Real store data
  const htPlaylists = useLibraryStore((s) => s.htPlaylists);
  const likedIds = useLibraryStore((s) => s.likedIds);
  const recentlyPlayed = useLibraryStore((s) => s.recentlyPlayed);
  const tracksCache = useLibraryStore((s) => s.tracksCache);

  // Group recently played by day
  const historyByDay = recentlyPlayed.reduce<
    Array<{ label: string; entries: typeof recentlyPlayed }>
  >((acc, entry) => {
    const lbl = dayLabel(entry.timestamp);
    const last = acc[acc.length - 1];
    if (last?.label === lbl) {
      last.entries.push(entry);
    } else {
      acc.push({ label: lbl, entries: [entry] });
    }
    return acc;
  }, []);

  // Liked tracks from cache
  const likedTracks = Array.from(likedIds)
    .map((id) => tracksCache.get(id))
    .filter(Boolean);

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-[var(--bg)]">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-[var(--bg)] border-b border-[var(--border)]">
        <div className="flex items-center justify-between px-4 md:px-6 pt-5 pb-3">
          <div className="flex items-center gap-2">
            <Library size={16} className="text-[var(--text-secondary)]" aria-hidden="true" />
            <h1
              className="font-bold text-[var(--text-primary)]"
              style={{ fontFamily: 'var(--font-body)', fontSize: '17px', letterSpacing: '-0.01em' }}
            >
              Your Library
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setShowNewPlaylist(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--text-secondary)] transition-colors"
            aria-label="Create new playlist"
            data-testid="new-playlist-btn"
            style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', letterSpacing: '0.04em' }}
          >
            <Plus size={12} aria-hidden="true" />
            New playlist
          </button>
        </div>

        {/* Tab bar */}
        <div
          className="flex gap-0 px-4 md:px-6 overflow-x-auto"
          role="tablist"
          aria-label="Library sections"
        >
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'flex items-center gap-1.5 px-4 py-2.5 border-b-2 transition-colors flex-shrink-0',
                activeTab === tab.id
                  ? 'border-[var(--risograph-orange)] text-[var(--text-primary)]'
                  : 'border-transparent text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]',
              )}
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: '13px',
                fontWeight: activeTab === tab.id ? 600 : 400,
              }}
            >
              <tab.icon size={13} aria-hidden="true" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="px-4 md:px-6 py-6 pb-32">
        {/* PLAYLISTS */}
        {activeTab === 'playlists' && (
          <div role="tabpanel" aria-label="Playlists">
            {htPlaylists.length === 0 ? (
              <EmptyState
                icon={ListMusic}
                title="No playlists yet."
                body="Hit + New playlist to start building."
              />
            ) : (
              <ul className="divide-y divide-[var(--border)]">
                {htPlaylists.map((pl, i) => {
                  const color = playlistColor(pl.id);
                  return (
                    <motion.li
                      key={pl.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05, duration: 0.38 }}
                      data-testid={`playlist-item-${pl.id}`}
                    >
                      <Link
                        to={`/library/playlists/${pl.id}`}
                        className="flex items-center gap-3 py-3 hover:bg-[var(--bg-inset)] transition-colors -mx-2 px-2 group"
                        aria-label={`Open playlist: ${pl.name}`}
                      >
                        <div
                          className="w-10 h-10 flex-shrink-0"
                          style={{ background: color }}
                          aria-hidden="true"
                        >
                          <div
                            className="w-full h-full"
                            style={{
                              backgroundImage:
                                'radial-gradient(circle, rgba(244,239,230,0.12) 1px, transparent 1px)',
                              backgroundSize: '12px 12px',
                            }}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p
                            className="font-semibold text-[var(--text-primary)] truncate"
                            style={{ fontFamily: 'var(--font-body)', fontSize: '14px' }}
                          >
                            {pl.name}
                          </p>
                          <p
                            className="ht-mono text-[var(--text-tertiary)] mt-0.5"
                            style={{ fontSize: '11px' }}
                          >
                            {pl.trackIds.length} {pl.trackIds.length === 1 ? 'track' : 'tracks'}
                          </p>
                        </div>
                      </Link>
                    </motion.li>
                  );
                })}
              </ul>
            )}
          </div>
        )}

        {/* ALBUMS — placeholder until saved albums are implemented */}
        {activeTab === 'albums' && (
          <div role="tabpanel" aria-label="Albums">
            <EmptyState
              icon={Disc3}
              title="No saved albums yet."
              body="Visit an album page and hit Save."
            />
          </div>
        )}

        {/* ARTISTS — placeholder until followed artists are implemented */}
        {activeTab === 'artists' && (
          <div role="tabpanel" aria-label="Artists">
            <EmptyState
              icon={Mic2}
              title="No followed artists yet."
              body="Visit an artist page and hit Follow."
            />
          </div>
        )}

        {/* LIKED */}
        {activeTab === 'liked' && (
          <div role="tabpanel" aria-label="Liked tracks">
            {likedTracks.length === 0 ? (
              <EmptyState icon={Heart} title="No likes yet." body="Press the heart on any track." />
            ) : (
              <ul className="divide-y divide-[var(--border)]">
                {likedTracks.map((track, i) => (
                  <motion.li
                    key={track?.id ?? i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04, duration: 0.38 }}
                  >
                    <div className="flex items-center gap-3 py-3 -mx-2 px-2">
                      <div
                        className="w-10 h-10 flex-shrink-0 flex items-center justify-center"
                        style={{ background: track?.accentColor ?? 'var(--bg-inset)' }}
                        aria-hidden="true"
                      >
                        <Music size={14} className="text-[var(--paper)]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p
                          className="font-medium text-[var(--text-primary)] truncate"
                          style={{ fontFamily: 'var(--font-body)', fontSize: '14px' }}
                        >
                          {track?.title ?? 'Unknown'}
                        </p>
                        <p
                          className="ht-mono text-[var(--text-tertiary)] mt-0.5"
                          style={{ fontSize: '11px' }}
                        >
                          {track?.artist ?? '—'}
                        </p>
                      </div>
                    </div>
                  </motion.li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* RECENT */}
        {activeTab === 'recent' && (
          <div role="tabpanel" aria-label="Recently played">
            {recentlyPlayed.length === 0 ? (
              <EmptyState
                icon={Clock}
                title="Nothing played yet."
                body="Your listening history will show up here."
              />
            ) : (
              <div className="space-y-6">
                {historyByDay.map((group) => (
                  <div
                    key={group.label}
                    data-testid={`history-day-${group.label.replace(/\s+/g, '-')}`}
                  >
                    <p
                      className="ht-mono text-[var(--text-tertiary)] uppercase mb-2"
                      style={{ fontSize: '10px', letterSpacing: '0.08em' }}
                    >
                      {group.label}
                    </p>
                    <ul className="divide-y divide-[var(--border)]">
                      {group.entries.map((entry, i) => (
                        <motion.li
                          key={`${entry.stationId}-${entry.timestamp}-${i}`}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.03, duration: 0.32 }}
                        >
                          <div className="flex items-center gap-3 py-2.5 -mx-2 px-2">
                            <div
                              className="w-9 h-9 flex-shrink-0 flex items-center justify-center text-base"
                              style={{ background: entry.color ?? 'var(--bg-inset)' }}
                              aria-hidden="true"
                            >
                              {entry.icon ?? '🎵'}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p
                                className="font-medium text-[var(--text-primary)] truncate"
                                style={{ fontFamily: 'var(--font-body)', fontSize: '13px' }}
                              >
                                {entry.stationName}
                              </p>
                            </div>
                            <p
                              className="ht-mono text-[var(--text-tertiary)] flex-shrink-0"
                              style={{ fontSize: '10px' }}
                            >
                              {formatRelativeTime(entry.timestamp)}
                            </p>
                          </div>
                        </motion.li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* New Playlist Modal */}
      {showNewPlaylist && <NewPlaylistModal onClose={() => setShowNewPlaylist(false)} />}
    </div>
  );
}

function EmptyState({
  icon: Icon,
  title,
  body,
}: {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  title: string;
  body: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center pt-24 text-center">
      <Icon size={32} className="text-[var(--text-tertiary)] mb-4" aria-hidden="true" />
      <p className="ht-display font-bold text-[var(--text-secondary)]" style={{ fontSize: '18px' }}>
        {title}
      </p>
      <p
        className="text-[var(--text-tertiary)] mt-2 max-w-xs"
        style={{ fontSize: '13px', fontFamily: 'var(--font-body)' }}
      >
        {body}
      </p>
    </div>
  );
}
