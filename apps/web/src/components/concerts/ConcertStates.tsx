/**
 * ConcertStates — loading / error / no-matches editorial states for
 * /concerts (HALFTONE_SPEC.md §4.9). Each is intentionally typographic
 * (no spinners that linger > 400ms — the halftone-dot pulse IS the
 * progress signal) and reuses the brand stack.
 */

import { motion } from 'framer-motion';
import { RotateCw } from 'lucide-react';

export function ConcertLoadingState() {
  return (
    <output
      className="flex flex-col items-center justify-center text-center mx-auto"
      aria-live="polite"
      style={{ padding: '64px 16px', minHeight: '320px' }}
    >
      {/* Halftone dot pulse — the visualised progress signal */}
      <div className="relative mb-6" aria-hidden="true" style={{ width: '120px', height: '40px' }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <motion.span
            key={i}
            className="absolute top-1/2"
            style={{
              left: `${i * 24 + 6}px`,
              width: '14px',
              height: '14px',
              borderRadius: '50%',
              background: 'var(--ink)',
              marginTop: '-7px',
            }}
            animate={{ scale: [0.5, 1, 0.5], opacity: [0.3, 1, 0.3] }}
            transition={{
              duration: 1.2,
              repeat: Number.POSITIVE_INFINITY,
              delay: i * 0.12,
              ease: [0.16, 1.04, 0.32, 1.02],
            }}
          />
        ))}
      </div>

      <p
        className="italic"
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: '32px',
          letterSpacing: '-0.02em',
          color: 'var(--text-primary)',
          lineHeight: 1.05,
        }}
      >
        Looking for live music…
      </p>
      <p
        className="mt-3 uppercase"
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '11px',
          letterSpacing: '0.1em',
          color: 'var(--text-secondary)',
        }}
      >
        Scanning shows by your top artists
      </p>
    </output>
  );
}

interface ErrorProps {
  message?: string;
  onRetry: () => void;
}

export function ConcertErrorState({ message, onRetry }: ErrorProps) {
  return (
    <div
      className="flex flex-col items-center justify-center text-center"
      role="alert"
      style={{ padding: '64px 16px', minHeight: '320px' }}
    >
      <p
        className="italic"
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: '36px',
          letterSpacing: '-0.02em',
          color: 'var(--text-primary)',
          lineHeight: 1.05,
        }}
      >
        Show's gone quiet.
      </p>
      <p
        className="mt-3 max-w-md"
        style={{
          fontFamily: 'var(--font-body)',
          fontSize: '14px',
          color: 'var(--text-secondary)',
          lineHeight: 1.55,
        }}
      >
        {message ?? "We couldn't pull the listings. The network might be napping."}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center gap-2 mt-6 transition-colors"
        style={{
          padding: '10px 18px',
          background: 'var(--ink)',
          color: 'var(--paper)',
          fontFamily: 'var(--font-body)',
          fontSize: '13px',
          fontWeight: 600,
          letterSpacing: '-0.01em',
          transitionDuration: 'var(--ht-dur-micro)',
          transitionTimingFunction: 'var(--ht-ease-poster)',
        }}
        onPointerEnter={(e) => {
          e.currentTarget.style.background = 'var(--risograph-orange)';
        }}
        onPointerLeave={(e) => {
          e.currentTarget.style.background = 'var(--ink)';
        }}
      >
        <RotateCw size={13} aria-hidden="true" />
        Try again
      </button>
    </div>
  );
}

interface NoMatchProps {
  onClearFilters: () => void;
}

export function ConcertNoMatchesState({ onClearFilters }: NoMatchProps) {
  return (
    <output
      className="flex flex-col items-center justify-center text-center mx-auto"
      style={{ padding: '56px 16px', minHeight: '280px' }}
    >
      <p
        className="italic"
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: '36px',
          letterSpacing: '-0.02em',
          color: 'var(--text-primary)',
          lineHeight: 1.05,
        }}
      >
        Nothing fits — yet.
      </p>
      <p
        className="mt-3 max-w-sm uppercase"
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '11px',
          letterSpacing: '0.08em',
          color: 'var(--text-secondary)',
        }}
      >
        Loosen the filters to see what's around.
      </p>
      <button
        type="button"
        onClick={onClearFilters}
        className="mt-5 transition-colors"
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '12px',
          letterSpacing: '0.06em',
          color: 'var(--cobalt)',
          textDecoration: 'underline',
          textUnderlineOffset: '4px',
        }}
      >
        Clear all filters
      </button>
    </output>
  );
}

export function SavedEmptyState() {
  return (
    <div className="text-left" style={{ padding: '20px 0', color: 'var(--text-secondary)' }}>
      <p
        style={{
          fontFamily: 'var(--font-body)',
          fontSize: '14px',
          lineHeight: 1.55,
        }}
      >
        You haven't saved any concerts yet. Tap the bookmark on a show to keep it here.
      </p>
    </div>
  );
}
