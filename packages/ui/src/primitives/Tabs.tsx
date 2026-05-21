/**
 * `Tabs` — segmented switch (Now Playing's Lyrics / Queue / Why-am-I).
 *
 * Two visual styles:
 *  - `underline` (default) — the editorial tab strip: text + accent underline
 *  - `pill` — a contained, sunk-row of pills
 */

import * as RadixTabs from '@radix-ui/react-tabs';
import { type ReactNode, forwardRef } from 'react';
import { cn } from '../utils/cn.ts';

export interface TabsProps extends RadixTabs.TabsProps {
  variant?: 'underline' | 'pill';
  children: ReactNode;
}

export function Tabs({ variant = 'underline', children, ...rest }: TabsProps) {
  return (
    <RadixTabs.Root data-variant={variant} {...rest}>
      {children}
    </RadixTabs.Root>
  );
}

export const TabList = forwardRef<HTMLDivElement, RadixTabs.TabsListProps>(function TabList(
  { className, ...rest },
  ref,
) {
  return (
    <RadixTabs.List
      ref={ref}
      className={cn(
        'flex items-center gap-1',
        '[[data-variant=underline]_&]:border-b [[data-variant=underline]_&]:border-rule',
        '[[data-variant=pill]_&]:bg-surface-sunk [[data-variant=pill]_&]:p-1 [[data-variant=pill]_&]:rounded-pill',
        className,
      )}
      {...rest}
    />
  );
});

export const Tab = forwardRef<HTMLButtonElement, RadixTabs.TabsTriggerProps>(function Tab(
  { className, children, ...rest },
  ref,
) {
  return (
    <RadixTabs.Trigger
      ref={ref}
      className={cn(
        'inline-flex items-center justify-center gap-2 font-body font-medium text-body',
        'cursor-pointer select-none whitespace-nowrap',
        'focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2',

        // underline variant
        '[[data-variant=underline]_&]:px-3 [[data-variant=underline]_&]:py-3',
        '[[data-variant=underline]_&]:text-text-muted',
        '[[data-variant=underline]_&]:border-b-2 [[data-variant=underline]_&]:border-transparent',
        '[[data-variant=underline]_&]:-mb-px',
        '[[data-variant=underline]_&[data-state=active]]:text-text',
        '[[data-variant=underline]_&[data-state=active]]:border-accent',

        // pill variant
        '[[data-variant=pill]_&]:px-4 [[data-variant=pill]_&]:py-2 [[data-variant=pill]_&]:rounded-pill',
        '[[data-variant=pill]_&]:text-text-muted',
        '[[data-variant=pill]_&[data-state=active]]:bg-surface-lift [[data-variant=pill]_&[data-state=active]]:text-text [[data-variant=pill]_&[data-state=active]]:shadow-paper',
        'transition-[color,background-color,border-color] duration-micro ease-confident',
        className,
      )}
      {...rest}
    >
      {children}
    </RadixTabs.Trigger>
  );
});

export const TabPanel = forwardRef<HTMLDivElement, RadixTabs.TabsContentProps>(function TabPanel(
  { className, ...rest },
  ref,
) {
  return (
    <RadixTabs.Content
      ref={ref}
      className={cn('focus-visible:outline-none', className)}
      {...rest}
    />
  );
});
