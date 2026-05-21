/**
 * `HalftoneMark` — the brand glyph + wordmark.
 *
 * Per DESIGN_MANIFESTO §1/§4: the typography is the brand. The "mark" is the
 * Halftone wordmark itself, set in PP Editorial New Italic. The glyph below
 * the wordmark is a halftone-dot field: nine dots, growing in size from
 * left to right, that doubles as the lossless badge.
 *
 * VISION §Name proposes a halftone glyph: "two interlocking lines that
 * double as a play button at one rotation, a waveform at another." We
 * surface both: the wordmark *is* the brand, the glyph is the lockup mark
 * used in app icons and lossless badges.
 */

import type { CSSProperties } from 'react';
import { cn } from '../utils/cn.ts';

export type HalftoneMarkVariant =
  /** Wordmark — Editorial italic "halftone". The default. */
  | 'wordmark'
  /** Glyph — nine halftone dots, growing. */
  | 'glyph'
  /** Lockup — glyph + wordmark side-by-side. */
  | 'lockup'
  /** App icon — glyph in a rounded square, accent fill. */
  | 'app-icon';

export interface HalftoneMarkProps {
  variant?: HalftoneMarkVariant;
  /** Pixel size — wordmark uses this for the font-size; glyph for width. */
  size?: number;
  /** Override the foreground color (defaults to current `--ht-text`). */
  color?: string;
  /** Override the accent for app-icon variant. */
  accent?: string;
  className?: string;
  style?: CSSProperties;
  /** Required for a11y when used decoratively-with-meaning. Pass null for purely decorative. */
  title?: string | null;
}

const WORDMARK_TITLE = 'halftone';

export function HalftoneMark({
  variant = 'wordmark',
  size = 32,
  color,
  accent,
  className,
  style,
  title = WORDMARK_TITLE,
}: HalftoneMarkProps) {
  if (variant === 'wordmark') {
    return (
      <span
        className={cn(className)}
        style={{
          fontFamily: 'var(--ht-font-display)',
          fontStyle: 'italic',
          fontWeight: 400,
          fontSize: size,
          lineHeight: 1,
          letterSpacing: '-0.04em',
          color: color ?? 'var(--ht-text)',
          ...style,
        }}
        aria-label={title ?? undefined}
        role={title ? 'img' : undefined}
      >
        halftone
      </span>
    );
  }

  if (variant === 'glyph') {
    return (
      <GlyphSvg
        size={size}
        color={color ?? 'currentColor'}
        title={title}
        className={className}
        style={style}
      />
    );
  }

  if (variant === 'app-icon') {
    return (
      <span
        className={cn(className)}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: size,
          height: size,
          background: accent ?? 'var(--ht-accent)',
          color: 'var(--ht-paper)',
          borderRadius: Math.round(size * 0.22),
          ...style,
        }}
        aria-label={title ?? undefined}
        role={title ? 'img' : undefined}
      >
        <GlyphSvg size={Math.round(size * 0.66)} color="currentColor" title={null} />
      </span>
    );
  }

  // lockup
  return (
    <span
      className={cn(className)}
      style={{
        display: 'inline-flex',
        alignItems: 'baseline',
        gap: Math.round(size * 0.4),
        color: color ?? 'var(--ht-text)',
        ...style,
      }}
      aria-label={title ?? undefined}
      role={title ? 'img' : undefined}
    >
      <GlyphSvg size={size} color="currentColor" title={null} />
      <span
        style={{
          fontFamily: 'var(--ht-font-display)',
          fontStyle: 'italic',
          fontWeight: 400,
          fontSize: size,
          lineHeight: 1,
          letterSpacing: '-0.04em',
        }}
      >
        halftone
      </span>
    </span>
  );
}

/**
 * `GlyphSvg` — the nine-dot halftone glyph.
 *
 * Nine circles laid out in a 3×3 grid; the diagonal row grows in radius
 * left→right, the corners stay small. Together the field reads as
 *  - a halftone dot pattern (the obvious referent)
 *  - a small waveform (the middle row's varying radii)
 *  - a play-button arrow (visually, the right-most column is a triangle of weights)
 */
function GlyphSvg({
  size,
  color,
  title,
  className,
  style,
}: {
  size: number;
  color: string;
  title: string | null;
  className?: string;
  style?: CSSProperties;
}) {
  // 3×3 grid; radii encode the gradient.
  const dots: Array<{ cx: number; cy: number; r: number }> = [
    // row 1
    { cx: 12, cy: 12, r: 2.4 },
    { cx: 32, cy: 12, r: 3.4 },
    { cx: 52, cy: 12, r: 4.6 },
    // row 2 (the waveform line)
    { cx: 12, cy: 32, r: 3.0 },
    { cx: 32, cy: 32, r: 5.4 },
    { cx: 52, cy: 32, r: 7.6 },
    // row 3
    { cx: 12, cy: 52, r: 2.4 },
    { cx: 32, cy: 52, r: 3.4 },
    { cx: 52, cy: 52, r: 4.6 },
  ];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      xmlns="http://www.w3.org/2000/svg"
      role={title ? 'img' : 'presentation'}
      aria-label={title ?? undefined}
      aria-hidden={title ? undefined : true}
      className={className}
      style={style}
    >
      {title && <title>{title}</title>}
      {dots.map((d) => (
        <circle key={`${d.cx}-${d.cy}`} cx={d.cx} cy={d.cy} r={d.r} fill={color} />
      ))}
    </svg>
  );
}

/**
 * `LosslessBadge` — a compact, monochromatic halftone glyph that signals the
 * current track's quality. Sizes well at 14-20px next to track titles.
 */
export interface LosslessBadgeProps {
  /** `lossless` (FLAC/ALAC) / `hi-res` (>16/44.1) / `lossy` (Opus 320 etc.). */
  quality: 'hi-res' | 'lossless' | 'lossy';
  size?: number;
  className?: string;
}

export function LosslessBadge({ quality, size = 16, className }: LosslessBadgeProps) {
  const colors: Record<LosslessBadgeProps['quality'], string> = {
    'hi-res': 'var(--ht-acid-lime)',
    lossless: 'var(--ht-cobalt)',
    lossy: 'var(--ht-text-muted)',
  };

  const labels: Record<LosslessBadgeProps['quality'], string> = {
    'hi-res': 'Hi-res lossless',
    lossless: 'Lossless',
    lossy: 'Lossy',
  };

  return (
    <span
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        color: colors[quality],
      }}
      aria-label={labels[quality]}
      title={labels[quality]}
    >
      <GlyphSvg size={size} color="currentColor" title={null} />
    </span>
  );
}
