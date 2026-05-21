/**
 * HeroError — editorial error state for the Home hero.
 *
 * Spec ref: HALFTONE_SPEC.md §4.3 — "Error: editorial empty state with ONE
 * CTA (no generic 'Error' text)."
 *
 * Voice rule (§3.3): warm, knowing, slightly cheeky — never "Error".
 */
import { RotateCw } from 'lucide-react';

interface HeroErrorProps {
  onRetry: () => void;
  message?: string;
}

export function HeroError({ onRetry, message }: HeroErrorProps) {
  return (
    <section
      aria-label="Today's mix could not be loaded"
      style={{
        position: 'relative',
        width: '100%',
        minHeight: '58vh',
        background: 'var(--ht-surface)',
        color: 'var(--ht-text)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        padding: 'clamp(48px, 8vw, 96px) clamp(24px, 6vw, 80px)',
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'radial-gradient(circle, rgba(11,10,7,0.16) 1.5px, transparent 1.5px)',
          backgroundSize: '24px 24px',
          opacity: 0.55,
        }}
      />
      <p
        style={{
          margin: 0,
          fontFamily: 'var(--ht-font-mono)',
          fontSize: 11,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'var(--ht-hot-coral)',
        }}
      >
        STATIC ON THE LINE
      </p>
      <h1
        style={{
          margin: '14px 0 0',
          fontFamily: 'var(--ht-font-display)',
          fontStyle: 'italic',
          fontSize: 'clamp(64px, 11vw, 180px)',
          lineHeight: 0.95,
          marginLeft: '-0.04em',
          color: 'var(--ht-text)',
          maxWidth: '14ch',
        }}
      >
        We lost the signal.
      </h1>
      <p
        style={{
          margin: '20px 0 0',
          fontFamily: 'var(--ht-font-body)',
          fontSize: 17,
          lineHeight: 1.5,
          maxWidth: '52ch',
          color: 'var(--ht-text-muted)',
        }}
      >
        {message ??
          "Today's catalog didn't arrive. The library's still on the shelf, the DJ's still in the booth — just refresh and we'll cue it up."}
      </p>
      <div style={{ marginTop: 28 }}>
        <button
          type="button"
          onClick={onRetry}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '14px 22px',
            background: 'var(--ht-risograph-orange)',
            color: 'var(--ht-paper)',
            border: 'none',
            cursor: 'pointer',
            fontFamily: 'var(--ht-font-body)',
            fontWeight: 700,
            fontSize: 15,
            transition: 'filter 120ms var(--ht-ease-poster)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.filter = 'brightness(1.06)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.filter = 'brightness(1)';
          }}
        >
          <RotateCw size={15} aria-hidden="true" />
          Try again
        </button>
      </div>
    </section>
  );
}
