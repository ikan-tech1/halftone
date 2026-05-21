/**
 * `ContextMenu` — right-click / long-press menu.
 *
 * Per DESIGN_MANIFESTO §5: "Long-press a track — a brass-rubbing reveal: the
 * context menu emerges as if rubbed onto the page with a graphite pencil,
 * 220ms." That reveal animation is `--ht-dur-reveal` + the poster ease.
 */

import * as RadixCtx from '@radix-ui/react-context-menu';
import { type ReactNode, forwardRef } from 'react';
import { cn } from '../utils/cn.ts';

export interface ContextMenuProps {
  trigger: ReactNode;
  children: ReactNode;
}

export function ContextMenu({ trigger, children }: ContextMenuProps) {
  return (
    <RadixCtx.Root>
      <RadixCtx.Trigger asChild>{trigger}</RadixCtx.Trigger>
      <RadixCtx.Portal>
        <RadixCtx.Content
          className={cn(
            'z-[var(--ht-z-popover,800)] min-w-48 p-1',
            'rounded-card border border-rule-strong bg-surface-lift text-text shadow-popover',
          )}
        >
          {children}
        </RadixCtx.Content>
      </RadixCtx.Portal>
    </RadixCtx.Root>
  );
}

export const CtxItem = forwardRef<HTMLDivElement, RadixCtx.ContextMenuItemProps>(function CtxItem(
  { className, children, ...rest },
  ref,
) {
  return (
    <RadixCtx.Item
      ref={ref}
      className={cn(
        'flex h-9 items-center gap-2 px-3 rounded-sharp cursor-pointer select-none',
        'font-body text-body text-text',
        'data-[highlighted]:bg-surface-sunk data-[highlighted]:outline-none',
        'data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed',
        className,
      )}
      {...rest}
    >
      {children}
    </RadixCtx.Item>
  );
});

export const CtxSeparator = forwardRef<HTMLDivElement, RadixCtx.ContextMenuSeparatorProps>(
  function CtxSeparator({ className, ...rest }, ref) {
    return (
      <RadixCtx.Separator ref={ref} className={cn('my-1 h-px bg-rule', className)} {...rest} />
    );
  },
);
