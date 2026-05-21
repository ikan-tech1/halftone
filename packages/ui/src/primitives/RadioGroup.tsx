/**
 * `RadioGroup` + `RadioItem` — single-choice form input.
 */

import * as RadixRadio from '@radix-ui/react-radio-group';
import { type ReactNode, forwardRef } from 'react';
import { cn } from '../utils/cn.ts';

export interface RadioGroupProps extends RadixRadio.RadioGroupProps {
  /** Vertical (default) or horizontal layout. */
  orientation?: 'vertical' | 'horizontal';
}

export const RadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(function RadioGroup(
  { orientation = 'vertical', className, ...rest },
  ref,
) {
  return (
    <RadixRadio.Root
      ref={ref}
      className={cn(
        'flex',
        orientation === 'vertical' ? 'flex-col gap-3' : 'flex-row gap-6 flex-wrap',
        className,
      )}
      {...rest}
    />
  );
});

export interface RadioItemProps extends RadixRadio.RadioGroupItemProps {
  children: ReactNode;
  /** Optional description below the label. */
  description?: string;
}

export const RadioItem = forwardRef<HTMLButtonElement, RadioItemProps>(function RadioItem(
  { id, value, children, description, className, ...rest },
  ref,
) {
  const inputId = id ?? `ht-radio-${value}`;
  return (
    <div className={cn('flex items-start gap-3', className)}>
      <RadixRadio.Item
        ref={ref}
        id={inputId}
        value={value}
        className={cn(
          'mt-[3px] h-5 w-5 rounded-pill border-2 border-rule-strong shrink-0',
          'data-[state=checked]:border-accent',
          'focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2',
        )}
        {...rest}
      >
        <RadixRadio.Indicator className="flex h-full w-full items-center justify-center after:block after:h-2.5 after:w-2.5 after:rounded-pill after:bg-accent" />
      </RadixRadio.Item>
      <label htmlFor={inputId} className="flex flex-col gap-1 cursor-pointer select-none">
        <span className="text-body text-text font-body">{children}</span>
        {description && (
          <span className="text-body-sm text-text-muted font-body">{description}</span>
        )}
      </label>
    </div>
  );
});
