/**
 * `ScrollArea` — styled scrollable container. Newsprint scrollbar (a hairline
 * rule, the thumb is a 4px-wide ink-on-paper bar — calm).
 */

import * as RadixScroll from '@radix-ui/react-scroll-area';
import { type ReactNode, forwardRef } from 'react';
import { cn } from '../utils/cn.ts';

export interface ScrollAreaProps extends RadixScroll.ScrollAreaProps {
  children: ReactNode;
  /** Scroll behavior — `vertical` (default), `horizontal`, `both`. */
  axis?: 'vertical' | 'horizontal' | 'both';
}

export const ScrollArea = forwardRef<HTMLDivElement, ScrollAreaProps>(function ScrollArea(
  { axis = 'vertical', className, children, ...rest },
  ref,
) {
  return (
    <RadixScroll.Root
      ref={ref}
      type="scroll"
      className={cn('relative overflow-hidden', className)}
      {...rest}
    >
      <RadixScroll.Viewport className="h-full w-full">{children}</RadixScroll.Viewport>
      {(axis === 'vertical' || axis === 'both') && (
        <RadixScroll.Scrollbar
          orientation="vertical"
          className="flex select-none touch-none p-0.5 transition-colors w-2 bg-transparent hover:bg-surface-sunk"
        >
          <RadixScroll.Thumb
            className="relative flex-1 bg-rule-strong rounded-pill"
            style={{ minHeight: 24 }}
          />
        </RadixScroll.Scrollbar>
      )}
      {(axis === 'horizontal' || axis === 'both') && (
        <RadixScroll.Scrollbar
          orientation="horizontal"
          className="flex select-none touch-none p-0.5 transition-colors h-2 bg-transparent hover:bg-surface-sunk flex-col"
        >
          <RadixScroll.Thumb
            className="relative flex-1 bg-rule-strong rounded-pill"
            style={{ minWidth: 24 }}
          />
        </RadixScroll.Scrollbar>
      )}
      <RadixScroll.Corner className="bg-transparent" />
    </RadixScroll.Root>
  );
});
