/**
 * TrackCard — a standard square Home card.
 *
 * Spec ref: HALFTONE_SPEC.md §4.3 — "Hover any track card → reveals play
 * button + heart + add-to-playlist (120ms, var(--ht-ease-poster))".
 *
 * Composition:
 *  - Artwork (real cover or halftone-dot fallback).
 *  - Bottom info block: title (editorial italic body) + artist (mono caption).
 *  - Hover reveal: a single circular Risograph Orange play button + heart +
 *    add-to-playlist row in the bottom-right.
 *  - Context menu wired to right-click; the same menu is reachable via
 *    keyboard (Shift+F10 or contextmenu key — browser-native on every card).
 *  - "Now playing" affordance: when this is the current track, a hot-coral
 *    rule + a tiny live equalizer ride above the artwork.
 *
 * The whole card is a `<div role="group">` with three focusable affordances
 * inside (play, heart, more) so keyboard users can reach every action
 * without inheriting the bulk of a giant button.
 */
import { Heart, MoreHorizontal, Play } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLibraryStore } from '../../stores/libraryStore';
import type { CatalogTrack } from '../../stores/playerStore';
import { usePlayerStore } from '../../stores/playerStore';
import { useUIStore } from '../../stores/uiStore';
import { Artwork } from './Artwork';
import { CardContextMenu, type CardContextMenuItem } from './CardContextMenu';

export type TrackCardSize = 'standard' | 'large' | 'hero';

interface TrackCardProps {
  track: CatalogTrack;
  /** Tracks that should queue after this one when the user hits play. */
  queueAfter?: CatalogTrack[];
  size?: TrackCardSize;
  /** Mount-stagger index — used to delay the entrance animation per shelf row. */
  index?: number;
}

const SIZE_TOKENS: Record<
  TrackCardSize,
  { width: number; titleSize: number; captionSize: number; dotSize: number }
> = {
  standard: { width: 188, titleSize: 14, captionSize: 11, dotSize: 14 },
  large: { width: 260, titleSize: 16, captionSize: 11, dotSize: 18 },
  hero: { width: 396, titleSize: 22, captionSize: 12, dotSize: 24 },
};

