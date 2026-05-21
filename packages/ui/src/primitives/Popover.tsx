/**
 * `Popover` — anchored panel for richer content than a Tooltip.
 *
 * Used for: queue mini-preview, why-am-I-hearing-this card, signal-path
 * popup, filter clusters.
 */

import * as RadixPopover from '@radix-ui/react-popover';
import { type ReactNode, forwardRef } from 'react';
import { cn } from '../utils/cn.ts';

export interface PopoverProps {
  trigger: ReactNode;
  children: ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Width — number or any CSS length. */
  width?: number | string;
}

export const Popover = forwardRef<HTMLDivElement, PopoverProps>(function Popover(
  { trigger, children, side = 'bottom', align = 'center', open, onOpenChange, width = 320 },
  ref,
) {
  return (
    <RadixPopover.Root open={open} onOpenChange={onOpenChange}>
      <RadixPopover.Trigger asChild>{trigger}</RadixPopover.Trigger>
      <RadixPopover.Portal>
        <RadixPopover.Content
          ref={ref}
          side={side}
          align={align}
          sideOffset={6}
          className={cn(
            'z-[var(--ht-z-popover,800)]',
            'rounded-card border border-rule-strong bg-surface-lift text-text shadow-popover',
            'p-4 outline-none',
          )}
          style={{ width: typeof width === 'number' ? `${width}px` : width }}
        >
          {children}
        </RadixPopover.Content>
      </RadixPopover.Portal>
    </RadixPopover.Root>
  );
});
