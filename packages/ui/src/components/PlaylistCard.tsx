/**
 * `PlaylistCard` — quilted 2×2 cover thumbnail or a single-cover variant
 * if the playlist has one defined. DJ-generated playlists carry an
 * Acid-Lime pill in the corner ("DJ").
 */

import type { PlaylistSummary } from '../types/index.ts';
import { cn } from '../utils/cn.ts';
import { CoverImage } from './CoverImage.tsx';

export interface PlaylistCardProps {
  playlist: PlaylistSummary;
  size?: number;
  onClick?: () => void;
  className?: string;
}

export function PlaylistCard({ playlist, size = 200, onClick, className }: PlaylistCardProps) {
  const covers = playlist.coverUrls?.slice(0, 4) ?? [];
  const half = Math.floor(size / 2);

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'group relative block text-left',
        'transition-transform duration-micro ease-confident hover:-translate-y-0.5',
        className,
      )}
    >
      {covers.length === 1 ? (
        <CoverImage src={covers[0]} alt={playlist.name} size={size} radius="sharp" />
      ) : (
        <div
          className="grid"
          style={{
            width: size,
            height: size,
            gridTemplateColumns: '1fr 1fr',
            background: 'var(--ht-surface-sunk)',
          }}
          aria-label={playlist.name}
        >
          {[0, 1, 2, 3].map((i) => (
            <CoverImage
              key={i}
              src={covers[i]}
              alt={`Cover ${i + 1} of ${playlist.name}`}
              size={half}
              radius="sharp"
            />
          ))}
        </div>
      )}
      {playlist.dj && (
        <span
          className="absolute top-2 left-2 px-2 py-0.5 font-machine text-micro uppercase tracking-loose"
          style={{
            background: 'var(--ht-acid-lime)',
            color: 'var(--ht-ink)',
            borderRadius: 'var(--ht-radius-sharp)',
          }}
        >
          DJ
        </span>
      )}
      <div className="mt-3 flex flex-col gap-1 max-w-full">
        <span
          className="font-body font-semibold text-text truncate block"
          style={{ fontSize: 'var(--ht-size-body)' }}
        >
          {playlist.name}
        </span>
        {playlist.caption && (
          <span className="font-mono text-caption text-text-muted truncate block tracking-loose">
            {playlist.caption}
          </span>
        )}
      </div>
    </button>
  );
}
