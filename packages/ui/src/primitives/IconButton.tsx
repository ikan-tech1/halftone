/**
 * `IconButton` — square button for icon-only actions. Always requires a label
 * (for accessibility); the label is rendered visually-hidden + as `aria-label`.
 */

import { type ButtonHTMLAttributes, type ReactNode, forwardRef } from 'react';
import { cn } from '../utils/cn.ts';

export type IconButtonVariant = 'ghost' | 'solid' | 'accent';
export type IconButtonSize = 'sm' | 'md' | 'lg';

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** REQUIRED: human-readable label, visually hidden, set as aria-label. */
  label: string;
  /** The icon. */
  children: ReactNode;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
}

const sizeMap: Record<IconButtonSize, { box: string; icon: number }> = {
  sm: { box: 'h-8 w-8', icon: 16 },
  md: { box: 'h-10 w-10', icon: 20 },
  lg: { box: 'h-12 w-12', icon: 24 },
};

const variantMap: Record<IconButtonVariant, string> = {
  ghost: 'bg-transparent text-text hover:bg-surface-sunk',
  solid: 'bg-surface-lift text-text border border-rule hover:bg-surface-sunk',
  accent: 'bg-accent text-accent-text hover:brightness-95',
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, children, variant = 'ghost', size = 'md', className, type, ...rest },
  ref,
) {
  const { box } = sizeMap[size];
  return (
    <button
      ref={ref}
      type={type ?? 'button'}
      aria-label={label}
      className={cn(
        'inline-flex items-center justify-center',
        'rounded-small',
        'transition-[background,color] duration-micro ease-confident',
        'focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        box,
        variantMap[variant],
        className,
      )}
      {...rest}
    >
      <span
        aria-hidden
        style={{ width: sizeMap[size].icon, height: sizeMap[size].icon, display: 'inline-flex' }}
      >
        {children}
      </span>
    </button>
  );
});
