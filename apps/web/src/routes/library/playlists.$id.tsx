/**
 * Playlist detail route — /library/playlists/:id
 *
 * Wave B3 polish (HALFTONE_SPEC.md §4.5).
 *
 * Layout:
 *   - Hero band: full-bleed cover + display-italic title + machine metadata
 *   - Action row: Play · Shuffle · Heart · Share · More (rename/delete/export)
 *   - Tracks: drag-reorder via @dnd-kit, inline play, hover delete
 *   - AI suggestions: 3 tracks the DJ proposes (Acid Lime accent for AI surface)
 */

import {
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { motion } from 'framer-motion';
import {
  ChevronLeft,
  Download,
  GripVertical,
  Heart,
  MoreHorizontal,
  Music,
  Play,
  Plus,
  Share,
  Shuffle,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AICoverPicker } from '../../components/playlist/AICoverPicker';
import { type HalftonePlaylist, useLibraryStore } from '../../stores/libraryStore';
import { type CatalogTrack, usePlayerStore } from '../../stores/playerStore';
import { useUIStore } from '../../stores/uiStore';
import { formatDuration } from '../../utils/formatTime';
import type { CoverProposal } from '../../utils/use-ai-playlist';

// ── Helpers ──────────────────────────────────────────────────────────────────

function formatDateShort(ms: number): string {
  const d = new Date(ms);
  return `${d.getDate()} ${d.toLocaleString('en', { month: 'short' })} ${d.getFullYear()}`;
}

const HERO_PALETTES: Array<readonly [string, string]> = [
  ['#1E3FFF', '#FF4D2E'],
  ['#FF4D2E', '#0B0A07'],
  ['#3B0F4A', '#FF5B5B'],
  ['#0B0A07', '#C8FF00'],
  ['#E2A93B', '#3B0F4A'],
  ['#FF5B5B', '#1E3FFF'],
];

function heroPalette(seed: string): readonly [string, string] {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return HERO_PALETTES[hash % HERO_PALETTES.length] ?? HERO_PALETTES[0];
}

function HeroCoverProcedural({
  bg,
  mid,
}: {
  bg: string;
  mid: string;
}): ReactNode {
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 w-full h-full"
      role="img"
      aria-label="Playlist cover"
    >
      <rect width="100" height="100" fill={bg} />
      <circle cx="70" cy="40" r="44" fill={mid} />
      <circle cx="84" cy="32" r="36" fill={bg} />
      <defs>
        <pattern id="hero-dot" x="0" y="0" width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.3" fill={mid} opacity="0.22" />
        </pattern>
      </defs>
      <rect width="100" height="100" fill="url(#hero-dot)" />
    </svg>
  );
}

// ── Sortable track row ───────────────────────────────────────────────────────

interface SortableTrackRowProps {
  trackId: string;
  index: number;
  onRemove: (trackId: string) => void;
  onPlay: (trackId: string) => void;
  isPlaying: boolean;
}

