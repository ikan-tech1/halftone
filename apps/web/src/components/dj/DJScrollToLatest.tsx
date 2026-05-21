/**
 * DJScrollToLatest — floats above the input when the user has scrolled away
 * from the bottom of the chat. Click → snap to latest.
 *
 * HALFTONE_SPEC.md §4.7: "scroll-up shows scrollbar + 'scroll to latest'
 * button". A small ink-on-paper chip with a down arrow.
 */

import { ArrowDown } from 'lucide-react';

interface DJScrollToLatestProps {
  visible: boolean;
  onClick: () => void;
}

export function DJScrollToLatest({ visible, onClick }: DJScrollToLatestProps) {
  if (!visible) return null;
  return (
    <button
      type="button"
      onClick={onClick}
      className="absolute left-1/2 -translate-x-1/2 inline-flex items-center gap-2 px-3 py-2 shadow-[var(--ht-elev-popover)] focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
      style={{
        bottom: 8,
        background: 'var(--ink)',
        color: 'var(--paper)',
        border: '1px solid var(--ink)',
        fontFamily: 'var(--font-mono)',
        fontSize: '10px',
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        zIndex: 5,
      }}
      aria-label="Scroll to the latest message"
    >
      <ArrowDown size={11} aria-hidden="true" />
      Scroll to latest
    </button>
  );
}
