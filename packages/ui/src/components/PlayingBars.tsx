/**
 * `PlayingBars` — the 3-bar FFT indicator next to the currently-playing track
 * in lists. Real bar-graph FFT in production (Team 3 feeds the values);
 * here we drive a periodic CSS animation so the UI is correct in Storybook
 * and during loading.
 *
 * Reduced motion: bars freeze at a static silhouette.
 */

import type { CSSProperties } from 'react';
import { cn } from '../utils/cn.ts';

export interface PlayingBarsProps {
  /** Whether to animate (audio playing) or hold (paused). */
  active?: boolean;
  /** Size — sm (14) / md (18) / lg (24). */
  size?: 'sm' | 'md' | 'lg';
  /** Color — defaults to `--ht-accent`. */
  color?: string;
  className?: string;
  style?: CSSProperties;
  label?: string;
}

const sizeMap = {
  sm: { box: 14, bar: 2, gap: 2 },
  md: { box: 18, bar: 3, gap: 2 },
  lg: { box: 24, bar: 4, gap: 3 },
} as const;

export function PlayingBars({
  active = true,
  size = 'md',
  color = 'var(--ht-accent)',
  className,
  style,
  label = active ? 'Playing' : 'Paused',
}: PlayingBarsProps) {
  const { box, bar, gap } = sizeMap[size];

  return (
    <span
      className={cn('inline-flex items-end', className)}
      role="img"
      aria-label={label}
      style={{ width: box, height: box, gap, color, ...style }}
    >
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          aria-hidden
          style={{
            width: bar,
            background: color,
            height: '40%',
            animation: active ? `ht-bar-${i} 0.9s ease-in-out infinite` : 'none',
            transformOrigin: 'bottom',
            display: 'block',
          }}
        />
      ))}
      <style>{`
        @keyframes ht-bar-0 { 0%, 100% { height: 40% } 50% { height: 95% } }
        @keyframes ht-bar-1 { 0%, 100% { height: 75% } 25% { height: 30% } 75% { height: 100% } }
        @keyframes ht-bar-2 { 0%, 100% { height: 55% } 40% { height: 90% } 80% { height: 20% } }
        @media (prefers-reduced-motion: reduce) {
          [aria-label="Playing"] > span { animation: none !important; height: 60% !important; }
        }
      `}</style>
    </span>
  );
}
