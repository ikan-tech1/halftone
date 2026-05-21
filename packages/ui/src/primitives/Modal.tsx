/**
 * `Modal` — centered dialog (`@radix-ui/react-dialog`).
 *
 * Newsprint sheet with hard edges; the overlay is a 60% ink scrim with a
 * 4% paper noise composited over it (no glassmorphism blur).
 */

import * as RadixDialog from '@radix-ui/react-dialog';
import { type ReactNode, forwardRef } from 'react';
import { cn } from '../utils/cn.ts';

export interface ModalProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Required title for a11y; rendered with `font-display`. */
  title: string;
  /** Optional description shown below the title. */
  description?: string;
  /** Sized: sm (480) / md (640) / lg (880) / full (95vw). */
  size?: 'sm' | 'md' | 'lg' | 'full';
  /** Trigger element. */
  trigger?: ReactNode;
  /** Body content. */
  children?: ReactNode;
  /** Footer actions. */
  footer?: ReactNode;
}

const widthMap = {
  sm: 'max-w-[480px]',
  md: 'max-w-[640px]',
  lg: 'max-w-[880px]',
  full: 'max-w-[95vw]',
} as const;

export function Modal({
  open,
  onOpenChange,
  title,
  description,
  size = 'md',
  trigger,
  children,
  footer,
}: ModalProps) {
  return (
    <RadixDialog.Root open={open} onOpenChange={onOpenChange}>
      {trigger && <RadixDialog.Trigger asChild>{trigger}</RadixDialog.Trigger>}
      <RadixDialog.Portal>
        <RadixDialog.Overlay
          className={cn(
            'fixed inset-0 z-[var(--ht-z-overlay)]',
            'data-[state=open]:animate-in data-[state=open]:fade-in',
          )}
          style={{
            background: 'color-mix(in oklab, var(--ht-ink) 60%, transparent)',
          }}
        />
        <RadixDialog.Content
          className={cn(
            'fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[var(--ht-z-modal)]',
            'w-[92vw] bg-surface text-text border border-rule-strong shadow-sheet',
            'rounded-sheet ht-grain',
            'flex flex-col gap-4 p-6',
            widthMap[size],
          )}
          aria-describedby={description ? 'modal-desc' : undefined}
        >
          <RadixDialog.Title className="font-display italic text-section text-text leading-heading">
            {title}
          </RadixDialog.Title>
          {description && (
            <RadixDialog.Description
              id="modal-desc"
              className="font-body text-body-sm text-text-muted"
            >
              {description}
            </RadixDialog.Description>
          )}
          <div className="font-body text-body text-text">{children}</div>
          {footer && <div className="flex justify-end gap-2 mt-4">{footer}</div>}
          <RadixDialog.Close
            aria-label="Close"
            className={cn(
              'absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center',
              'rounded-small text-text-muted hover:bg-surface-sunk',
              'focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2',
            )}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
              <path
                d="M3 3L11 11M11 3L3 11"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="square"
              />
            </svg>
          </RadixDialog.Close>
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}

export const ModalTitle = forwardRef<
  HTMLHeadingElement,
  { children: ReactNode; className?: string }
>(function ModalTitle({ children, className }, ref) {
  return (
    <RadixDialog.Title
      ref={ref}
      className={cn('font-display italic text-section leading-heading text-text', className)}
    >
      {children}
    </RadixDialog.Title>
  );
});
