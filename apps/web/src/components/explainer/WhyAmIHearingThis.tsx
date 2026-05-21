/**
 * WhyAmIHearingThis — AI-1 explainability panel
 *
 * VISION §"The wedge" #2: "Every recommendation carries a causal chain
 *   (seed track, similarity score, cluster, novelty boost). One tap reveals
 *   it in plain English."
 *
 * Components in this file:
 *   - WhyChip:  the small "?" affordance, rendered on every track row
 *   - WhySheet: the bottom sheet that opens when the chip is clicked
 *
 * Data flow: WhyChip click → state lifts to a parent that owns the sheet,
 * OR the chip can be a fully self-contained <WhyChip /> that opens its own
 * sheet (most callers will use this form).
 */

import { motion } from 'framer-motion';
import { Sparkles, X } from 'lucide-react';
import { type ReactNode, useEffect, useState } from 'react';
import { useExplain } from '../../utils/use-explain';

interface WhyChipProps {
  trackId: string;
  seedId?: string | null;
  trackTitle: string;
  trackArtist: string;
  /** Optional callback when the sheet opens — for analytics */
  onOpen?: () => void;
  /** Optional CSS class for positioning the chip inside a parent */
  className?: string;
  /** Render the chip as a larger button with a label instead of icon-only */
  variant?: 'icon' | 'label';
}

/**
 * The "?" affordance — render this on every track row / queue item / card.
 * Self-contained: clicking it opens the bottom sheet.
 */
