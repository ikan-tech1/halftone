/**
 * HeartButton — toggles like state for a track.
 *
 * Reads liked state synchronously from the in-memory likedIds Set.
 * Writes flush asynchronously to IDB via libraryStore.
 * Shows a toast confirmation on each toggle.
 *
 * Usage:
 *   <HeartButton trackId="abc123" track={track} />
 *   <HeartButton trackId="abc123" />  // minimal — just toggle, no cache
 */

import type { Track } from '@halftone/state';
import { Heart } from 'lucide-react';
import { useCallback } from 'react';
import { useLibraryStore } from '../../stores/libraryStore';
import { useUIStore } from '../../stores/uiStore';
import { cn } from '../../utils/cn';

interface HeartButtonProps {
  trackId: string;
  /** Providing the full track object caches it for the liked list display. */
  track?: Track;
  className?: string;
  size?: number;
  'data-testid'?: string;
}

export function HeartButton({
  trackId,
  track,
  className,
  size = 16,
  'data-testid': testId,
}: HeartButtonProps) {
  const isLiked = useLibraryStore((s) => s.isLiked(trackId));
  const likeTrack = useLibraryStore((s) => s.likeTrack);
  const unlikeTrack = useLibraryStore((s) => s.unlikeTrack);
  const addTrackToLibrary = useLibraryStore((s) => s.addTrackToLibrary);
  const pushToast = useUIStore((s) => s.pushToast);

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (isLiked) {
        unlikeTrack(trackId);
        pushToast({ message: 'Removed from likes', tone: 'info' });
      } else {
        // Cache track metadata if provided
        if (track) addTrackToLibrary(track);
        likeTrack(trackId);
        pushToast({ message: 'Liked', tone: 'success' });
      }
    },
    [isLiked, trackId, track, likeTrack, unlikeTrack, addTrackToLibrary, pushToast],
  );

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={isLiked ? 'Unlike' : 'Like'}
      aria-pressed={isLiked}
      data-testid={testId ?? `heart-btn-${trackId}`}
      className={cn(
        'transition-colors flex items-center justify-center',
        isLiked
          ? 'text-[var(--risograph-orange)]'
          : 'text-[var(--text-tertiary)] hover:text-[var(--risograph-orange)]',
        className,
      )}
    >
      <Heart
        size={size}
        fill={isLiked ? 'currentColor' : 'none'}
        strokeWidth={isLiked ? 0 : 2}
        aria-hidden="true"
        style={{
          transition: 'fill 0.15s ease, transform 0.15s ease',
          transform: isLiked ? 'scale(1.15)' : 'scale(1)',
        }}
      />
    </button>
  );
}
