/**
 * DJErrorState — editorial empty-state when the SSE stream fails.
 *
 * HALFTONE_SPEC.md §4.7 error: "The DJ stepped out. Try again." with a
 * retry button. Inline, never a modal popup.
 */

import { RotateCcw } from 'lucide-react';

interface DJErrorStateProps {
  message?: string;
  onRetry: () => void;
}

export function DJErrorState({ message, onRetry }: DJErrorStateProps) {
  return (
    <div
      className="my-3 px-4 py-3 inline-flex items-center gap-3"
      style={{
        border: '1px solid var(--hot-coral)',
        background: 'var(--bg-surface)',
        color: 'var(--text-primary)',
      }}
      role="alert"
    >
      <span
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '10px',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'var(--hot-coral)',
        }}
      >
        DJ stepped out
      </span>
      <span
        style={{
          fontFamily: 'var(--font-body)',
          fontSize: '14px',
          color: 'var(--text-secondary)',
        }}
      >
        {message ?? 'The line dropped. Try again.'}
      </span>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center gap-1.5 ml-1 transition-colors focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
        style={{
          color: 'var(--ink)',
          background: 'var(--paper)',
          border: '1px solid var(--ink)',
          padding: '4px 10px',
          fontFamily: 'var(--font-mono)',
          fontSize: '10px',
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          transitionDuration: '120ms',
        }}
      >
        <RotateCcw size={11} aria-hidden="true" />
        Retry
      </button>
    </div>
  );
}
