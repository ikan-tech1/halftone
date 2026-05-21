/**
 * `FullBleedLayout` — the *one* allowed grid-break per screen.
 *
 * Edge-to-edge child (album hero, visualizer, lyric pull-quote). Bleeds
 * past the Container's padding while content above and below respects the
 * grid. Per DESIGN_MANIFESTO.md §9: "One expressive break per screen."
 */

import type { CSSProperties, ReactNode } from 'react';
import { cn } from '../utils/cn.ts';

export interface FullBleedLayoutProps {
  children: ReactNode;
  /** Optional minimum height (a hero is usually 70-100vh). */
  minHeight?: string;
  /** Surface color override; defaults to `--ht-surface`. */
  surface?: string;
  className?: string;
  style?: CSSProperties;
}

export function FullBleedLayout({
  children,
  minHeight,
  surface,
  className,
  style,
}: FullBleedLayoutProps) {
  return (
    <section
      className={cn('w-screen relative left-1/2 -translate-x-1/2', className)}
      style={{
        minHeight,
        background: surface ?? 'var(--ht-surface)',
        color: 'var(--ht-text)',
        ...style,
      }}
    >
      {children}
    </section>
  );
}
