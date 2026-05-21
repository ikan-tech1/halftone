/**
 * DJAppliedFooter — "Applied to queue" footer on a DJ message.
 *
 * HALFTONE_SPEC.md §4.7 — when the DJ fires a queue-mutation tool
 * (rewrite_queue, add_to_queue, take_me_somewhere, play_now) we surface
 * an inline footer pill in Acid Lime (the AI/machine surface color, per
 * §3.4) with an explicit Undo affordance. NO modal popups (forbidden §3.8).
 *
 * Undo flow: clicking Undo calls back to the route which (a) rolls back
 * the playerStore change and (b) calls djStore.markUndone — that flips the
 * footer to a calm reverted state so the user has a record of the action.
 */

import { Check, Undo2 } from 'lucide-react';
import type { AppliedToolCall } from '../../stores/djStore';

interface DJAppliedFooterProps {
  applied: AppliedToolCall;
  onUndo: () => void;
}

export function DJAppliedFooter({ applied, onUndo }: DJAppliedFooterProps) {
  return (
    <div
      className="mt-3 inline-flex items-center gap-3 pl-2 pr-3 py-2"
      style={{
        background: applied.undone ? 'var(--bg-inset)' : 'var(--acid-lime)',
        color: 'var(--ink)',
        border: '1px solid var(--ink)',
      }}
      data-testid={`dj-applied-${applied.name}`}
    >
      <span
        className="inline-flex items-center justify-center"
        style={{
          width: 18,
          height: 18,
          background: 'var(--ink)',
          color: applied.undone ? 'var(--bg-inset)' : 'var(--acid-lime)',
        }}
        aria-hidden="true"
      >
        <Check size={11} strokeWidth={3} />
      </span>
      <span
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '11px',
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
        }}
      >
        {applied.undone ? `Reverted · ${applied.summary}` : applied.summary}
      </span>
      {!applied.undone && (
        <button
          type="button"
          onClick={onUndo}
          className="inline-flex items-center gap-1.5 pl-3 ml-1 transition-opacity focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ink)]"
          style={{
            borderLeft: '1px solid var(--ink)',
            fontFamily: 'var(--font-mono)',
            fontSize: '10px',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--ink)',
            transitionDuration: '120ms',
          }}
          aria-label={`Undo ${applied.summary}`}
        >
          <Undo2 size={11} aria-hidden="true" />
          Undo
        </button>
      )}
    </div>
  );
}
