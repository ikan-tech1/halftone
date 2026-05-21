/**
 * LoadingState — skeleton rows that fade in within 200ms.
 * After 400ms, swap to an animated halftone dot pattern (no spinners).
 *
 * HALFTONE_SPEC §4.4 — no spinners > 400ms; use halftone dot animation.
 */

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';

interface LoadingStateProps {
  /** Number of skeleton rows to show. */
  rows?: number;
  /** Label for screen readers + caption row. */
  label?: string;
}

export function LoadingState({ rows = 6, label = 'Searching every source' }: LoadingStateProps) {
  const reduced = useReducedMotion();
  const [showHalftone, setShowHalftone] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setShowHalftone(true), 400);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <div className="ht-loading" role="status" aria-live="polite">
      <span className="ht-loading__caption">{label}…</span>
      <AnimatePresence mode="wait">
        {!showHalftone ? (
          <motion.ul
            key="skeletons"
            className="ht-loading__list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            aria-hidden="true"
          >
            {Array.from({ length: rows }, (_, i) => (
              <motion.li
                key={`skel-${rows}-${i}`}
                className="ht-loading__row"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03, duration: 0.22 }}
              >
                <span className="ht-loading__art" />
                <span className="ht-loading__text">
                  <span className="ht-loading__line ht-loading__line--title" />
                  <span className="ht-loading__line ht-loading__line--caption" />
                </span>
              </motion.li>
            ))}
          </motion.ul>
        ) : (
          <motion.div
            key="halftone"
            className="ht-loading__halftone"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            aria-hidden="true"
            data-reduced={reduced ? 'true' : 'false'}
          >
            <div className="ht-loading__halftone-field" />
            <div className="ht-loading__halftone-field ht-loading__halftone-field--lag" />
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .ht-loading {
          position: relative;
          padding: 6px 0 12px;
        }
        .ht-loading__caption {
          display: block;
          font-family: var(--ht-font-mono);
          font-size: 10px;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: var(--ht-text-muted);
          margin-bottom: 12px;
        }
        .ht-loading__list {
          list-style: none;
          padding: 0;
          margin: 0;
        }
        .ht-loading__row {
          display: grid;
          grid-template-columns: 48px 1fr;
          gap: 14px;
          padding: 14px 6px;
          border-bottom: 1px solid var(--ht-rule);
          align-items: center;
        }
        .ht-loading__art {
          width: 48px;
          height: 48px;
          background: linear-gradient(
            90deg,
            var(--ht-surface-sunk) 0%,
            color-mix(in srgb, var(--ht-text) 6%, var(--ht-surface-sunk)) 50%,
            var(--ht-surface-sunk) 100%
          );
          background-size: 200% 100%;
          animation: ht-loading-shimmer 1.4s var(--ht-ease-confident) infinite;
        }
        .ht-loading__text {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .ht-loading__line {
          display: block;
          height: 14px;
          background: linear-gradient(
            90deg,
            var(--ht-surface-sunk) 0%,
            color-mix(in srgb, var(--ht-text) 6%, var(--ht-surface-sunk)) 50%,
            var(--ht-surface-sunk) 100%
          );
          background-size: 200% 100%;
          animation: ht-loading-shimmer 1.4s var(--ht-ease-confident) infinite;
        }
        .ht-loading__line--title {
          width: 62%;
        }
        .ht-loading__line--caption {
          height: 10px;
          width: 38%;
        }
        .ht-loading__halftone {
          position: relative;
          height: 220px;
          overflow: hidden;
          border-top: 1px solid var(--ht-rule);
          border-bottom: 1px solid var(--ht-rule);
        }
        .ht-loading__halftone-field {
          position: absolute;
          inset: -10%;
          background-image: radial-gradient(
            circle,
            color-mix(in srgb, var(--ht-risograph-orange) 60%, transparent) 1.2px,
            transparent 1.6px
          );
          background-size: 16px 16px;
          animation: ht-loading-drift 7s linear infinite;
          opacity: 0.7;
        }
        .ht-loading__halftone-field--lag {
          background-image: radial-gradient(
            circle,
            color-mix(in srgb, var(--ht-cobalt) 55%, transparent) 1.2px,
            transparent 1.6px
          );
          background-size: 24px 24px;
          animation:
            ht-loading-drift 11s linear infinite reverse,
            ht-loading-breathe 3.2s var(--ht-ease-poster) infinite;
          mix-blend-mode: multiply;
          opacity: 0.55;
        }
        .ht-loading__halftone[data-reduced="true"] .ht-loading__halftone-field,
        .ht-loading__halftone[data-reduced="true"] .ht-loading__halftone-field--lag {
          animation: none;
        }
        @keyframes ht-loading-shimmer {
          0% { background-position: 100% 0; }
          100% { background-position: -100% 0; }
        }
        @keyframes ht-loading-drift {
          from { background-position: 0 0; }
          to { background-position: 320px 240px; }
        }
        @keyframes ht-loading-breathe {
          0%, 100% { opacity: 0.4; transform: scale(1); }
          50% { opacity: 0.7; transform: scale(1.02); }
        }
        @media (prefers-reduced-motion: reduce) {
          .ht-loading__art,
          .ht-loading__line,
          .ht-loading__halftone-field,
          .ht-loading__halftone-field--lag {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}
