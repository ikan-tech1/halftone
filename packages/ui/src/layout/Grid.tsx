/**
 * `Grid` — 12/8/4-column responsive grid with 24px gutters.
 *
 * Per the manifesto: 12-column on desktop, 8-col on tablet, 4-col on mobile.
 * Implements the breakpoint shift via CSS custom properties so we don't ship
 * combinatorial Tailwind utilities for every (sm, md, lg) triple.
 */

import type { CSSProperties, ReactNode } from 'react';
import { cn } from '../utils/cn.ts';

export interface GridProps {
  children: ReactNode;
  /** Columns at each breakpoint — defaults to 4 / 8 / 12. */
  cols?: { sm?: number; md?: number; lg?: number };
  /** Horizontal gap (token step). Default 6 = 24px. */
  gapX?: number;
  /** Vertical gap (token step). Default 8 = 32px. */
  gapY?: number;
  className?: string;
  style?: CSSProperties;
}

export function Grid({
  children,
  cols = { sm: 4, md: 8, lg: 12 },
  gapX = 6,
  gapY = 8,
  className,
  style,
}: GridProps) {
  const styles: CSSProperties = {
    display: 'grid',
    gridTemplateColumns: `repeat(var(--ht-cols, ${cols.sm ?? 4}), minmax(0, 1fr))`,
    columnGap: `var(--ht-space-${gapX})`,
    rowGap: `var(--ht-space-${gapY})`,
    // The custom-property bumps swap the grid template at each breakpoint.
    ['--ht-cols' as never]: cols.sm ?? 4,
    ...style,
  };

  return (
    <div
      className={cn('ht-grid', className)}
      style={styles}
      data-cols-md={cols.md ?? 8}
      data-cols-lg={cols.lg ?? 12}
    >
      {children}
    </div>
  );
}

/**
 * `GridItem` — span N columns. Use `span={{ sm, md, lg }}` for breakpoint-
 * aware sizing.
 */
export interface GridItemProps {
  children: ReactNode;
  span?: { sm?: number; md?: number; lg?: number };
  /** Start column (1-based). */
  start?: { sm?: number; md?: number; lg?: number };
  className?: string;
  style?: CSSProperties;
}

export function GridItem({ children, span = { sm: 4 }, start, className, style }: GridItemProps) {
  const styles: CSSProperties = {
    gridColumn: `${start?.sm ?? 'auto'} / span var(--ht-span, ${span.sm ?? 4})`,
    ['--ht-span' as never]: span.sm ?? 4,
    ...style,
  };

  return (
    <div
      className={cn('ht-grid-item', className)}
      style={styles}
      data-span-md={span.md ?? span.sm}
      data-span-lg={span.lg ?? span.md ?? span.sm}
    >
      {children}
    </div>
  );
}
