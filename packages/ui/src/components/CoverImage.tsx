/**
 * `CoverImage` — album art with the halftone-fade-in skeleton.
 *
 * Per §10.11 loading rule: "Loading is a slow halftone-dot fade-in of the
 * cover, then the rest." When the image errors or is missing, we render a
 * 2-color riso poster placeholder (currently a flat color block in the
 * track's accent — Team 5's MERT-conditioned Flux generator fills the void
 * later).
 */

import { type CSSProperties, useState } from 'react';
import { cn } from '../utils/cn.ts';

export interface CoverImageProps {
  src?: string;
  /** REQUIRED: alt for screen readers. */
  alt: string;
  /** Pixel size. */
  size: number;
  /** Optional radius override. */
  radius?: 'sharp' | 'card';
  /** Override the fallback color (defaults to ochre on paper). */
  fallbackColor?: string;
  className?: string;
  style?: CSSProperties;
  /** Render larger than `size` to avoid blurry upscales — passes width to <img>. */
  intrinsicSize?: number;
}

export function CoverImage({
  src,
  alt,
  size,
  radius = 'sharp',
  fallbackColor,
  className,
  style,
  intrinsicSize,
}: CoverImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  const intrinsic = Math.max(size, intrinsicSize ?? size);
  const radiusValue = radius === 'card' ? 'var(--ht-radius-card)' : 'var(--ht-radius-sharp)';
  const fallback = fallbackColor ?? 'var(--ht-ochre)';

  return (
    <span
      className={cn('relative inline-block overflow-hidden align-bottom', className)}
      style={{
        width: size,
        height: size,
        borderRadius: radiusValue,
        background: fallback,
        ...style,
      }}
    >
      {(!loaded || errored) && (
        <span
          aria-hidden
          className="absolute inset-0 pointer-events-none"
          style={{
            background: fallback,
            backgroundImage:
              'radial-gradient(circle at 50% 50%, color-mix(in oklab, var(--ht-ink) 20%, transparent) 22%, transparent 26%)',
            backgroundSize: '14px 14px',
            opacity: errored ? 1 : 0.6,
            transition: 'opacity var(--ht-dur-standard) var(--ht-ease-poster)',
          }}
        />
      )}
      {src && !errored && (
        <img
          src={src}
          alt={alt}
          width={intrinsic}
          height={intrinsic}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setErrored(true)}
          className="block w-full h-full object-cover"
          style={{
            opacity: loaded ? 1 : 0,
            transition: 'opacity var(--ht-dur-hero) var(--ht-ease-poster)',
          }}
        />
      )}
    </span>
  );
}
