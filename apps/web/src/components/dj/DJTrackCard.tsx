/**
 * DJTrackCard — track suggestion card inside a DJ message.
 *
 * HALFTONE_SPEC.md §4.7 — "track suggestion cards with real cover art —
 * NOT color blocks (each card: cover 56x56, title italic, artist mono,
 * play button on hover)".
 *
 * The hover affordance is a Risograph Orange play disc; the +Queue
 * action lives next to it. Both are keyboard-reachable.
 */

import { Play, Plus } from 'lucide-react';
import { useState } from 'react';
import type { CatalogTrack } from '../../stores/playerStore';

interface DJTrackCardProps {
  track: CatalogTrack;
  onPlay: (track: CatalogTrack) => void;
  onQueue: (track: CatalogTrack) => void;
}

export function DJTrackCard({ track, onPlay, onQueue }: DJTrackCardProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div
      className="group flex items-center gap-3 px-3 py-2.5 transition-colors"
      style={{
        background: 'var(--bg-surface)',
        border: '1px solid var(--border)',
        transitionDuration: '120ms',
        transitionTimingFunction: 'var(--ease-poster)',
      }}
    >
      {/* Cover — real artworkUrl, NEVER a color block */}
      <button
        type="button"
        onClick={() => onPlay(track)}
        className="relative w-14 h-14 flex-shrink-0 overflow-hidden focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
        style={{ background: 'var(--bg-inset)' }}
        aria-label={`Play ${track.title} by ${track.artist}`}
      >
        {track.artworkUrl && !imgFailed ? (
          <img
            src={track.artworkUrl}
            alt=""
            loading="lazy"
            decoding="async"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div
            className="w-full h-full flex items-center justify-center"
            style={{
              background: track.accentColor ?? 'var(--ink)',
              color: 'var(--paper)',
              fontFamily: 'var(--font-display)',
              fontStyle: 'italic',
              fontSize: '18px',
            }}
          >
            {track.title.charAt(0)}
          </div>
        )}
        <div
          className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
          style={{
            background: 'rgba(11, 10, 7, 0.45)',
            transitionDuration: '120ms',
          }}
        >
          <span
            className="flex items-center justify-center"
            style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              background: 'var(--risograph-orange)',
            }}
          >
            <Play size={12} fill="var(--paper)" color="var(--paper)" />
          </span>
        </div>
      </button>

      <div className="flex-1 min-w-0">
        <p
          className="italic truncate"
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '17px',
            lineHeight: 1.15,
            color: 'var(--text-primary)',
          }}
        >
          {track.title}
        </p>
        <p
          className="truncate mt-0.5"
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '11px',
            letterSpacing: '0.04em',
            color: 'var(--text-secondary)',
          }}
        >
          {track.artist}
        </p>
      </div>

      <div className="flex items-center gap-1 flex-shrink-0">
        <button
          type="button"
          onClick={() => onQueue(track)}
          className="inline-flex items-center justify-center w-8 h-8 transition-colors focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          style={{
            color: 'var(--text-secondary)',
            transitionDuration: '120ms',
          }}
          aria-label={`Add ${track.title} to queue`}
          title="Add to queue"
        >
          <Plus size={14} />
        </button>
      </div>
    </div>
  );
}
