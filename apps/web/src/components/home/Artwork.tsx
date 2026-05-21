/**
 * Artwork — a square album-art tile with halftone-dot fallback.
 *
 * Behavior:
 *  - Lazy-loads the real album art with `loading="lazy"` + `decoding="async"`.
 *  - If `artworkUrl` is missing OR the image fails to load, renders a
 *    halftone-dot field tinted by the track's accent color (deterministic
 *    fallback so every shelf still feels intentional, never a broken icon).
 *  - The dot field is a real radial-gradient texture (matches `.ht-dot-field`
 *    but with adjustable size + opacity so we can tune per-card scale).
 *
 * Spec refs: HALFTONE_SPEC.md §4.3 (imagery rules) + §3.4 (color stack).
 */
import { useState } from 'react';

interface ArtworkProps {
  src?: string | undefined;
  alt: string;
  accentColor?: string | undefined;
  /** Dot field size in px — larger cards use larger dots so the pattern reads. */
  dotSize?: number;
  /** Optional className passthrough so callers can layer effects. */
  className?: string;
  /** Optional inline style passthrough — for aspect-ratio / sizing overrides. */
  style?: React.CSSProperties;
}

/** Deterministic palette pick from the 8 named hues, seeded by a tiny string hash. */
const FALLBACK_PALETTE = [
  'var(--ht-risograph-orange)',
  'var(--ht-cobalt)',
  'var(--ht-bruise)',
  'var(--ht-ochre)',
  'var(--ht-hot-coral)',
] as const;

function pickFallback(seed: string): string {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
  return FALLBACK_PALETTE[Math.abs(h) % FALLBACK_PALETTE.length] ?? 'var(--ht-cobalt)';
}

export function Artwork({ src, alt, accentColor, dotSize = 14, className, style }: ArtworkProps) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(src) && !failed;
  const tint = accentColor ?? pickFallback(alt);

  return (
    <div
      className={className}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        background: showImage ? 'var(--ht-surface-sunk)' : tint,
        ...style,
      }}
      aria-hidden={false}
    >
      {showImage ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
          }}
        />
      ) : (
        // Halftone-dot fallback — accent-tinted ground + ink dots above.
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'radial-gradient(circle, rgba(11, 10, 7, 0.18) 1.4px, transparent 1.4px)',
            backgroundSize: `${dotSize}px ${dotSize}px`,
            mixBlendMode: 'multiply',
          }}
        />
      )}
    </div>
  );
}
