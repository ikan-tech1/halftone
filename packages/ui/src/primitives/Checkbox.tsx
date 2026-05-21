/**
 * `Checkbox` — checked / unchecked / indeterminate.
 */

import * as RadixCheckbox from '@radix-ui/react-checkbox';
import { type ReactNode, forwardRef } from 'react';
import { cn } from '../utils/cn.ts';

export interface CheckboxProps extends RadixCheckbox.CheckboxProps {
  children?: ReactNode;
  /** Optional description below the label. */
  description?: string;
}

export const Checkbox = forwardRef<HTMLButtonElement, CheckboxProps>(function Checkbox(
  { id, children, description, className, ...rest },
  ref,
) {
  const inputId = id ?? `ht-checkbox-${rest.name ?? Math.random().toString(36).slice(2, 8)}`;
  return (
    <div className={cn('flex items-start gap-3', className)}>
      <RadixCheckbox.Root
        ref={ref}
        id={inputId}
        className={cn(
          'mt-[2px] h-5 w-5 rounded-sharp border-2 border-rule-strong shrink-0',
          'data-[state=checked]:bg-accent data-[state=checked]:border-accent',
          'focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2',
        )}
        {...rest}
      >
        <RadixCheckbox.Indicator className="flex items-center justify-center text-accent-text">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
            <path
              d="M2 7.5L5.5 11L12 4"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="square"
              strokeLinejoin="miter"
            />
          </svg>
        </RadixCheckbox.Indicator>
      </RadixCheckbox.Root>
      {children && (
        <label htmlFor={inputId} className="flex flex-col gap-1 cursor-pointer select-none">
          <span className="text-body text-text font-body">{children}</span>
          {description && (
            <span className="text-body-sm text-text-muted font-body">{description}</span>
          )}
        </label>
      )}
    </div>
  );
});
