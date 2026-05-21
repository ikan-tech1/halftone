/**
 * `Skeleton` — placeholder for loading content.
 *
 * Per §10.11: "No 'v1.0 dot dot dot loading' spinners. Loading is a slow
 * halftone-dot fade-in of the cover, then the rest." The skeleton itself is
 * a riso-dot pattern that breathes; for the *cover-shaped* placeholder use
 * `Skeleton variant="cover"`.
 *
 * Reduced motion: dots are static.
 */

import type { CSSProperties } from 'react';
import { cn } from '../utils/cn.ts';

export type SkeletonVariant = 'text' | 'rect' | 'cover' | 'circle';

export interface SkeletonProps {
  variant?: SkeletonVariant;
  /** Width — number = px, string = any CSS length. */
  width?: number | string;
  /** Height — number = px, string = any CSS length. */
  height?: number | string;
  className?: string;
  style?: CSSProperties;
}

export function Skeleton({ variant = 'rect', width, height, className, style }: SkeletonProps) {
  const w = typeof width === 'number' ? `${width}px` : (width ?? '100%');
  const h =
    typeof height === 'number' ? `${height}px` : (height ?? (variant === 'text' ? '1em' : '100%'));

  const radius =
    variant === 'circle'
      ? '50%'
      : variant === 'cover'
        ? 'var(--ht-radius-card)'
        : 'var(--ht-radius-sharp)';

  return (
    <span
      aria-busy="true"
      aria-live="polite"
      className={cn('relative inline-block overflow-hidden', className)}
      style={{
        width: w,
        height: h,
        background: 'var(--ht-surface-sunk)',
        borderRadius: radius,
        backgroundImage:
          'radial-gradient(circle at 50% 50%, var(--ht-rule-strong) 18%, transparent 24%)',
        backgroundSize: '10px 10px',
        opacity: 0.55,
        animation: 'ht-breathe 2.4s ease-in-out infinite',
        ...style,
      }}
    >
      <style>{`@keyframes ht-breathe { 0%, 100% { opacity: .35 } 50% { opacity: .65 } }
        @media (prefers-reduced-motion: reduce) { [aria-busy] { animation: none !important } }`}</style>
    </span>
  );
}
