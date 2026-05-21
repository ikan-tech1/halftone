/**
 * `Tooltip` — short hover/focus label. Mono caption voice.
 */

import * as RadixTooltip from '@radix-ui/react-tooltip';
import type { ReactNode } from 'react';
import { cn } from '../utils/cn.ts';

export interface TooltipProps {
  content: ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
  /** Open delay, ms. */
  delay?: number;
  children: ReactNode;
}

export function Tooltip({ content, side = 'top', delay = 200, children }: TooltipProps) {
  return (
    <RadixTooltip.Provider delayDuration={delay}>
      <RadixTooltip.Root>
        <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
        <RadixTooltip.Portal>
          <RadixTooltip.Content
            side={side}
            sideOffset={6}
            className={cn(
              'z-[var(--ht-z-tooltip)] px-2 py-1',
              'rounded-sharp border border-rule-strong bg-surface text-text',
              'font-mono text-caption shadow-popover',
              'data-[state=open]:animate-in data-[state=closed]:animate-out',
            )}
          >
            {content}
            <RadixTooltip.Arrow style={{ fill: 'var(--ht-surface)' }} />
          </RadixTooltip.Content>
        </RadixTooltip.Portal>
      </RadixTooltip.Root>
    </RadixTooltip.Provider>
  );
}
