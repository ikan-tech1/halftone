/**
 * `TrackRow` — a list-item track in Library, Search, Queue, Album.
 *
 * Per DESIGN_MANIFESTO §4: "Track titles are set like album-cover type, not
 * like list items. Even in a list view of 30 tracks. The first letter of the
 * title is `PP Editorial New Italic` at 28-32pt, mixed case. The rest are
 * Söhne at 17pt. The cards breathe."
 *
 * Layout (desktop): [index | cover | title-block | bpm/key | duration | menu]
 * Layout (mobile):  [cover | title-block | menu]
 *
 * The first letter of the title is rendered as a separate `<span>` with the
 * trackTitleFlourish style (Editorial italic). When the track is the active
 * one, PlayingBars replaces the row index.
 */

import type { ReactNode } from 'react';
import { LosslessBadge } from '../brand/HalftoneMark.tsx';
import { IconButton } from '../primitives/IconButton.tsx';
import type { TrackSummary } from '../types/index.ts';
import { cn } from '../utils/cn.ts';
import { CoverImage } from './CoverImage.tsx';
import { PlayingBars } from './PlayingBars.tsx';

export interface TrackRowProps {
  track: TrackSummary;
  /** 1-based index, shown left of the cover. Omit on mobile. */
  index?: number;
  /** Whether this track is the currently-playing one. */
  active?: boolean;
  /** Whether playback is actively running (drives the bars animation). */
  playing?: boolean;
  /** Show the index column. Default true for desktop, false for mobile. */
  showIndex?: boolean;
  /** Show the BPM/key column. Default false. */
  showTechnical?: boolean;
  /** Show the album column. Default true. */
  showAlbum?: boolean;
  /** Callbacks. */
  onPlay?: () => void;
  onLike?: () => void;
  onContextMenu?: () => void;
  /** Whether the track is liked. */
  liked?: boolean;
  /** Render slot replacing the menu button. */
  trailingAction?: ReactNode;
  className?: string;
}

function fmtDuration(sec?: number): string {
  if (!sec || sec < 0) return '—';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function TrackRow({
  track,
  index,
  active,
  playing,
  showIndex = true,
  showTechnical = false,
  showAlbum = true,
  onPlay,
  onLike,
  onContextMenu,
  liked,
  trailingAction,
  className,
}: TrackRowProps) {
  const firstLetter = track.title.charAt(0);
  const rest = track.title.slice(1);

  return (
    <div
      className={cn(
        'group grid items-center gap-4 py-2 px-3 rounded-sharp',
        'hover:bg-surface-sunk',
        active && 'bg-surface-sunk',
        'transition-colors duration-micro ease-confident',
        className,
      )}
      style={{
        gridTemplateColumns:
          showIndex && showTechnical && showAlbum
            ? '28px 56px minmax(0, 1.8fr) minmax(0, 1.4fr) 110px 56px 80px'
            : showIndex && showAlbum
              ? '28px 56px minmax(0, 1.8fr) minmax(0, 1.4fr) 56px 80px'
              : showAlbum
                ? '56px minmax(0, 1.8fr) minmax(0, 1.4fr) 56px 80px'
                : '56px minmax(0, 1fr) 56px 80px',
      }}
      data-active={active || undefined}
      onDoubleClick={onPlay}
    >
      {showIndex && (
        <div className="text-right">
          {active ? (
            <PlayingBars active={!!playing} size="sm" color="var(--ht-accent)" />
          ) : (
            <span className="font-mono text-caption text-text-muted tabular-nums group-hover:hidden">
              {index ?? ''}
            </span>
          )}
          {!active && (
            <button
              type="button"
              onClick={onPlay}
              aria-label={`Play ${track.title}`}
              className="hidden group-hover:inline-flex items-center justify-center text-text"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
                <path d="M3 2L11.5 7L3 12V2Z" fill="currentColor" />
              </svg>
            </button>
          )}
        </div>
      )}

      <CoverImage
        src={track.coverUrl}
        alt={`${track.albumName ?? track.title} cover`}
        size={48}
        radius="sharp"
      />

      <div className="min-w-0 flex flex-col gap-0.5">
        <div className="flex items-baseline gap-2 min-w-0">
          <span
            aria-hidden
            className={cn('font-display italic shrink-0', active ? 'text-accent' : 'text-text')}
            style={{ fontSize: 'var(--ht-size-subhero)', lineHeight: '1' }}
          >
            {firstLetter}
          </span>
          <span
            className={cn('font-body font-medium truncate', active ? 'text-text' : 'text-text')}
            style={{ fontSize: 'var(--ht-size-body)' }}
            title={track.title}
          >
            {rest}
          </span>
          {track.quality && <LosslessBadge quality={track.quality} size={14} />}
        </div>
        <span className="font-body text-body-sm text-text-muted truncate" title={track.artistName}>
          {track.artistName}
        </span>
      </div>

      {showAlbum && (
        <div className="font-body text-body-sm text-text-muted truncate" title={track.albumName}>
          {track.albumName ?? '—'}
        </div>
      )}

      {showTechnical && (
        <div className="flex items-center gap-2">
          {track.bpm && (
            <span className="font-mono text-caption text-text-muted tabular-nums">
              {Math.round(track.bpm)} BPM
            </span>
          )}
          {track.musicalKey && (
            <span className="font-mono text-caption text-caption">{track.musicalKey}</span>
          )}
        </div>
      )}

      <IconButton
        label={liked ? 'Unlike' : 'Like'}
        variant="ghost"
        size="sm"
        onClick={onLike}
        className={cn('opacity-0 group-hover:opacity-100', liked && 'opacity-100')}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
          <path
            d="M8 14s-5-3.2-5-7a3 3 0 0 1 5-2.3A3 3 0 0 1 13 7c0 3.8-5 7-5 7Z"
            fill={liked ? 'var(--ht-like)' : 'none'}
            stroke={liked ? 'var(--ht-like)' : 'currentColor'}
            strokeWidth="1.4"
          />
        </svg>
      </IconButton>

      <div className="flex items-center justify-end gap-2">
        <span className="font-mono text-caption text-text-muted tabular-nums">
          {fmtDuration(track.durationSec)}
        </span>
        {trailingAction ?? (
          <IconButton
            label="More actions"
            variant="ghost"
            size="sm"
            onClick={onContextMenu}
            className="opacity-0 group-hover:opacity-100"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
              <circle cx="2.5" cy="7" r="1.2" fill="currentColor" />
              <circle cx="7" cy="7" r="1.2" fill="currentColor" />
              <circle cx="11.5" cy="7" r="1.2" fill="currentColor" />
            </svg>
          </IconButton>
        )}
      </div>
    </div>
  );
}
