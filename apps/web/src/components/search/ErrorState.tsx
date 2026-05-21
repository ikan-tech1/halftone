/**
 * ErrorState — editorial error block with a single Retry CTA.
 *
 * HALFTONE_SPEC §4.4 — "ONE CTA (Retry), source-specific."
 */

import { RefreshCw } from 'lucide-react';

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
  /** Optional source the error came from for the kicker line. */
  source?: string;
}

export function ErrorState({ message, onRetry, source }: ErrorStateProps) {
  return (
    <section className="ht-error" role="alert">
      <p className="ht-error__kicker">{source ? `${source} hiccup` : 'Something went sideways'}</p>
      <p className="ht-error__line">{message}</p>
      <button type="button" onClick={onRetry} className="ht-error__btn">
        <RefreshCw size={14} strokeWidth={1.75} aria-hidden="true" />
        Retry
      </button>

      <style>{`
        .ht-error {
          padding: 32px 0 24px;
          max-width: 640px;
        }
        .ht-error__kicker {
          font-family: var(--ht-font-mono);
          font-size: 10px;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: var(--ht-hot-coral);
          margin: 0 0 10px;
        }
        .ht-error__line {
          font-family: var(--ht-font-display);
          font-style: italic;
          font-size: clamp(22px, 3vw, 32px);
          line-height: 1.2;
          color: var(--ht-text);
          margin: 0 0 18px;
        }
        .ht-error__btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 9px 16px;
          background: var(--ht-text);
          color: var(--ht-surface);
          border: 0;
          font-family: var(--ht-font-mono);
          font-size: 11px;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          cursor: pointer;
          border-radius: var(--ht-radius-sharp);
          transition: background-color var(--ht-dur-micro) var(--ht-ease-poster);
        }
        .ht-error__btn:hover {
          background: var(--ht-risograph-orange);
          color: var(--ht-paper);
        }
      `}</style>
    </section>
  );
}
