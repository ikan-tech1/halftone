/**
 * `DropdownMenu` — anchored context menu attached to a trigger.
 * Used for: track row actions, queue item actions, profile menu.
 */

import * as RadixMenu from '@radix-ui/react-dropdown-menu';
import { type ReactNode, forwardRef } from 'react';
import { cn } from '../utils/cn.ts';

export interface DropdownMenuProps {
  trigger: ReactNode;
  children: ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
}

export function DropdownMenu({
  trigger,
  children,
  side = 'bottom',
  align = 'end',
}: DropdownMenuProps) {
  return (
    <RadixMenu.Root>
      <RadixMenu.Trigger asChild>{trigger}</RadixMenu.Trigger>
      <RadixMenu.Portal>
        <RadixMenu.Content
          side={side}
          align={align}
          sideOffset={6}
          className={cn(
            'z-[var(--ht-z-popover,800)] min-w-48 p-1',
            'rounded-card border border-rule-strong bg-surface-lift text-text shadow-popover',
          )}
        >
          {children}
        </RadixMenu.Content>
      </RadixMenu.Portal>
    </RadixMenu.Root>
  );
}

export const MenuItem = forwardRef<HTMLDivElement, RadixMenu.DropdownMenuItemProps>(
  function MenuItem({ className, children, ...rest }, ref) {
    return (
      <RadixMenu.Item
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
      </RadixMenu.Item>
    );
  },
);

export const MenuSeparator = forwardRef<HTMLDivElement, RadixMenu.DropdownMenuSeparatorProps>(
  function MenuSeparator({ className, ...rest }, ref) {
    return (
      <RadixMenu.Separator ref={ref} className={cn('my-1 h-px bg-rule', className)} {...rest} />
    );
  },
);

export const MenuLabel = forwardRef<HTMLDivElement, RadixMenu.DropdownMenuLabelProps>(
  function MenuLabel({ className, children, ...rest }, ref) {
    return (
      <RadixMenu.Label
        ref={ref}
        className={cn(
          'px-3 py-2 font-mono text-micro uppercase tracking-[0.08em] text-text-muted',
          className,
        )}
        {...rest}
      >
        {children}
      </RadixMenu.Label>
    );
  },
);
