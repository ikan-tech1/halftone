/**
 * `Sheet` — edge-anchored panel (bottom on mobile, right on desktop).
 *
 * Used for: lyrics, queue, DJ chat, why-am-I-hearing-this. Slides in with the
 * poster easing; the scrim is a 50% ink wash.
 */

import * as RadixDialog from '@radix-ui/react-dialog';
import type { ReactNode } from 'react';
import { cn } from '../utils/cn.ts';

export type SheetSide = 'right' | 'left' | 'bottom' | 'top';

export interface SheetProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** REQUIRED: title for a11y; can be visually hidden via `hideTitle`. */
  title: string;
  /** Hide the title visually (still announced to screen readers). */
  hideTitle?: boolean;
  side?: SheetSide;
  /** Trigger element. */
  trigger?: ReactNode;
  children?: ReactNode;
  /** Width on `left`/`right`; height on `top`/`bottom`. */
  size?: number | string;
}

const sideClassMap: Record<SheetSide, string> = {
  right: 'top-0 right-0 h-full border-l',
  left: 'top-0 left-0 h-full border-r',
  bottom: 'bottom-0 left-0 right-0 border-t',
  top: 'top-0 left-0 right-0 border-b',
};

const initialTransform: Record<SheetSide, string> = {
  right: 'translate(100%, 0)',
  left: 'translate(-100%, 0)',
  bottom: 'translate(0, 100%)',
  top: 'translate(0, -100%)',
};

export function Sheet({
  open,
  onOpenChange,
  title,
  hideTitle,
  side = 'right',
  trigger,
  children,
  size = 480,
}: SheetProps) {
  const sizeStyle =
    side === 'right' || side === 'left'
      ? { width: typeof size === 'number' ? `${size}px` : size, maxWidth: '92vw' }
      : { height: typeof size === 'number' ? `${size}px` : size, maxHeight: '92vh' };

  return (
    <RadixDialog.Root open={open} onOpenChange={onOpenChange}>
      {trigger && <RadixDialog.Trigger asChild>{trigger}</RadixDialog.Trigger>}
      <RadixDialog.Portal>
        <RadixDialog.Overlay
          className="fixed inset-0 z-[var(--ht-z-overlay)]"
          style={{
            background: 'color-mix(in oklab, var(--ht-ink) 50%, transparent)',
          }}
        />
        <RadixDialog.Content
          className={cn(
            'fixed z-[var(--ht-z-modal)] bg-surface text-text border-rule-strong shadow-sheet',
            'flex flex-col p-6 outline-none',
            'transition-transform duration-standard ease-poster',
            'data-[state=closed]:animate-out data-[state=open]:animate-in',
            sideClassMap[side],
          )}
          style={{
            ...sizeStyle,
            transform: open === false ? initialTransform[side] : undefined,
          }}
        >
          {hideTitle ? (
            <RadixDialog.Title className="sr-only">{title}</RadixDialog.Title>
          ) : (
            <RadixDialog.Title className="font-display italic text-section text-text leading-heading mb-4">
              {title}
            </RadixDialog.Title>
          )}
          <div className="flex-1 overflow-y-auto">{children}</div>
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}
