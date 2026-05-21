/**
 * `Textarea` — multi-line input. DJ prompt panel, share notes, playlist
 * descriptions. Always rendered with `font-mono` for technical input and
 * `font-body` for prose; pass `font="mono"` when the value is *data*.
 */

import { type TextareaHTMLAttributes, forwardRef } from 'react';
import { cn } from '../utils/cn.ts';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** `body` (default) or `mono` (technical input). */
  font?: 'body' | 'mono';
  invalid?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { font = 'body', invalid, className, ...rest },
  ref,
) {
  return (
    <textarea
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cn(
        'block w-full min-h-[88px] resize-y px-3 py-2',
        'rounded-small border bg-surface-lift text-text',
        'placeholder:text-text-muted',
        'transition-[border-color] duration-micro ease-confident',
        'focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2',
        invalid ? 'border-hot-coral' : 'border-rule',
        font === 'mono' ? 'font-mono text-body-sm' : 'font-body text-body',
        className,
      )}
      {...rest}
    />
  );
});
