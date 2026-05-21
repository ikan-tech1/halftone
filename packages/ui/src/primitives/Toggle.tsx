/**
 * `Toggle` — momentary on/off button (e.g. "vocal kill", "lyrics on").
 * Use `Switch` for stateful settings.
 */

import * as RadixToggle from '@radix-ui/react-toggle';
import { type ReactNode, forwardRef } from 'react';
import { cn } from '../utils/cn.ts';

export interface ToggleProps extends RadixToggle.ToggleProps {
  /** REQUIRED: accessible label. */
  label: string;
  children: ReactNode;
}

export const Toggle = forwardRef<HTMLButtonElement, ToggleProps>(function Toggle(
  { label, children, className, ...rest },
  ref,
) {
  return (
    <RadixToggle.Root
      ref={ref}
      aria-label={label}
      className={cn(
        'inline-flex items-center justify-center h-9 px-3 gap-2',
        'rounded-small text-body-sm font-body font-medium',
        'border border-rule bg-surface-lift text-text',
        'data-[state=on]:bg-accent data-[state=on]:text-accent-text data-[state=on]:border-transparent',
        'transition-[background,color] duration-micro ease-confident',
        'focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2',
        className,
      )}
      {...rest}
    >
      {children}
    </RadixToggle.Root>
  );
});
