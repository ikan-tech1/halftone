/**
 * `Card` — paper-on-paper surface. Flat shadows only. Hard edges by default.
 */

import { type HTMLAttributes, type ReactNode, forwardRef } from 'react';
import { cn } from '../utils/cn.ts';

export type CardVariant = 'paper' | 'sunk' | 'lifted' | 'outline';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  /** Radius — `sharp` (paper) by default; `card` for soft moments. */
  radius?: 'sharp' | 'card' | 'sheet';
  /** Padding token step (0-24). Default 6 = 24px. */
  padding?: 0 | 2 | 3 | 4 | 6 | 8 | 12;
  children: ReactNode;
}

const variantClasses: Record<CardVariant, string> = {
  paper: 'bg-surface',
  sunk: 'bg-surface-sunk',
  lifted: 'bg-surface-lift shadow-paper',
  outline: 'bg-transparent border border-rule',
};

const radiusClasses = {
  sharp: 'rounded-sharp',
  card: 'rounded-card',
  sheet: 'rounded-sheet',
} as const;

export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  { variant = 'paper', radius = 'sharp', padding = 6, className, children, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cn(variantClasses[variant], radiusClasses[radius], className)}
      style={{ padding: `var(--ht-space-${padding})` }}
      {...rest}
    >
      {children}
    </div>
  );
});