function SortableTrackRow({
  trackId,
  index,
  onRemove,
  onPlay,
  isPlaying,
}: SortableTrackRowProps): ReactNode {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: trackId,
  });

  const tracksCache = useLibraryStore((s) => s.tracksCache);
  const track = tracksCache.get(trackId);
  const [hovered, setHovered] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showMenu) return;
    const handler = (e: MouseEvent): void => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [showMenu]);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 999 : undefined,
  };

  const title = track?.title ?? trackId;
  const artist = track?.artist ?? 'Unknown';
  const duration = track?.durationMs ? formatDuration(track.durationMs / 1000) : '—';

  return (
    <li
      ref={setNodeRef}
      style={style}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      data-testid={`track-row-${trackId}`}
    >
      <div
        className="grid items-center gap-3 px-3 sm:px-4 py-2 group transition-colors"
        style={{
          gridTemplateColumns: '20px 24px 40px 1fr 64px 24px',
          background: hovered || isPlaying ? 'var(--ht-surface-sunk)' : 'transparent',
        }}
      >
        {/* Drag handle */}
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label="Drag to reorder"
          className="cursor-grab active:cursor-grabbing touch-none transition-opacity"
          style={{
            color: 'var(--ht-text-muted)',
            opacity: hovered ? 1 : 0,
          }}
        >
          <GripVertical size={14} aria-hidden="true" />
        </button>

        {/* Number / play */}
        <span
          className="tabular-nums text-right"
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: '11px',
            color: isPlaying ? 'var(--ht-accent)' : 'var(--ht-text-muted)',
            display: hovered ? 'none' : 'inline-block',
          }}
        >
          {String(index + 1).padStart(2, '0')}
        </span>
        <button
          type="button"
          onClick={() => onPlay(trackId)}
          aria-label={`Play ${title}`}
          className="focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--ht-focus)]"
          style={{
            display: hovered ? 'flex' : 'none',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--ht-text)',
          }}
        >
          <Play size={12} fill="currentColor" aria-hidden="true" />
        </button>

        {/* Cover */}
        <div
          aria-hidden="true"
          className="relative overflow-hidden"
          style={{ width: 40, height: 40 }}
        >
          {track?.artworkUrl ? (
            <img
              src={track.artworkUrl}
              alt=""
              className="absolute inset-0 w-full h-full object-cover"
              loading="lazy"
            />
          ) : (
            <span
              className="absolute inset-0 flex items-center justify-center"
              style={{ background: track?.accentColor ?? 'var(--ht-surface-sunk)' }}
            >
              <Music size={14} aria-hidden="true" style={{ color: 'var(--ht-paper)' }} />
            </span>
          )}
        </div>

        {/* Title + artist */}
        <div className="min-w-0">
          <p
            className="truncate"
            style={{
              fontFamily: 'var(--ht-font-display)',
              fontStyle: 'italic',
              fontSize: '16px',
              lineHeight: 1.2,
              color: 'var(--ht-text)',
            }}
          >
            {title}
          </p>
          <p
            className="truncate mt-0.5 uppercase"
            style={{
              fontFamily: 'var(--ht-font-mono)',
              fontSize: '10px',
              letterSpacing: '0.08em',
              color: 'var(--ht-text-muted)',
            }}
          >
            {artist}
          </p>
        </div>

        {/* Duration */}
        <span
          className="justify-self-end tabular-nums"
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: '11px',
            color: 'var(--ht-text-muted)',
          }}
        >
          {duration}
        </span>

        {/* Menu */}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setShowMenu((v) => !v)}
            aria-label="Track options"
            className="transition-opacity"
            style={{
              opacity: hovered ? 1 : 0,
              color: 'var(--ht-text-muted)',
            }}
          >
            <MoreHorizontal size={14} aria-hidden="true" />
          </button>
          {showMenu && (
            <div
              className="absolute right-0 top-7 z-30 min-w-[140px]"
              role="menu"
              style={{
                background: 'var(--ht-surface)',
                border: '1px solid var(--ht-rule-strong)',
                boxShadow: '4px 4px 0 var(--ht-rule-strong)',
              }}
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setShowMenu(false);
                  onRemove(trackId);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-left"
                style={{
                  fontFamily: 'var(--ht-font-mono)',
                  fontSize: '11px',
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: 'var(--ht-hot-coral)',
                }}
              >
                <Trash2 size={12} aria-hidden="true" />
                Remove
              </button>
            </div>
          )}
        </div>
      </div>
    </li>
  );
}

// ── Delete confirmation (inline editorial card) ──────────────────────────────

interface DeleteConfirmProps {
  playlistName: string;
  onConfirm: () => void;
  onCancel: () => void;
}

