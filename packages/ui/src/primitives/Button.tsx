/**
 * `Button` — calm chrome, confident type. Flat, no soft shadows, no glow.
 *
 * Variants:
 *  - `primary` — accent surface, accent text. The Play, the Save, the DJ pill.
 *  - `secondary` — ink-on-paper inversion, calm.
 *  - `ghost` — text only, underline on hover; for in-text actions.
 *  - `editorial` — PP Editorial Italic; for hero CTAs ("More like this.").
 *  - `machine` — PP Neue Machina; AI surfaces only.
 *  - `destructive` — Hot Coral, used only for irreversible actions.
 *
 * Sizes: sm (32) / md (40) / lg (52).
 */

import { Slot } from '@radix-ui/react-slot';
import { type ButtonHTMLAttributes, type ReactNode, forwardRef } from 'react';
import { cn } from '../utils/cn.ts';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'ghost'
  | 'editorial'
  | 'machine'
  | 'destructive';

export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Treat the child as the rendered element (e.g. wrap an `<a>`). */
  asChild?: boolean;
  /** Optional left-side icon. */
  leadingIcon?: ReactNode;
  /** Optional right-side icon. */
  trailingIcon?: ReactNode;
  /** Renders a loading state without changing layout. */
  loading?: boolean;
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-body-sm',
  md: 'h-10 px-4 text-body',
  lg: 'h-[52px] px-6 text-body-lg',
};

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-accent-text hover:brightness-95 active:brightness-90',
  secondary: 'bg-surface-lift text-text border border-rule-strong hover:bg-surface-sunk',
  ghost: 'bg-transparent text-text hover:underline underline-offset-4 decoration-2',
  editorial:
    'bg-transparent text-text italic font-display hover:text-accent decoration-2 underline-offset-4 hover:underline',
  machine: 'bg-ai text-ink font-machine uppercase tracking-tight hover:brightness-95',
  destructive: 'bg-hot-coral text-paper hover:brightness-95 active:brightness-90',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    asChild,
    leadingIcon,
    trailingIcon,
    loading,
    disabled,
    className,
    children,
    type,
    ...rest
  },
  ref,
) {
  const Comp = asChild ? Slot : 'button';

  return (
    <Comp
      ref={ref}
      type={asChild ? undefined : (type ?? 'button')}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        'inline-flex items-center justify-center gap-2 select-none',
        'rounded-small whitespace-nowrap',
        'font-body font-medium',
        'transition-[background,color,filter] duration-micro ease-confident',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        'focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2',
        sizeClasses[size],
        variantClasses[variant],
        className,
      )}
      {...rest}
    >
      {loading ? (
        <span
          aria-hidden
          className="inline-block h-4 w-4 rounded-full border-2 border-current border-r-transparent animate-spin"
        />
      ) : (
        leadingIcon
      )}
      {children}
      {trailingIcon}
    </Comp>
  );
});
