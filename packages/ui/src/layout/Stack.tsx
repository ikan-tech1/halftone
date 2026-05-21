/**
 * `Stack` — vertical (or horizontal) flex container with token-scale gap.
 *
 * The most-used layout primitive. Replaces ad-hoc `<div className="flex
 * flex-col gap-4">` everywhere; gap values are token-named.
 */

import type { CSSProperties, ElementType, ReactNode } from 'react';
import type { SpacingToken } from '../tokens/spacing.ts';
import { cn } from '../utils/cn.ts';

export type StackProps = {
  children: ReactNode;
  /** Gap between children, in token steps (1=4px, 6=24px, etc.). */
  gap?: SpacingToken;
  /** Direction; vertical default. */
  direction?: 'row' | 'column';
  /** Alignment along the cross axis. */
  align?: 'start' | 'center' | 'end' | 'stretch' | 'baseline';
  /** Justify along the main axis. */
  justify?: 'start' | 'center' | 'end' | 'between' | 'around';
  /** Wrap children to new lines. */
  wrap?: boolean;
  className?: string;
  style?: CSSProperties;
  as?: ElementType;
};

const alignMap: Record<NonNullable<StackProps['align']>, string> = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  stretch: 'items-stretch',
  baseline: 'items-baseline',
};

const justifyMap: Record<NonNullable<StackProps['justify']>, string> = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
  between: 'justify-between',
  around: 'justify-around',
};

export function Stack({
  children,
  gap = 4,
  direction = 'column',
  align,
  justify,
  wrap,
  className,
  style,
  as: As = 'div',
}: StackProps) {
  return (
    <As
      className={cn(
        'flex',
        direction === 'column' ? 'flex-col' : 'flex-row',
        wrap && 'flex-wrap',
        align && alignMap[align],
        justify && justifyMap[justify],
        className,
      )}
      style={{ gap: `var(--ht-space-${gap})`, ...style }}
    >
      {children}
    </As>
  );
}