function DeleteConfirm({ playlistName, onConfirm, onCancel }: DeleteConfirmProps): ReactNode {
  return (
    <motion.section
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.16, 1.04, 0.32, 1.02] }}
      role="alertdialog"
      aria-modal="true"
      aria-label="Confirm playlist deletion"
      className="mx-4 sm:mx-6 md:mx-8 mb-6 p-5"
      style={{
        background: 'var(--ht-surface-lift)',
        border: '1px solid var(--ht-hot-coral)',
        boxShadow: '4px 4px 0 var(--ht-rule-strong)',
      }}
    >
      <p
        className="uppercase mb-2"
        style={{
          fontFamily: 'var(--ht-font-mono)',
          fontSize: '10px',
          letterSpacing: '0.12em',
          color: 'var(--ht-hot-coral)',
        }}
      >
        Delete playlist?
      </p>
      <p
        className="mb-4"
        style={{
          fontFamily: 'var(--ht-font-display)',
          fontStyle: 'italic',
          fontSize: '22px',
          color: 'var(--ht-text)',
        }}
      >
        &ldquo;{playlistName}&rdquo; will be gone forever.
      </p>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={onConfirm}
          data-testid="confirm-delete-playlist"
          className="inline-flex items-center gap-2 px-4 py-2 uppercase"
          style={{
            background: 'var(--ht-hot-coral)',
            color: 'var(--ht-paper)',
            fontFamily: 'var(--ht-font-mono)',
            fontSize: '11px',
            letterSpacing: '0.12em',
          }}
        >
          <Trash2 size={12} aria-hidden="true" />
          Delete
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center px-3 py-2 uppercase"
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: '11px',
            letterSpacing: '0.12em',
            color: 'var(--ht-text-muted)',
          }}
        >
          Cancel
        </button>
      </div>
    </motion.section>
  );
}

// ── AI Suggestions strip ─────────────────────────────────────────────────────

