/**
 * `Container` — page-width container with the 1280-1440px max-content rule.
 *
 * Use this around content that respects the grid. Use `FullBleedLayout`
 * for the *one* break-the-grid element per screen.
 */

import type { CSSProperties, ReactNode } from 'react';
import { cn } from '../utils/cn.ts';

export interface ContainerProps {
  children: ReactNode;
  /** `default` = 1440px max; `narrow` = 880px (long-form reading). */
  size?: 'default' | 'narrow' | 'wide';
  className?: string;
  style?: CSSProperties;
}

const sizeMap = {
  narrow: 'max-w-[880px]',
  default: 'max-w-[1440px]',
  wide: 'max-w-[1920px]',
} as const;

export function Container({ children, size = 'default', className, style }: ContainerProps) {
  return (
    <div
      className={cn('w-full mx-auto px-4 md:px-8 lg:px-12', sizeMap[size], className)}
      style={style}
    >
      {children}
    </div>
  );
}
