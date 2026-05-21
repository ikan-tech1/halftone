/**
 * Playlist detail route — /library/playlists/:id
 *
 * Features:
 * - Real data from IDB-backed Zustand store
 * - Edit-in-place playlist name
 * - Delete playlist (3-dot menu → confirmation)
 * - Drag-and-drop track reorder via @dnd-kit
 * - Remove track from playlist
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
import { ChevronLeft, GripVertical, MoreHorizontal, Play, Shuffle, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AICoverPicker } from '../../components/playlist/AICoverPicker';
import type { HalftonePlaylist } from '../../stores/libraryStore';
import { useLibraryStore } from '../../stores/libraryStore';
import type { CatalogTrack } from '../../stores/playerStore';
import { usePlayerStore } from '../../stores/playerStore';
import { useUIStore } from '../../stores/uiStore';
import type { CoverProposal } from '../../utils/use-ai-playlist';

// ── Sortable track row ──────────────────────────────────────────────────────

interface SortableTrackRowProps {
  trackId: string;
  index: number;
  playlistId: string;
  onRemove: (trackId: string) => void;
}

function SortableTrackRow({ trackId, index, playlistId, onRemove }: SortableTrackRowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: trackId,
  });

  const tracksCache = useLibraryStore((s) => s.tracksCache);
  const track = tracksCache.get(trackId);
  const playTrack = usePlayerStore((s) => s.playTrack);
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu on outside click
  useEffect(() => {
    if (!showMenu) return;
    const handler = (e: MouseEvent) => {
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
    opacity: isDragging ? 0.4 : 1,
    zIndex: isDragging ? 999 : undefined,
  };

  const title = track?.title ?? trackId;
  const artist = track?.artist ?? '—';
  const durationMs = track?.durationMs;
  const formattedDuration = durationMs
    ? `${Math.floor(durationMs / 60000)}:${String(Math.floor((durationMs % 60000) / 1000)).padStart(2, '0')}`
    : '—';

  return (
    <div
      ref={setNodeRef}
      style={{
        ...style,
        display: 'grid',
        gridTemplateColumns: '1.5rem 2rem 1fr auto auto',
        gap: '0.75rem',
        alignItems: 'center',
        padding: '0.625rem 0.5rem',
        margin: '0 -0.5rem',
      }}
      className="group w-full hover:bg-[var(--bg-inset)] transition-colors"
      data-testid={`track-row-${trackId}`}
    >
      {/* Drag handle */}
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label="Drag to reorder"
        className="text-[var(--text-tertiary)] opacity-0 group-hover:opacity-100 cursor-grab active:cursor-grabbing touch-none"
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <GripVertical size={14} aria-hidden="true" />
      </button>

      {/* Track number / play button */}
      <span
        className="ht-mono text-[var(--text-tertiary)] text-center group-hover:hidden"
        style={{ fontSize: '11px' }}
      >
        {index + 1}
      </span>
      <button
        type="button"
        className="hidden group-hover:flex items-center justify-center"
        aria-label={`Play ${track?.title ?? trackId}`}
        onClick={() => {
          if (track) {
            playTrack(track as unknown as CatalogTrack);
            navigate('/now-playing');
          }
        }}
      >
        <Play size={11} fill="currentColor" className="text-[var(--text-primary)]" />
      </button>

      {/* Title / artist */}
      <div className="min-w-0">
        <p
          className="truncate text-[var(--text-primary)] font-medium"
          style={{ fontFamily: 'var(--font-body)', fontSize: '14px' }}
        >
          {title}
        </p>
        <p className="ht-mono text-[var(--text-tertiary)] mt-0.5" style={{ fontSize: '11px' }}>
          {artist}
        </p>
      </div>

      {/* Duration */}
      <span className="ht-mono text-[var(--text-tertiary)]" style={{ fontSize: '11px' }}>
        {formattedDuration}
      </span>

      {/* 3-dot menu */}
      <div className="relative" ref={menuRef}>
        <button
          type="button"
          onClick={() => setShowMenu((v) => !v)}
          aria-label="Track options"
          className="opacity-0 group-hover:opacity-100 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors p-1"
        >
          <MoreHorizontal size={14} aria-hidden="true" />
        </button>
        {showMenu && (
          <div
            className="absolute right-0 top-7 z-30 border border-[var(--border-strong)] bg-[var(--bg)] shadow-lg min-w-[140px]"
            role="menu"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setShowMenu(false);
                onRemove(trackId);
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-[var(--ht-hot-coral)] hover:bg-[var(--bg-inset)] text-left"
              style={{ fontFamily: 'var(--font-body)', fontSize: '13px' }}
            >
              <Trash2 size={13} aria-hidden="true" />
              Remove
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Delete confirmation ──────────────────────────────────────────────────────

interface DeleteConfirmProps {
  playlistName: string;
  onConfirm: () => void;
  onCancel: () => void;
}

function DeleteConfirm({ playlistName, onConfirm, onCancel }: DeleteConfirmProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Delete playlist confirmation"
    >
      <div
        className="absolute inset-0 bg-[var(--ink)] opacity-60"
        onClick={onCancel}
        aria-hidden="true"
      />
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.2, ease: [0.16, 1.04, 0.32, 1.02] }}
        className="relative w-full max-w-sm bg-[var(--bg)] border border-[var(--border-strong)] p-6 z-10"
      >
        <h2
          className="font-display italic text-[var(--text-primary)] mb-2"
          style={{ fontSize: '20px' }}
        >
          Delete playlist?
        </h2>
        <p
          className="text-[var(--text-secondary)] mb-5"
          style={{ fontSize: '13px', fontFamily: 'var(--font-body)' }}
        >
          &ldquo;{playlistName}&rdquo; will be gone forever. This cannot be undone.
        </p>
        <div className="flex gap-3 justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 border border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            style={{ fontFamily: 'var(--font-body)', fontSize: '13px' }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 bg-[var(--ht-hot-coral)] text-[var(--paper)] font-semibold"
            style={{ fontFamily: 'var(--font-body)', fontSize: '13px' }}
            data-testid="confirm-delete-playlist"
          >
            Delete
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// ── Main Route ──────────────────────────────────────────────────────────────

export default function PlaylistDetailRoute() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const pushToast = useUIStore((s) => s.pushToast);

  const htPlaylists = useLibraryStore((s) => s.htPlaylists);
  const renamePlaylist = useLibraryStore((s) => s.renamePlaylist);
  const deletePlaylist = useLibraryStore((s) => s.deletePlaylist);
  const removeFromPlaylist = useLibraryStore((s) => s.removeFromPlaylist);
  const reorderPlaylist = useLibraryStore((s) => s.reorderPlaylist);

  const playlist: HalftonePlaylist | undefined = htPlaylists.find((p) => p.id === id);

  // Local state for in-place editing
  const [editingName, setEditingName] = useState(false);
  const [nameValue, setNameValue] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [acceptedCover, setAcceptedCover] = useState<CoverProposal | null>(null);
  const [showAIPicker, setShowAIPicker] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  // Track ids for drag ordering (local copy so DnD is immediate)
  const [localTrackIds, setLocalTrackIds] = useState<string[]>([]);

  // Sync local track ids when playlist changes
  useEffect(() => {
    if (playlist) {
      setLocalTrackIds(playlist.trackIds);
    }
  }, [playlist?.trackIds.join(',')]);

  // Close 3-dot menu on outside click
  useEffect(() => {
    if (!showMenu) return;
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [showMenu]);

  // Focus input when entering edit mode
  useEffect(() => {
    if (editingName) {
      nameInputRef.current?.focus();
      nameInputRef.current?.select();
    }
  }, [editingName]);

  // DnD sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id || !playlist) return;
    const oldIdx = localTrackIds.indexOf(String(active.id));
    const newIdx = localTrackIds.indexOf(String(over.id));
    if (oldIdx === -1 || newIdx === -1) return;
    const reordered = arrayMove(localTrackIds, oldIdx, newIdx);
    setLocalTrackIds(reordered);
    reorderPlaylist(playlist.id, reordered);
  }

  function handleNameBlur() {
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

  function handleDeleteConfirm() {
    if (!playlist) return;
    deletePlaylist(playlist.id);
    pushToast({ message: `"${playlist.name}" deleted`, tone: 'info' });
    navigate('/library');
  }

  function handleRemoveTrack(trackId: string) {
    if (!playlist) return;
    removeFromPlaylist(playlist.id, trackId);
    setLocalTrackIds((ids) => ids.filter((id) => id !== trackId));
    pushToast({ message: 'Removed from playlist', tone: 'info' });
  }

  // Not found
  if (!playlist) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-4 bg-[var(--bg)]">
        <p
          className="font-display italic text-[var(--text-secondary)]"
          style={{ fontSize: '22px' }}
        >
          Playlist not found.
        </p>
        <button
          type="button"
          onClick={() => navigate('/library')}
          className="px-4 py-2 border border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}
        >
          Back to Library
        </button>
      </div>
    );
  }

  const heroBg =
    acceptedCover?.kind === 'procedural'
      ? `linear-gradient(135deg, ${acceptedCover.palette[0]}, ${acceptedCover.palette[1]})`
      : 'linear-gradient(135deg, #1E3FFF, #3B0F4A)';

  const aiTracks = localTrackIds.slice(0, 10).map((id) => ({
    id,
    title: id,
    artist: '',
  }));

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-[var(--bg)]">
      {/* Hero */}
      <div
        className="relative px-4 md:px-6 pt-6 pb-8"
        style={{ background: 'linear-gradient(180deg, #1E3FFF22 0%, transparent 100%)' }}
      >
        {/* Top bar: back + 3-dot menu */}
        <div className="flex items-center justify-between mb-6">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex items-center gap-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            aria-label="Go back to library"
            style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}
          >
            <ChevronLeft size={14} aria-hidden="true" />
            Library
          </button>

          {/* 3-dot menu */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setShowMenu((v) => !v)}
              aria-label="Playlist options"
              className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors p-1"
            >
              <MoreHorizontal size={18} aria-hidden="true" />
            </button>
            {showMenu && (
              <div
                className="absolute right-0 top-8 z-30 border border-[var(--border-strong)] bg-[var(--bg)] shadow-lg min-w-[160px]"
                role="menu"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setShowMenu(false);
                    setNameValue(playlist.name);
                    setEditingName(true);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-[var(--text-primary)] hover:bg-[var(--bg-inset)] text-left"
                  style={{ fontFamily: 'var(--font-body)', fontSize: '13px' }}
                >
                  Rename
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setShowMenu(false);
                    setShowDeleteConfirm(true);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-[var(--ht-hot-coral)] hover:bg-[var(--bg-inset)] text-left"
                  style={{ fontFamily: 'var(--font-body)', fontSize: '13px' }}
                  data-testid="delete-playlist-btn"
                >
                  <Trash2 size={13} aria-hidden="true" />
                  Delete playlist
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Cover art */}
        {acceptedCover?.kind === 'image' ? (
          <img
            src={acceptedCover.url}
            alt={`Cover for ${playlist.name}`}
            className="w-24 h-24 mb-4 object-cover"
          />
        ) : (
          <div
            className="w-24 h-24 mb-4"
            style={{
              background: heroBg,
              backgroundImage:
                'radial-gradient(circle, rgba(244,239,230,0.15) 1px, transparent 1px)',
              backgroundSize: '16px 16px',
            }}
            aria-hidden="true"
          />
        )}

        {/* Playlist name — click to edit */}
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
            className="w-full bg-transparent border-b border-[var(--text-primary)] text-[var(--text-primary)] focus:outline-none mb-1"
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: '24px',
              letterSpacing: '-0.02em',
              fontWeight: 700,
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
            className="block text-left w-full text-[var(--text-primary)] mb-1 group"
            aria-label={`Rename playlist: ${playlist.name}`}
            title="Click to rename"
          >
            <h1
              className="font-bold group-hover:opacity-70 transition-opacity"
              style={{ fontFamily: 'var(--font-body)', fontSize: '24px', letterSpacing: '-0.02em' }}
              data-testid="playlist-detail-name"
            >
              {playlist.name}
            </h1>
          </button>
        )}

        <p className="ht-mono text-[var(--text-tertiary)]" style={{ fontSize: '11px' }}>
          {localTrackIds.length} {localTrackIds.length === 1 ? 'track' : 'tracks'} · Halftone
          playlist
        </p>

        <div className="flex gap-3 mt-5">
          <button
            type="button"
            className="flex items-center gap-2 px-5 py-2.5 bg-[var(--text-primary)] text-[var(--bg)] font-semibold"
            aria-label={`Play playlist: ${playlist.name}`}
            style={{ fontFamily: 'var(--font-body)', fontSize: '13px' }}
          >
            <Play size={13} fill="currentColor" aria-hidden="true" />
            Play
          </button>
          <button
            type="button"
            className="flex items-center gap-2 px-5 py-2.5 border border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--text-primary)] transition-colors font-semibold"
            aria-label="Shuffle playlist"
            style={{ fontFamily: 'var(--font-body)', fontSize: '13px' }}
          >
            <Shuffle size={13} aria-hidden="true" />
            Shuffle
          </button>
        </div>
      </div>

      {/* AI cover picker (when there are 5+ tracks) */}
      {localTrackIds.length >= 5 && showAIPicker && (
        <div className="px-4 md:px-6 mt-2 mb-8">
          <AICoverPicker
            tracks={aiTracks}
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

      {/* Track list with DnD */}
      <div className="px-4 md:px-6 pb-32">
        {localTrackIds.length === 0 ? (
          <div className="flex flex-col items-center justify-center pt-16 text-center">
            <p
              className="font-display italic text-[var(--text-secondary)]"
              style={{ fontSize: '18px' }}
            >
              No tracks yet.
            </p>
            <p
              className="text-[var(--text-tertiary)] mt-2"
              style={{ fontSize: '13px', fontFamily: 'var(--font-body)' }}
            >
              Add tracks from Search or the DJ.
            </p>
          </div>
        ) : (
          <>
            {/* Column header */}
            <div
              className="grid items-center border-b border-[var(--border)] pb-2 mb-2"
              style={{
                gridTemplateColumns: '1.5rem 2rem 1fr auto auto',
                gap: '0.75rem',
                padding: '0 0.5rem',
              }}
            >
              <span />
              <span
                className="ht-mono text-[var(--text-tertiary)] text-center"
                style={{ fontSize: '11px' }}
              >
                #
              </span>
              <span className="ht-mono text-[var(--text-tertiary)]" style={{ fontSize: '11px' }}>
                Title
              </span>
              <span className="ht-mono text-[var(--text-tertiary)]" style={{ fontSize: '11px' }}>
                Time
              </span>
              <span className="sr-only">Actions</span>
            </div>

            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext items={localTrackIds} strategy={verticalListSortingStrategy}>
                <ul className="divide-y divide-[var(--border)]">
                  {localTrackIds.map((trackId, i) => (
                    <motion.li
                      key={trackId}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04, duration: 0.38 }}
                    >
                      <SortableTrackRow
                        trackId={trackId}
                        index={i}
                        playlistId={playlist.id}
                        onRemove={handleRemoveTrack}
                      />
                    </motion.li>
                  ))}
                </ul>
              </SortableContext>
            </DndContext>
          </>
        )}
      </div>

      {/* Delete confirmation modal */}
      {showDeleteConfirm && (
        <DeleteConfirm
          playlistName={playlist.name}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setShowDeleteConfirm(false)}
        />
      )}
    </div>
  );
}
