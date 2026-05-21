/**
 * `Spinner` — a halftone-dot spinner.
 *
 * Per §10.11 we avoid the "dot dot dot" pattern as a *page* loading device,
 * but a small inline spinner inside a Button or near a tag is still useful.
 * Three sizes; reduced-motion shows a static cluster.
 */

import type { CSSProperties } from 'react';
import { cn } from '../utils/cn.ts';

export interface SpinnerProps {
  size?: number;
  className?: string;
  style?: CSSProperties;
  /** Accessible label, default "Loading". */
  label?: string;
}

export function Spinner({ size = 18, className, style, label = 'Loading' }: SpinnerProps) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: role=status on a span is correct; <output> is for form computation.
    <span role="status" aria-label={label} className={cn('inline-flex', className)} style={style}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 18 18"
        aria-hidden
        style={{ animation: 'ht-spin 720ms linear infinite' }}
      >
        <circle cx="9" cy="2" r="1.4" fill="currentColor" opacity="0.95" />
        <circle cx="14" cy="4.5" r="1.4" fill="currentColor" opacity="0.8" />
        <circle cx="16" cy="9" r="1.4" fill="currentColor" opacity="0.65" />
        <circle cx="14" cy="13.5" r="1.4" fill="currentColor" opacity="0.5" />
        <circle cx="9" cy="16" r="1.4" fill="currentColor" opacity="0.4" />
        <circle cx="4" cy="13.5" r="1.4" fill="currentColor" opacity="0.3" />
        <circle cx="2" cy="9" r="1.4" fill="currentColor" opacity="0.25" />
        <circle cx="4" cy="4.5" r="1.4" fill="currentColor" opacity="0.2" />
      </svg>
      <style>{`@keyframes ht-spin { to { transform: rotate(360deg) } }
        @media (prefers-reduced-motion: reduce) { [role="status"] svg { animation: none !important } }`}</style>
    </span>
  );
}