export function TrackCard({
  track,
  queueAfter = [],
  size = 'standard',
  index = 0,
}: TrackCardProps) {
  const navigate = useNavigate();
  const playTrack = usePlayerStore((s) => s.playTrack);
  const addToQueue = usePlayerStore((s) => s.addTrackToQueue);
  const currentTrackId = usePlayerStore((s) => s.currentTrack?.id);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const isLiked = useLibraryStore((s) => s.likedIds.has(track.id));
  const likeTrack = useLibraryStore((s) => s.likeTrack);
  const unlikeTrack = useLibraryStore((s) => s.unlikeTrack);
  const playlists = useLibraryStore((s) => s.htPlaylists);
  const addToPlaylist = useLibraryStore((s) => s.addToPlaylist);
  const createPlaylist = useLibraryStore((s) => s.createPlaylist);
  const pushToast = useUIStore((s) => s.pushToast);

  const [hovered, setHovered] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState<{ x: number; y: number } | null>(null);

  const tokens = SIZE_TOKENS[size];
  const isCurrent = currentTrackId === track.id;
  const isCurrentlyPlaying = isCurrent && isPlaying;

  const handlePlay = useCallback(
    (e?: React.MouseEvent | React.KeyboardEvent): void => {
      e?.stopPropagation();
      playTrack(track, { queue: queueAfter });
    },
    [playTrack, track, queueAfter],
  );

  const handleCardClick = useCallback((): void => {
    if (isCurrent) {
      navigate('/now-playing');
    } else {
      handlePlay();
    }
  }, [isCurrent, navigate, handlePlay]);

  const handleHeart = useCallback(
    (e: React.MouseEvent): void => {
      e.stopPropagation();
      if (isLiked) {
        unlikeTrack(track.id);
        pushToast({ message: 'Removed from Liked', tone: 'info' });
      } else {
        likeTrack(track.id);
        pushToast({ message: 'Added to Liked', tone: 'success' });
      }
    },
    [isLiked, likeTrack, unlikeTrack, track.id, pushToast],
  );

  const handleContext = useCallback((e: React.MouseEvent): void => {
    e.preventDefault();
    e.stopPropagation();
    setMenuAnchor({ x: e.clientX, y: e.clientY });
  }, []);

  const handleMore = useCallback((e: React.MouseEvent): void => {
    e.stopPropagation();
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setMenuAnchor({ x: rect.right - 8, y: rect.bottom + 4 });
  }, []);

  // Build the context-menu items once per render.
  const menuItems = useMemo<CardContextMenuItem[]>(() => {
    const items: CardContextMenuItem[] = [
      {
        label: 'Add to queue',
        icon: 'queue',
        onSelect: () => {
          addToQueue(track);
          pushToast({ message: 'Added to queue', tone: 'success' });
        },
      },
      {
        label: isLiked ? 'Remove from Liked' : 'Save to Liked',
        icon: 'save',
        onSelect: () => {
          if (isLiked) {
            unlikeTrack(track.id);
            pushToast({ message: 'Removed from Liked', tone: 'info' });
          } else {
            likeTrack(track.id);
            pushToast({ message: 'Added to Liked', tone: 'success' });
          }
        },
      },
    ];

    // Up to 5 existing playlists, then a "New playlist…" item.
    const recent = playlists.slice(0, 5);
    for (const pl of recent) {
      items.push({
        label: `Add to "${pl.name}"`,
        icon: 'playlist',
        onSelect: () => {
          addToPlaylist(pl.id, track.id);
          pushToast({ message: `Added to "${pl.name}"`, tone: 'success' });
        },
        dividerAbove: pl === recent[0],
      });
    }
    items.push({
      label: 'New playlist from track',
      icon: 'playlist',
      onSelect: () => {
        void createPlaylist(track.title).then((id) => {
          addToPlaylist(id, track.id);
          pushToast({ message: `Saved as "${track.title}"`, tone: 'success' });
        });
      },
      dividerAbove: recent.length === 0,
    });

    items.push({
      label: 'Copy link',
      icon: 'share',
      onSelect: () => {
        const url = `${window.location.origin}/now-playing#${encodeURIComponent(track.id)}`;
        void navigator.clipboard?.writeText(url).then(
          () => pushToast({ message: 'Link copied', tone: 'success' }),
          () => pushToast({ message: 'Could not copy link', tone: 'error' }),
        );
      },
      dividerAbove: true,
    });

    return items;
  }, [
    isLiked,
    track,
    addToQueue,
    likeTrack,
    unlikeTrack,
    addToPlaylist,
    createPlaylist,
    pushToast,
    playlists,
  ]);

  return (
    <>
      <div
        onContextMenu={handleContext}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={(e) => {
          // Keep hover state if focus is moving to a child action.
          if (!(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node)) {
            setHovered(false);
          }
        }}
        style={{
          position: 'relative',
          width: tokens.width,
          flexShrink: 0,
          background: 'transparent',
          // staggered slide-in (40ms per card per spec)
          animation: 'card-mount 0.42s var(--ht-ease-poster) both',
          animationDelay: `${Math.min(index * 40, 320)}ms`,
        }}
      >
        {/* Artwork tile — click anywhere plays / navigates. */}
        <button
          type="button"
          onClick={handleCardClick}
          aria-label={
            isCurrent
              ? `Open Now Playing for ${track.title}`
              : `Play ${track.title} by ${track.artist}`
          }
          style={{
            position: 'relative',
            display: 'block',
            width: '100%',
            aspectRatio: '1 / 1',
            background: 'transparent',
            border: 'none',
            padding: 0,
            cursor: 'pointer',
            overflow: 'hidden',
            transition: 'transform 220ms var(--ht-ease-poster)',
            transform: hovered ? 'translateY(-2px)' : 'translateY(0)',
          }}
        >
          <Artwork
            src={track.artworkUrl}
            alt={`${track.album || track.title} cover`}
            accentColor={track.accentColor}
            dotSize={tokens.dotSize}
          />

          {/* Bottom rule that "lifts" the card on hover — editorial, not glow. */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              height: 2,
              background: isCurrentlyPlaying ? 'var(--ht-hot-coral)' : 'var(--ht-accent)',
              transform: `scaleX(${hovered || isCurrentlyPlaying ? 1 : 0})`,
              transformOrigin: 'left center',
              transition: 'transform 220ms var(--ht-ease-poster)',
            }}
          />

          {/* Hover overlay — soft ink gradient lifts the action buttons. */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(180deg, rgba(11,10,7,0) 40%, rgba(11,10,7,0.55) 100%)',
              opacity: hovered ? 1 : 0,
              transition: 'opacity 120ms var(--ht-ease-poster)',
              pointerEvents: 'none',
            }}
          />

          {/* "Now playing" mini-equalizer top-left, only when this is the current track. */}
          {isCurrentlyPlaying && (
            <div
              aria-label="Now playing"
              style={{
                position: 'absolute',
                top: 10,
                left: 10,
                display: 'flex',
                alignItems: 'flex-end',
                gap: 2,
                height: 12,
              }}
            >
              <span
                style={{
                  width: 2,
                  height: '100%',
                  background: 'var(--ht-hot-coral)',
                  transformOrigin: 'bottom center',
                  animation: 'mini-eq 0.9s ease-in-out infinite',
                }}
              />
              <span
                style={{
                  width: 2,
                  height: '100%',
                  background: 'var(--ht-hot-coral)',
                  transformOrigin: 'bottom center',
                  animation: 'mini-eq 0.9s ease-in-out 120ms infinite',
                }}
              />
              <span
                style={{
                  width: 2,
                  height: '100%',
                  background: 'var(--ht-hot-coral)',
                  transformOrigin: 'bottom center',
                  animation: 'mini-eq 0.9s ease-in-out 240ms infinite',
                }}
              />
            </div>
          )}

          {/* Hover-revealed play button — Risograph Orange disk, bottom-right. */}
          <div
            style={{
              position: 'absolute',
              right: 10,
              bottom: 10,
              opacity: hovered ? 1 : 0,
              transform: hovered ? 'translateY(0)' : 'translateY(8px)',
              transition:
                'opacity 120ms var(--ht-ease-poster), transform 120ms var(--ht-ease-poster)',
            }}
          >
            <span
              aria-hidden="true"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 38,
                height: 38,
                borderRadius: '50%',
                background: 'var(--ht-risograph-orange)',
                color: 'var(--ht-paper)',
                boxShadow: '0 6px 14px -6px rgba(11,10,7,0.55)',
              }}
            >
              <Play size={15} fill="currentColor" stroke="none" />
            </span>
          </div>
        </button>

        {/* Bottom info + secondary actions */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 8,
            paddingTop: 10,
          }}
        >
          <div style={{ minWidth: 0, flex: 1 }}>
            <p
              title={track.title}
              style={{
                margin: 0,
                fontFamily: 'var(--ht-font-display)',
                fontStyle: 'italic',
                fontSize: tokens.titleSize,
                lineHeight: 1.2,
                color: 'var(--ht-text)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                letterSpacing: '-0.01em',
              }}
            >
              {track.title}
            </p>
            <p
              title={track.artist}
              style={{
                margin: '4px 0 0',
                fontFamily: 'var(--ht-font-mono)',
                fontSize: tokens.captionSize,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: 'var(--ht-text-muted)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {track.artist}
            </p>
          </div>

          {/* Secondary actions — heart + more. Visible always on touch, fade in on hover for pointer. */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              opacity: hovered || isLiked ? 1 : 0,
              transition: 'opacity 120ms var(--ht-ease-poster)',
            }}
          >
            <button
              type="button"
              onClick={handleHeart}
              aria-label={isLiked ? `Unlike ${track.title}` : `Like ${track.title}`}
              aria-pressed={isLiked}
              style={{
                width: 28,
                height: 28,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                color: isLiked ? 'var(--ht-hot-coral)' : 'var(--ht-text-muted)',
                transition: 'color 120ms var(--ht-ease-poster)',
              }}
              onMouseEnter={(e) => {
                if (!isLiked)
                  (e.currentTarget as HTMLButtonElement).style.color = 'var(--ht-hot-coral)';
              }}
              onMouseLeave={(e) => {
                if (!isLiked)
                  (e.currentTarget as HTMLButtonElement).style.color = 'var(--ht-text-muted)';
              }}
            >
              <Heart size={15} fill={isLiked ? 'currentColor' : 'none'} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleMore}
              aria-label={`More actions for ${track.title}`}
              aria-haspopup="menu"
              style={{
                width: 28,
                height: 28,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--ht-text-muted)',
                transition: 'color 120ms var(--ht-ease-poster)',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.color = 'var(--ht-text)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.color = 'var(--ht-text-muted)';
              }}
            >
              <MoreHorizontal size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <CardContextMenu
        open={menuAnchor !== null}
        anchor={menuAnchor}
        items={menuItems}
        onClose={() => setMenuAnchor(null)}
        label={`${track.title} by ${track.artist}`}
      />
    </>
  );
}
