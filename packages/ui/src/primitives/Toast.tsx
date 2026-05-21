/**
 * `Toast` — transient notification.
 *
 * Per §10.7: "No confetti, no rocket emoji, no toast notifications with
 * sparkles. Celebrations are quiet — a single hand-drawn ink stamp at most."
 *
 * Our toasts are paper cards with a hard 8px-offset shadow, a mono caption
 * line, and a small accent dot. They appear bottom-right on desktop and at
 * the top on mobile (above the bottom tabs).
 */

import * as RadixToast from '@radix-ui/react-toast';
import { type ReactNode, forwardRef } from 'react';
import { cn } from '../utils/cn.ts';

export const ToastViewport = forwardRef<HTMLOListElement, RadixToast.ToastViewportProps>(
  function ToastViewport({ className, ...rest }, ref) {
    return (
      <RadixToast.Viewport
        ref={ref}
        className={cn(
          'fixed bottom-4 right-4 z-[var(--ht-z-toast)]',
          'flex flex-col gap-2 w-[380px] max-w-[92vw] outline-none m-0 p-0 list-none',
          className,
        )}
        {...rest}
      />
    );
  },
);

export interface ToastProps extends RadixToast.ToastProps {
  /** Title — short, declarative. */
  title: string;
  /** Optional body. */
  description?: string;
  /** Action button or null. */
  action?: ReactNode;
  /** Tone affects the accent dot color. Defaults to `info`. */
  tone?: 'info' | 'success' | 'warning' | 'error';
}

const toneColor: Record<NonNullable<ToastProps['tone']>, string> = {
  info: 'var(--ht-cobalt)',
  success: 'var(--ht-acid-lime)',
  warning: 'var(--ht-ochre)',
  error: 'var(--ht-hot-coral)',
};

export const Toast = forwardRef<HTMLLIElement, ToastProps>(function Toast(
  { title, description, action, tone = 'info', className, ...rest },
  ref,
) {
  return (
    <RadixToast.Root
      ref={ref}
      className={cn(
        'relative flex items-start gap-3 p-4 pr-8',
        'bg-surface-lift border border-rule shadow-paper',
        'data-[state=open]:animate-in data-[state=closed]:animate-out',
        className,
      )}
      style={{ borderRadius: 'var(--ht-radius-card)' }}
      {...rest}
    >
      <span
        aria-hidden
        className="mt-1.5 h-2 w-2 rounded-pill shrink-0"
        style={{ background: toneColor[tone] }}
      />
      <div className="flex flex-col gap-1 flex-1 min-w-0">
        <RadixToast.Title className="font-body font-medium text-body text-text">
          {title}
        </RadixToast.Title>
        {description && (
          <RadixToast.Description className="font-body text-body-sm text-text-muted">
            {description}
          </RadixToast.Description>
        )}
        {action && (
          <RadixToast.Action altText={typeof action === 'string' ? action : 'Action'} asChild>
            <div className="mt-2">{action}</div>
          </RadixToast.Action>
        )}
      </div>
      <RadixToast.Close
        aria-label="Dismiss"
        className={cn(
          'absolute right-2 top-2 inline-flex h-6 w-6 items-center justify-center',
          'rounded-small text-text-muted hover:bg-surface-sunk',
          'focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2',
        )}
      >
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
          <path
            d="M3 3L9 9M9 3L3 9"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="square"
          />
        </svg>
      </RadixToast.Close>
    </RadixToast.Root>
  );
});

export const ToastProvider = RadixToast.Provider;
