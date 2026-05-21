/**
 * `TopBar` — slim app header: brand glyph, command palette trigger,
 * account chip. Hairline border below; calm chrome.
 */

import type { ReactNode } from 'react';
import { HalftoneMark } from '../brand/HalftoneMark.tsx';
import { cn } from '../utils/cn.ts';

export interface TopBarProps {
  /** Override the brand slot. */
  brand?: ReactNode;
  /** Center slot — usually the command-palette trigger. */
  center?: ReactNode;
  /** Right slot — account chip / quality badge / etc. */
  end?: ReactNode;
  className?: string;
}

export function TopBar({ brand, center, end, className }: TopBarProps) {
  return (
    <div
      className={cn('flex items-center justify-between gap-4 px-6 py-3 min-h-[56px]', className)}
    >
      <div className="flex items-center gap-3 shrink-0">
        {brand ?? <HalftoneMark variant="wordmark" size={22} />}
      </div>
      <div className="flex-1 max-w-[600px] mx-auto">{center}</div>
      <div className="flex items-center gap-2 shrink-0">{end}</div>
    </div>
  );
}
