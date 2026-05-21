/**
 * `ArtistCard` — square portrait card for Library / Search.
 *
 * The artist image is rendered as a circle by default (Halftone breaks from
 * Spotify's circle-not-square by allowing both; circle reads as portrait,
 * square reads as poster). Caption in Söhne; the name itself is body weight
 * — artist names break their own grid on detail pages, not list views.
 */

import type { CSSProperties } from 'react';
import type { ArtistSummary } from '../types/index.ts';
import { cn } from '../utils/cn.ts';
import { CoverImage } from './CoverImage.tsx';

export type ArtistCardShape = 'circle' | 'square';

export interface ArtistCardProps {
  artist: ArtistSummary;
  shape?: ArtistCardShape;
  size?: number;
  onClick?: () => void;
  className?: string;
  style?: CSSProperties;
}

export function ArtistCard({
  artist,
  shape = 'circle',
  size = 180,
  onClick,
  className,
  style,
}: ArtistCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'group block text-left',
        'transition-transform duration-micro ease-confident hover:-translate-y-0.5',
        className,
      )}
      style={style}
    >
      <span
        className="block overflow-hidden"
        style={{
          borderRadius: shape === 'circle' ? '50%' : 'var(--ht-radius-sharp)',
        }}
      >
        <CoverImage
          src={artist.imageUrl}
          alt={artist.name}
          size={size}
          radius="sharp"
          fallbackColor="var(--ht-bruise)"
        />
      </span>
      <div className="mt-3 flex flex-col gap-1 max-w-full">
        <span
          className="font-body font-semibold text-text truncate block"
          style={{ fontSize: 'var(--ht-size-body)' }}
        >
          {artist.name}
        </span>
        {artist.caption && (
          <span className="font-mono text-caption text-text-muted truncate block tracking-loose">
            {artist.caption}
          </span>
        )}
      </div>
    </button>
  );
}
