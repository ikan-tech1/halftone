/**
 * `Input` — text field. Paper background, ink type, hairline border, focus
 * ring in `--ht-focus`. Used for everything from settings to the editorial
 * Search bar (which also accepts AI prompts — same component, dressed up).
 */

import { type InputHTMLAttributes, type ReactNode, forwardRef } from 'react';
import { cn } from '../utils/cn.ts';

export type InputSize = 'sm' | 'md' | 'lg' | 'search';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  size?: InputSize;
  /** Left-side icon or affix. */
  leadingIcon?: ReactNode;
  /** Right-side icon or affix. */
  trailingIcon?: ReactNode;
  /** Visually hidden label is set elsewhere; this is the visible placeholder. */
  invalid?: boolean;
}

const sizeMap: Record<InputSize, string> = {
  sm: 'h-8 text-body-sm',
  md: 'h-10 text-body',
  lg: 'h-12 text-body-lg',
  search: 'h-14 text-body-lg', // editorial search bar
};

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { size = 'md', leadingIcon, trailingIcon, invalid, className, ...rest },
  ref,
) {
  return (
    <div
      className={cn(
        'inline-flex w-full items-center gap-2 px-3',
        'rounded-small border bg-surface-lift',
        'transition-[border-color] duration-micro ease-confident',
        'focus-within:outline-2 focus-within:outline-focus focus-within:outline-offset-2',
        invalid ? 'border-hot-coral' : 'border-rule',
        sizeMap[size],
        className,
      )}
    >
      {leadingIcon && (
        <span aria-hidden className="shrink-0 text-text-muted inline-flex">
          {leadingIcon}
        </span>
      )}
      <input
        ref={ref}
        aria-invalid={invalid || undefined}
        className={cn(
          'flex-1 min-w-0 bg-transparent outline-none',
          'placeholder:text-text-muted',
          'font-body text-text',
        )}
        {...rest}
      />
      {trailingIcon && (
        <span aria-hidden className="shrink-0 text-text-muted inline-flex">
          {trailingIcon}
        </span>
      )}
    </div>
  );
});
