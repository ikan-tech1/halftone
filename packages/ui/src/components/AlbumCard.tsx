/**
 * `AlbumCard` — cover-first card for Library / Home shelves / Search.
 *
 * Variants:
 *  - `default` — cover + title + artist (Söhne)
 *  - `hero` — break-the-grid variant with PP Editorial italic title cropped
 *  - `feature` — magazine-spread variant (large cover left, big text right)
 *
 * Per the manifesto: cover-as-page passes the screenshot test.
 */

import type { ReactNode } from 'react';
import { HeroMorph } from '../motion/HeroMorph.tsx';
import type { AlbumSummary } from '../types/index.ts';
import { cn } from '../utils/cn.ts';
import { CoverImage } from './CoverImage.tsx';

export type AlbumCardVariant = 'default' | 'hero' | 'feature';

export interface AlbumCardProps {
  album: AlbumSummary;
  variant?: AlbumCardVariant;
  /** Cover pixel size for `default`; ignored for `hero`/`feature`. */
  size?: number;
  /** Shared morph id (album → Now Playing). */
  morphId?: string;
  /** Click action. */
  onClick?: () => void;
  /** Slot below the title (e.g. badges, year). */
  caption?: ReactNode;
  className?: string;
}

export function AlbumCard({
  album,
  variant = 'default',
  size = 200,
  morphId,
  onClick,
  caption,
  className,
}: AlbumCardProps) {
  const cover = (
    <CoverImage
      src={album.coverUrl}
      alt={`${album.title} by ${album.artistName}`}
      size={variant === 'default' ? size : Math.max(size, 320)}
      radius="sharp"
    />
  );

  const morphedCover = morphId ? <HeroMorph morphId={morphId}>{cover}</HeroMorph> : cover;

  if (variant === 'default') {
    return (
      <button
        type="button"
        onClick={onClick}
        className={cn(
          'group block text-left',
          'transition-transform duration-micro ease-confident hover:-translate-y-0.5',
          className,
        )}
      >
        {morphedCover}
        <div className="mt-3 flex flex-col gap-1 max-w-full">
          <span
            className="font-body font-semibold text-text truncate block"
            style={{ fontSize: 'var(--ht-size-body)' }}
          >
            {album.title}
          </span>
          <span
            className="font-body text-text-muted truncate block"
            style={{ fontSize: 'var(--ht-size-body-sm)' }}
          >
            {album.artistName}
          </span>
          {caption}
        </div>
      </button>
    );
  }

  if (variant === 'hero') {
    return (
      <button
        type="button"
        onClick={onClick}
        className={cn('relative group block text-left overflow-visible', className)}
        style={{ minHeight: 380 }}
      >
        <div style={{ position: 'relative', display: 'inline-block' }}>{morphedCover}</div>
        <div
          className="absolute -bottom-4 left-0 right-0 pointer-events-none"
          style={{ transform: 'translateY(50%)' }}
        >
          <span
            className="font-display italic text-text leading-hero block"
            style={{
              fontSize: 'var(--ht-size-display)',
              letterSpacing: '-0.025em',
              // Crop off the left edge per the manifesto
              marginLeft: '-12px',
              mixBlendMode: 'multiply',
            }}
          >
            {album.title}
          </span>
          <span className="font-mono text-caption text-text-muted tracking-loose mt-2 block">
            {album.artistName.toUpperCase()}
            {album.year ? ` · ${album.year}` : ''}
          </span>
        </div>
      </button>
    );
  }

  // feature — magazine spread
  return (
    <article
      className={cn(
        'grid items-center gap-6 md:gap-12',
        'md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]',
        className,
      )}
    >
      <div className="relative">{morphedCover}</div>
      <div className="flex flex-col gap-3">
        <span className="font-mono text-caption uppercase tracking-loose text-caption">
          Album · {album.year ?? ''}
        </span>
        <h3
          className="font-display italic text-text leading-display"
          style={{ fontSize: 'var(--ht-size-hero)', letterSpacing: '-0.02em' }}
        >
          {album.title}
        </h3>
        <span className="font-body text-body-lg text-text">{album.artistName}</span>
        {caption}
        {onClick && (
          <button
            type="button"
            onClick={onClick}
            className="self-start mt-2 font-body font-medium text-body underline-offset-4 hover:underline text-accent"
          >
            Play album →
          </button>
        )}
      </div>
    </article>
  );
}