export function WhyChip({
  trackId,
  seedId = null,
  trackTitle,
  trackArtist,
  onOpen,
  className,
  variant = 'icon',
}: WhyChipProps): ReactNode {
  const [open, setOpen] = useState(false);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    onOpen?.();
    setOpen(true);
  };

  return (
    <>
      <button
        type="button"
        data-testid="why-chip"
        data-track-id={trackId}
        onClick={handleClick}
        className={
          className ??
          'inline-flex items-center justify-center text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors'
        }
        style={
          variant === 'icon'
            ? {
                width: 22,
                height: 22,
                borderRadius: 0,
                border: '1px solid var(--border)',
                background: 'transparent',
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                lineHeight: 1,
              }
            : {
                gap: 6,
                padding: '4px 8px',
                border: '1px solid var(--border)',
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
              }
        }
        aria-label={`Why am I hearing ${trackTitle} by ${trackArtist}?`}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        {variant === 'icon' ? (
          <span aria-hidden="true">?</span>
        ) : (
          <>
            <Sparkles size={10} aria-hidden="true" />
            <span>Why</span>
          </>
        )}
      </button>

      {open && (
        <WhySheet
          trackId={trackId}
          seedId={seedId}
          trackTitle={trackTitle}
          trackArtist={trackArtist}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

interface WhySheetProps {
  trackId: string;
  seedId?: string | null;
  trackTitle: string;
  trackArtist: string;
  onClose: () => void;
}

/**
 * The bottom sheet. Renders the causal chain in plain English plus the
 * structured signals (seed, similarity %, cluster, novelty).
 */
export function WhySheet({
  trackId,
  seedId = null,
  trackTitle,
  trackArtist,
  onClose,
}: WhySheetProps): ReactNode {
  const { chain, loading, error, cached } = useExplain(trackId, seedId);

  // Escape to close
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center md:justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="why-sheet-title"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close why panel"
        onClick={onClose}
        className="absolute inset-0 bg-black/40"
        style={{ backdropFilter: 'blur(4px)' }}
      />

      {/* Sheet */}
      <motion.div
        initial={{ y: 24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.28, ease: [0.16, 1.04, 0.32, 1.02] }}
        className="relative w-full md:max-w-md md:w-[440px] max-h-[80vh] overflow-y-auto"
        style={{
          background: 'var(--bg-primary, var(--bg, #f4efe6))',
          border: '1px solid var(--border-strong)',
          padding: '20px 22px 24px',
        }}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <p
              className="uppercase text-[var(--text-tertiary)]"
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
                letterSpacing: '0.08em',
              }}
            >
              Why am I hearing this
            </p>
            <h2
              id="why-sheet-title"
              className="italic text-[var(--text-primary)] mt-1 leading-tight"
              style={{
                fontFamily:
                  'var(--font-display, "PP Editorial New", "Playfair Display", Georgia, serif)',
                fontSize: '22px',
                letterSpacing: '-0.02em',
              }}
            >
              {trackTitle}
            </h2>
            <p
              className="text-[var(--text-secondary)] mt-0.5"
              style={{ fontFamily: 'var(--font-body)', fontSize: '13px' }}
            >
              {trackArtist}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors flex-shrink-0"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        {/* Plain-English chain */}
        <div
          className="mb-5 p-4"
          style={{
            background: 'var(--ochre, #e2a93b)',
            color: 'var(--ink, #0b0a07)',
          }}
        >
          {loading && !chain ? (
            <div className="space-y-2" role="status" aria-live="polite" aria-busy="true">
              <div className="h-3 bg-black/10 animate-pulse" style={{ width: '90%' }} />
              <div className="h-3 bg-black/10 animate-pulse" style={{ width: '70%' }} />
              <span className="sr-only">Generating explanation</span>
            </div>
          ) : (
            <p
              style={{
                fontFamily:
                  'var(--font-display, "PP Editorial New", "Playfair Display", Georgia, serif)',
                fontSize: '16px',
                lineHeight: 1.45,
                fontStyle: 'italic',
              }}
            >
              {chain?.plain ?? 'Pulled from your listening cluster.'}
            </p>
          )}
        </div>

        {/* Structured signals — the nerd view */}
        <dl className="space-y-3" aria-label="Recommendation signals">
          {chain?.seed && (
            <SignalRow label="Seed track">
              <span style={{ fontFamily: 'var(--font-body)' }}>{chain.seed.title}</span>
              <span className="text-[var(--text-tertiary)]"> — {chain.seed.artist}</span>
            </SignalRow>
          )}

          <SignalRow label="Sonic similarity">
            <SimilarityBar value={chain?.similarity ?? 0} />
          </SignalRow>

          <SignalRow label="Cluster">
            <span className="italic" style={{ fontFamily: 'var(--font-body)' }}>
              {chain?.cluster ?? 'Late-night listening'}
            </span>
          </SignalRow>

          <SignalRow label="Novelty">
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px' }}>
              {chain?.noveltyReason ?? 'Pulled from a familiar cluster'}
            </span>
          </SignalRow>
        </dl>

        {/* Footer note */}
        <p
          className="mt-5 text-[var(--text-tertiary)] uppercase"
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '9px',
            letterSpacing: '0.08em',
          }}
        >
          {cached ? 'Cached explanation' : 'Generated by Halftone'} · Recommendations are
          content-first, never paid placement
        </p>

        {error && (
          <p
            className="mt-2 text-[var(--text-tertiary)]"
            style={{ fontFamily: 'var(--font-mono)', fontSize: '10px' }}
          >
            {error}
          </p>
        )}
      </motion.div>
    </div>
  );
}

function SignalRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}): ReactNode {
  return (
    <div className="flex items-start gap-3">
      <dt
        className="uppercase text-[var(--text-tertiary)] flex-shrink-0"
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '10px',
          letterSpacing: '0.08em',
          minWidth: 112,
          paddingTop: 2,
        }}
      >
        {label}
      </dt>
      <dd className="text-[var(--text-primary)] flex-1 min-w-0" style={{ fontSize: '13px' }}>
        {children}
      </dd>
    </div>
  );
}

function SimilarityBar({ value }: { value: number }): ReactNode {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className="flex items-center gap-2 w-full">
      <div
        className="flex-1"
        style={{
          background: 'var(--bg-inset)',
          height: 8,
          border: '1px solid var(--border)',
          position: 'relative',
        }}
      >
        <div
          style={{
            background: 'var(--ink)',
            height: '100%',
            width: `${pct}%`,
            transition: 'width 240ms ease-out',
          }}
        />
      </div>
      <span
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '11px',
          color: 'var(--text-primary)',
          minWidth: 36,
          textAlign: 'right',
        }}
      >
        {pct}%
      </span>
    </div>
  );
}

export default WhyChip;