function AISuggestions({
  playlistId,
  existingIds,
}: {
  playlistId: string;
  existingIds: string[];
}): ReactNode {
  const tracksCache = useLibraryStore((s) => s.tracksCache);
  const addToPlaylist = useLibraryStore((s) => s.addToPlaylist);
  const pushToast = useUIStore((s) => s.pushToast);

  // Pull 3 candidate tracks from the cache that aren't already in this playlist.
  const candidates: Array<{
    id: string;
    title: string;
    artist: string;
    artwork?: string;
    accent?: string;
  }> = [];
  const seen = new Set(existingIds);
  for (const t of tracksCache.values()) {
    if (seen.has(t.id)) continue;
    candidates.push({
      id: t.id,
      title: t.title,
      artist: t.artist,
      artwork: t.artworkUrl,
      accent: t.accentColor,
    });
    if (candidates.length >= 5) break;
  }

  if (candidates.length === 0) return null;

  return (
    <section
      aria-label="AI suggestions"
      className="px-4 sm:px-6 md:px-8 mt-10 mb-4"
      data-testid="ai-suggestions"
    >
      <div
        className="flex items-center gap-2 mb-3 pb-2 border-b"
        style={{ borderColor: 'var(--ht-acid-lime)' }}
      >
        <Sparkles size={12} aria-hidden="true" style={{ color: 'var(--ht-acid-lime)' }} />
        <p
          className="uppercase"
          style={{
            fontFamily: 'var(--ht-font-machine)',
            fontSize: '11px',
            letterSpacing: '0.14em',
            color: 'var(--ht-acid-lime)',
          }}
        >
          The DJ suggests
        </p>
      </div>
      <ul
        className="grid gap-3"
        style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}
      >
        {candidates.map((c) => (
          <li key={c.id}>
            <div
              className="flex items-center gap-3 p-2 transition-colors"
              style={{
                background: 'var(--ht-surface-lift)',
                border: '1px solid var(--ht-rule)',
              }}
            >
              <div
                className="relative overflow-hidden flex-shrink-0"
                style={{ width: 44, height: 44 }}
              >
                {c.artwork ? (
                  <img
                    src={c.artwork}
                    alt=""
                    className="absolute inset-0 w-full h-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 flex items-center justify-center"
                    style={{ background: c.accent ?? 'var(--ht-surface-sunk)' }}
                  >
                    <Music size={14} aria-hidden="true" style={{ color: 'var(--ht-paper)' }} />
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p
                  className="truncate"
                  style={{
                    fontFamily: 'var(--ht-font-display)',
                    fontStyle: 'italic',
                    fontSize: '14px',
                    color: 'var(--ht-text)',
                  }}
                >
                  {c.title}
                </p>
                <p
                  className="truncate mt-0.5 uppercase"
                  style={{
                    fontFamily: 'var(--ht-font-mono)',
                    fontSize: '10px',
                    letterSpacing: '0.08em',
                    color: 'var(--ht-text-muted)',
                  }}
                >
                  {c.artist}
                </p>
              </div>
              <button
                type="button"
                aria-label={`Add ${c.title} to playlist`}
                onClick={() => {
                  addToPlaylist(playlistId, c.id);
                  pushToast({ message: `Added ${c.title}`, tone: 'success' });
                }}
                className="flex-shrink-0 flex items-center justify-center transition-transform"
                style={{
                  width: 32,
                  height: 32,
                  background: 'var(--ht-acid-lime)',
                  color: 'var(--ht-ink)',
                }}
              >
                <Plus size={14} aria-hidden="true" />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

// ── Main Route ───────────────────────────────────────────────────────────────

export default function PlaylistDetailRoute(): ReactNode {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const pushToast = useUIStore((s) => s.pushToast);

  const htPlaylists = useLibraryStore((s) => s.htPlaylists);
  const renamePlaylist = useLibraryStore((s) => s.renamePlaylist);
  const deletePlaylist = useLibraryStore((s) => s.deletePlaylist);
  const removeFromPlaylist = useLibraryStore((s) => s.removeFromPlaylist);
  const reorderPlaylist = useLibraryStore((s) => s.reorderPlaylist);
  const tracksCache = useLibraryStore((s) => s.tracksCache);

  const playTrack = usePlayerStore((s) => s.playTrack);
  const currentTrack = usePlayerStore((s) => s.currentTrack);

  const playlist: HalftonePlaylist | undefined = htPlaylists.find((p) => p.id === id);

  const [editingName, setEditingName] = useState(false);
  const [nameValue, setNameValue] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [acceptedCover, setAcceptedCover] = useState<CoverProposal | null>(null);
  const [showAIPicker, setShowAIPicker] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const [localTrackIds, setLocalTrackIds] = useState<string[]>([]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: keyed on joined ids so unrelated mutations don't wipe drag state
  useEffect(() => {
    if (playlist) setLocalTrackIds(playlist.trackIds);
  }, [playlist?.trackIds.join(',')]);

  useEffect(() => {
    if (!showMenu) return;
    const handler = (e: MouseEvent): void => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [showMenu]);

  useEffect(() => {
    if (editingName) {
      nameInputRef.current?.focus();
      nameInputRef.current?.select();
    }
  }, [editingName]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function handleDragEnd(event: DragEndEvent): void {
    const { active, over } = event;
    if (!over || active.id === over.id || !playlist) return;
    const oldIdx = localTrackIds.indexOf(String(active.id));
    const newIdx = localTrackIds.indexOf(String(over.id));
    if (oldIdx === -1 || newIdx === -1) return;
    const reordered = arrayMove(localTrackIds, oldIdx, newIdx);
    setLocalTrackIds(reordered);
    reorderPlaylist(playlist.id, reordered);
  }

  function handleNameBlur(): void {
    const trimmed = nameValue.trim();
    if (!trimmed || !playlist) {
      setEditingName(false);
      return;
    }
    if (trimmed !== playlist.name) {
      renamePlaylist(playlist.id, trimmed);
      pushToast({ message: 'Playlist renamed', tone: 'success' });
    }
    setEditingName(false);
  }

  function handleDeleteConfirm(): void {
    if (!playlist) return;
    deletePlaylist(playlist.id);
    pushToast({ message: `${playlist.name} deleted`, tone: 'info' });
    navigate('/library');
  }

  function handleRemoveTrack(trackId: string): void {
    if (!playlist) return;
    removeFromPlaylist(playlist.id, trackId);
    setLocalTrackIds((ids) => ids.filter((tid) => tid !== trackId));
    pushToast({ message: 'Removed from playlist', tone: 'info' });
  }

  function trackFromCache(trackId: string): CatalogTrack | null {
    const t = tracksCache.get(trackId);
    if (!t?.sources[0]?.uri) return null;
    return {
      id: t.id,
      iaIdentifier: t.id,
      title: t.title,
      artist: t.artist,
      album: t.album,
      genre: t.genre ?? '',
      durationMs: t.durationMs,
      streamUrl: t.sources[0].uri,
      artworkUrl: t.artworkUrl ?? '',
      accentColor: t.accentColor,
    };
  }

  function handlePlayPlaylist(): void {
    const queue: CatalogTrack[] = [];
    for (const tid of localTrackIds) {
      const ct = trackFromCache(tid);
      if (ct) queue.push(ct);
    }
    const [head, ...rest] = queue;
    if (!head) {
      pushToast({ message: 'No playable tracks in this playlist yet.', tone: 'info' });
      return;
    }
    playTrack(head, { queue: rest });
    navigate('/now-playing');
  }

  function handleShufflePlaylist(): void {
    const queue: CatalogTrack[] = [];
    for (const tid of localTrackIds) {
      const ct = trackFromCache(tid);
      if (ct) queue.push(ct);
    }
    if (queue.length === 0) {
      pushToast({ message: 'No playable tracks in this playlist yet.', tone: 'info' });
      return;
    }
    // Fisher–Yates
    for (let i = queue.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = queue[i];
      const swap = queue[j];
      if (tmp && swap) {
        queue[i] = swap;
        queue[j] = tmp;
      }
    }
    const [head, ...rest] = queue;
    if (!head) return;
    playTrack(head, { queue: rest });
    navigate('/now-playing');
  }

  function handlePlayTrack(trackId: string): void {
    const ct = trackFromCache(trackId);
    if (!ct) {
      pushToast({ message: 'Track unavailable yet — open it via search.', tone: 'info' });
      return;
    }
    playTrack(ct);
    navigate('/now-playing');
  }

  function handleExport(): void {
    if (!playlist) return;
    const lines = [
      `# ${playlist.name}`,
      `# Exported ${new Date().toISOString()}`,
      ...localTrackIds.map((tid) => {
        const t = tracksCache.get(tid);
        return t ? `${t.artist}\t${t.title}\t${t.album}` : tid;
      }),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${playlist.name.replace(/\s+/g, '-')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast({ message: 'Exported as text', tone: 'success' });
  }

  function handleShare(): void {
    if (!playlist) return;
    const url = `${window.location.origin}/library/playlists/${playlist.id}`;
    if (navigator.share) {
      void navigator.share({ title: playlist.name, url });
      return;
    }
    void navigator.clipboard.writeText(url);
    pushToast({ message: 'Link copied', tone: 'success' });
  }

  // ── Not found ──────────────────────────────────────────────────────────────
  if (!playlist) {
    return (
      <div
        className="flex-1 flex flex-col items-center justify-center gap-6 px-6"
        style={{ background: 'var(--ht-surface)' }}
      >
        <p
          style={{
            fontFamily: 'var(--ht-font-display)',
            fontStyle: 'italic',
            fontSize: 'clamp(40px, 6vw, 72px)',
            color: 'var(--ht-text)',
          }}
        >
          Not found.
        </p>
        <p
          className="text-center max-w-md"
          style={{
            fontFamily: 'var(--ht-font-body)',
            fontSize: '15px',
            color: 'var(--ht-text-muted)',
          }}
        >
          The playlist you&rsquo;re looking for has been deleted or never existed.
        </p>
        <button
          type="button"
          onClick={() => navigate('/library')}
          className="inline-flex items-center gap-2 px-4 py-2 uppercase"
          style={{
            background: 'var(--ht-ink)',
            color: 'var(--ht-paper)',
            fontFamily: 'var(--ht-font-mono)',
            fontSize: '11px',
            letterSpacing: '0.12em',
          }}
        >
          <ChevronLeft size={12} aria-hidden="true" />
          Back to library
        </button>
      </div>
    );
  }

  const [bg, mid] = heroPalette(playlist.id);
  const totalDurationMs = localTrackIds.reduce((acc, tid) => {
    const t = tracksCache.get(tid);
    return acc + (t?.durationMs ?? 0);
  }, 0);

  return (
    <div className="flex-1 min-h-0 overflow-y-auto" style={{ background: 'var(--ht-surface)' }}>
      {/* HERO BAND ── full-bleed cover, ink-paper editorial */}
      <header
        className="relative"
        style={{
          background: `linear-gradient(180deg, ${bg}22 0%, var(--ht-surface) 100%)`,
          borderBottom: '1px solid var(--ht-rule)',
        }}
      >
        {/* Top utility bar */}
        <div className="flex items-center justify-between px-4 sm:px-6 md:px-8 pt-5">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Back to library"
            className="inline-flex items-center gap-1 uppercase"
            style={{
              fontFamily: 'var(--ht-font-mono)',
              fontSize: '10px',
              letterSpacing: '0.12em',
              color: 'var(--ht-text-muted)',
            }}
          >
            <ChevronLeft size={12} aria-hidden="true" />
            Library
          </button>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setShowMenu((v) => !v)}
              aria-label="Playlist options"
              className="p-1 transition-colors"
              style={{ color: 'var(--ht-text-muted)' }}
            >
              <MoreHorizontal size={18} aria-hidden="true" />
            </button>
            {showMenu && (
              <div
                className="absolute right-0 top-9 z-30 min-w-[180px]"
                role="menu"
                style={{
                  background: 'var(--ht-surface)',
                  border: '1px solid var(--ht-rule-strong)',
                  boxShadow: '4px 4px 0 var(--ht-rule-strong)',
                }}
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setShowMenu(false);
                    setNameValue(playlist.name);
                    setEditingName(true);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-left uppercase"
                  style={{
                    fontFamily: 'var(--ht-font-mono)',
                    fontSize: '10px',
                    letterSpacing: '0.12em',
                    color: 'var(--ht-text)',
                  }}
                >
                  Rename
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setShowMenu(false);
                    setShowAIPicker(true);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-left uppercase"
                  style={{
                    fontFamily: 'var(--ht-font-mono)',
                    fontSize: '10px',
                    letterSpacing: '0.12em',
                    color: 'var(--ht-text)',
                  }}
                  disabled={localTrackIds.length < 5}
                >
                  <Sparkles size={12} aria-hidden="true" />
                  AI cover & title
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setShowMenu(false);
                    handleExport();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-left uppercase"
                  style={{
                    fontFamily: 'var(--ht-font-mono)',
                    fontSize: '10px',
                    letterSpacing: '0.12em',
                    color: 'var(--ht-text)',
                  }}
                >
                  <Download size={12} aria-hidden="true" />
                  Export
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setShowMenu(false);
                    setShowDeleteConfirm(true);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-left uppercase"
                  style={{
                    fontFamily: 'var(--ht-font-mono)',
                    fontSize: '10px',
                    letterSpacing: '0.12em',
                    color: 'var(--ht-hot-coral)',
                  }}
                  data-testid="delete-playlist-btn"
                >
                  <Trash2 size={12} aria-hidden="true" />
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Hero layout: cover left, title right */}
        <div
          className="grid items-end gap-6 sm:gap-10 px-4 sm:px-6 md:px-8 pt-6 pb-8"
          style={{ gridTemplateColumns: 'minmax(140px, 220px) 1fr' }}
        >
          <div
            className="relative w-full overflow-hidden"
            style={{
              aspectRatio: '1 / 1',
              boxShadow: '6px 6px 0 var(--ht-ink)',
            }}
          >
            {acceptedCover?.kind === 'image' ? (
              <img
                src={acceptedCover.url}
                alt={`Cover for ${playlist.name}`}
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <HeroCoverProcedural bg={bg} mid={mid} />
            )}
          </div>

          <div className="min-w-0">
            <p
              className="uppercase mb-3"
              style={{
                fontFamily: 'var(--ht-font-mono)',
                fontSize: '10px',
                letterSpacing: '0.14em',
                color: 'var(--ht-caption)',
              }}
            >
              Halftone Playlist
            </p>

            {editingName ? (
              <input
                ref={nameInputRef}
                type="text"
                value={nameValue}
                onChange={(e) => setNameValue(e.target.value)}
                onBlur={handleNameBlur}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleNameBlur();
                  if (e.key === 'Escape') setEditingName(false);
                }}
                className="w-full bg-transparent border-0 focus:outline-none px-0 py-1"
                style={{
                  fontFamily: 'var(--ht-font-display)',
                  fontStyle: 'italic',
                  fontSize: 'clamp(36px, 6vw, 80px)',
                  lineHeight: 0.95,
                  letterSpacing: '-0.02em',
                  color: 'var(--ht-text)',
                  borderBottom: '1px solid var(--ht-rule-strong)',
                }}
                aria-label="Playlist name"
              />
            ) : (
              <button
                type="button"
                onClick={() => {
                  setNameValue(playlist.name);
                  setEditingName(true);
                }}
                className="block text-left w-full"
                aria-label={`Rename playlist: ${playlist.name}`}
              >
                <h1
                  className="leading-[0.88] tracking-[-0.02em] hover:opacity-80 transition-opacity"
                  style={{
                    fontFamily: 'var(--ht-font-display)',
                    fontStyle: 'italic',
                    fontSize: 'clamp(36px, 6vw, 80px)',
                    color: 'var(--ht-text)',
                  }}
                  data-testid="playlist-detail-name"
                >
                  {playlist.name}
                </h1>
              </button>
            )}

            <p
              className="mt-4 uppercase"
              style={{
                fontFamily: 'var(--ht-font-mono)',
                fontSize: '11px',
                letterSpacing: '0.12em',
                color: 'var(--ht-text-muted)',
              }}
            >
              {localTrackIds.length} {localTrackIds.length === 1 ? 'track' : 'tracks'}
              <span style={{ margin: '0 8px', color: 'var(--ht-rule-strong)' }}>·</span>
              {formatDuration(totalDurationMs / 1000)}
              <span style={{ margin: '0 8px', color: 'var(--ht-rule-strong)' }}>·</span>
              created {formatDateShort(playlist.createdAt)}
            </p>
          </div>
        </div>

        {/* Action row */}
        <div className="flex items-center gap-3 px-4 sm:px-6 md:px-8 pb-6 flex-wrap">
          <button
            type="button"
            onClick={handlePlayPlaylist}
            aria-label={`Play ${playlist.name}`}
            className="inline-flex items-center gap-2 px-5 py-3 uppercase transition-transform"
            style={{
              background: 'var(--ht-accent)',
              color: 'var(--ht-accent-text)',
              fontFamily: 'var(--ht-font-mono)',
              fontSize: '11px',
              letterSpacing: '0.14em',
              boxShadow: '4px 4px 0 var(--ht-ink)',
              transitionDuration: 'var(--ht-dur-micro)',
              transitionTimingFunction: 'var(--ht-ease-poster)',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.transform = 'translate(-2px, -2px)';
              (e.currentTarget as HTMLButtonElement).style.boxShadow = '6px 6px 0 var(--ht-ink)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.transform = 'translate(0, 0)';
              (e.currentTarget as HTMLButtonElement).style.boxShadow = '4px 4px 0 var(--ht-ink)';
            }}
            data-testid="play-playlist"
          >
            <Play size={14} fill="currentColor" aria-hidden="true" />
            Play
          </button>
          <button
            type="button"
            onClick={handleShufflePlaylist}
            aria-label="Shuffle playlist"
            className="inline-flex items-center gap-2 px-4 py-3 uppercase"
            style={{
              background: 'transparent',
              color: 'var(--ht-text)',
              fontFamily: 'var(--ht-font-mono)',
              fontSize: '11px',
              letterSpacing: '0.14em',
              border: '1px solid var(--ht-ink)',
            }}
          >
            <Shuffle size={14} aria-hidden="true" />
            Shuffle
          </button>
          <button
            type="button"
            aria-label="Like playlist"
            className="inline-flex items-center justify-center transition-colors"
            style={{
              width: 44,
              height: 44,
              color: 'var(--ht-text-muted)',
              border: '1px solid var(--ht-rule-strong)',
            }}
          >
            <Heart size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleShare}
            aria-label="Share playlist"
            className="inline-flex items-center justify-center"
            style={{
              width: 44,
              height: 44,
              color: 'var(--ht-text-muted)',
              border: '1px solid var(--ht-rule-strong)',
            }}
          >
            <Share size={16} aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* AI cover picker (toggleable) */}
      {localTrackIds.length >= 5 && showAIPicker && (
        <div className="px-4 sm:px-6 md:px-8 mt-6">
          <AICoverPicker
            tracks={localTrackIds.slice(0, 10).map((tid) => ({
              id: tid,
              title: tracksCache.get(tid)?.title ?? tid,
              artist: tracksCache.get(tid)?.artist ?? '',
            }))}
            initialTitle={playlist.name}
            onAccept={({ title, cover }: { title: string; cover: CoverProposal }) => {
              renamePlaylist(playlist.id, title);
              setAcceptedCover(cover);
              setShowAIPicker(false);
            }}
            onDismiss={() => setShowAIPicker(false)}
          />
        </div>
      )}

      {/* Delete confirm — inline editorial card */}
      {showDeleteConfirm && (
        <DeleteConfirm
          playlistName={playlist.name}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setShowDeleteConfirm(false)}
        />
      )}

      {/* TRACKS */}
      <section className="px-4 sm:px-6 md:px-8 mt-6 pb-12" aria-label="Playlist tracks">
        {localTrackIds.length === 0 ? (
          <div className="py-20 text-center">
            <p
              style={{
                fontFamily: 'var(--ht-font-display)',
                fontStyle: 'italic',
                fontSize: 'clamp(28px, 4vw, 44px)',
                color: 'var(--ht-text)',
              }}
            >
              Empty for now.
            </p>
            <p
              className="mt-3"
              style={{
                fontFamily: 'var(--ht-font-body)',
                fontSize: '15px',
                color: 'var(--ht-text-muted)',
              }}
            >
              Add tracks from search or ask the DJ to fill it out.
            </p>
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext items={localTrackIds} strategy={verticalListSortingStrategy}>
              <ul className="divide-y" style={{ borderColor: 'var(--ht-rule)' }}>
                {localTrackIds.map((trackId, i) => (
                  <SortableTrackRow
                    key={trackId}
                    trackId={trackId}
                    index={i}
                    onRemove={handleRemoveTrack}
                    onPlay={handlePlayTrack}
                    isPlaying={currentTrack?.id === trackId}
                  />
                ))}
              </ul>
            </SortableContext>
          </DndContext>
        )}
      </section>

      {/* AI suggestions */}
      <AISuggestions playlistId={playlist.id} existingIds={localTrackIds} />

      {/* Bottom spacer for player bar */}
      <div style={{ height: 80 }} aria-hidden="true" />
    </div>
  );
}
