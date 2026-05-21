/**
 * `Select` — styled Radix Select with the Halftone chrome.
 *
 * Used in Settings (DJ voice, lossless quality, theme), in player chrome
 * (output device), and anywhere a single value is chosen from a known set.
 */

import * as RadixSelect from '@radix-ui/react-select';
import { type ReactNode, forwardRef } from 'react';
import { cn } from '../utils/cn.ts';

export interface SelectProps extends RadixSelect.SelectProps {
  /** Visible placeholder when no value is selected. */
  placeholder?: string;
  /** Items to render inside the dropdown — usually <SelectItem>. */
  children: ReactNode;
  /** Optional label for the trigger (a11y). */
  'aria-label'?: string;
  /** Width control via className passed to the trigger. */
  triggerClassName?: string;
}

export function Select({ placeholder, children, triggerClassName, ...rest }: SelectProps) {
  return (
    <RadixSelect.Root {...rest}>
      <RadixSelect.Trigger
        aria-label={rest['aria-label']}
        className={cn(
          'inline-flex h-10 min-w-40 items-center justify-between gap-2 px-3',
          'rounded-small border border-rule bg-surface-lift text-text',
          'font-body text-body',
          'focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2',
          triggerClassName,
        )}
      >
        <RadixSelect.Value placeholder={placeholder} />
        <RadixSelect.Icon className="text-text-muted">
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
            <path
              d="M3.5 5L7 8.5L10.5 5"
              stroke="currentColor"
              strokeWidth="1.6"
              fill="none"
              strokeLinecap="square"
            />
          </svg>
        </RadixSelect.Icon>
      </RadixSelect.Trigger>
      <RadixSelect.Portal>
        <RadixSelect.Content
          position="popper"
          sideOffset={4}
          className={cn(
            'z-[var(--ht-z-popover,800)] min-w-[var(--radix-select-trigger-width)]',
            'rounded-small border border-rule bg-surface-lift text-text shadow-popover',
            'overflow-hidden',
          )}
        >
          <RadixSelect.Viewport className="p-1">{children}</RadixSelect.Viewport>
        </RadixSelect.Content>
      </RadixSelect.Portal>
    </RadixSelect.Root>
  );
}

export interface SelectItemProps extends RadixSelect.SelectItemProps {
  children: ReactNode;
}

export const SelectItem = forwardRef<HTMLDivElement, SelectItemProps>(function SelectItem(
  { children, className, ...rest },
  ref,
) {
  return (
    <RadixSelect.Item
      ref={ref}
      className={cn(
        'relative flex h-9 items-center px-3 rounded-sharp cursor-pointer select-none',
        'font-body text-body text-text',
        'data-[highlighted]:bg-surface-sunk data-[highlighted]:outline-none',
        'data-[state=checked]:font-medium data-[state=checked]:text-accent',
        className,
      )}
      {...rest}
    >
      <RadixSelect.ItemText>{children}</RadixSelect.ItemText>
    </RadixSelect.Item>
  );
});
