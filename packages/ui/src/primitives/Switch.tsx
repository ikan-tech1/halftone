/**
 * `Switch` — stateful on/off for settings.
 *
 * Visual: paper track, ink-on-paper thumb that slides 18px. When on, the
 * track fills with `--ht-accent`. Hard edges (the pill shape is the only
 * radius softness).
 */

import * as RadixSwitch from '@radix-ui/react-switch';
import { forwardRef } from 'react';
import { cn } from '../utils/cn.ts';

export interface SwitchProps extends RadixSwitch.SwitchProps {
  /** Accessible label, required. */
  'aria-label'?: string;
}

export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(function Switch(
  { className, ...rest },
  ref,
) {
  return (
    <RadixSwitch.Root
      ref={ref}
      className={cn(
        'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-pill',
        'bg-surface-sunk border border-rule-strong',
        'data-[state=checked]:bg-accent data-[state=checked]:border-accent',
        'transition-[background-color,border-color] duration-micro ease-confident',
        'focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        className,
      )}
      {...rest}
    >
      <RadixSwitch.Thumb
        className={cn(
          'pointer-events-none block h-5 w-5 rounded-pill bg-paper shadow-paper',
          'translate-x-[2px] data-[state=checked]:translate-x-[22px]',
          'transition-transform duration-standard ease-poster',
        )}
      />
    </RadixSwitch.Root>
  );
});
