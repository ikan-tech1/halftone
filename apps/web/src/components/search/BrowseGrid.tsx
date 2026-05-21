/**
 * BrowseGrid — editorial magazine layout of genre tiles for the empty state.
 *
 * HALFTONE_SPEC §4.4 — never 12 identical squares; asymmetric magazine layout.
 * Tiles use bold Riso colors with halftone-dot overlays + display italic type.
 * Click a tile → seeds the search input.
 */

import { motion, useReducedMotion } from 'framer-motion';

interface GenreTile {
  id: string;
  label: string;
  /** Caption above the title — magazine kicker style. */
  kicker: string;
  background: string;
  foreground: string;
  /** Bento layout — col-span / row-span on the 12-col x 4-row grid. */
  colSpan: number;
  rowSpan: number;
  /** Dot pattern density px. */
  dot: number;
  /** Type size px at desktop. */
  size: number;
  /** Optional second-line metadata. */
  meta?: string;
}

const TILES: GenreTile[] = [
  {
    id: 'ambient',
    label: 'Ambient',
    kicker: 'Late Night',
    background: 'var(--ht-bruise)',
    foreground: 'var(--ht-paper)',
    colSpan: 6,
    rowSpan: 2,
    dot: 28,
    size: 96,
    meta: 'Sinephro · Hecker · Eno',
  },
  {
    id: 'jazz',
    label: 'Jazz',
    kicker: 'Crate Dig',
    background: 'var(--ht-ochre)',
    foreground: 'var(--ht-ink)',
    colSpan: 3,
    rowSpan: 1,
    dot: 14,
    size: 44,
  },
  {
    id: 'electronic',
    label: 'Electronic',
    kicker: 'Floor Filler',
    background: 'var(--ht-risograph-orange)',
    foreground: 'var(--ht-paper)',
    colSpan: 3,
    rowSpan: 1,
    dot: 14,
    size: 36,
  },
  {
    id: 'classical',
    label: 'Classical',
    kicker: 'Score',
    background: 'var(--ht-cobalt)',
    foreground: 'var(--ht-paper)',
    colSpan: 4,
    rowSpan: 1,
    dot: 12,
    size: 38,
  },
  {
    id: 'post-rock',
    label: 'Post-rock',
    kicker: 'Cathedral',
    background: 'var(--ht-ink)',
    foreground: 'var(--ht-paper)',
    colSpan: 2,
    rowSpan: 1,
    dot: 10,
    size: 24,
  },
  {
    id: 'folk',
    label: 'Folk',
    kicker: 'Hearth',
    background: '#5B1A1A',
    foreground: 'var(--ht-paper)',
    colSpan: 4,
    rowSpan: 2,
    dot: 18,
    size: 56,
    meta: 'Bonnie ‘Prince’ Billy · Vashti Bunyan',
  },
  {
    id: 'lofi',
    label: 'Lo-fi',
    kicker: 'Static',
    background: 'var(--ht-hot-coral)',
    foreground: 'var(--ht-ink)',
    colSpan: 4,
    rowSpan: 1,
    dot: 12,
    size: 36,
  },
  {
    id: 'experimental',
    label: 'Experimental',
    kicker: 'Outer Limits',
    background: 'var(--ht-acid-lime)',
    foreground: 'var(--ht-ink)',
    colSpan: 4,
    rowSpan: 1,
    dot: 12,
    size: 32,
  },
];

interface BrowseGridProps {
  onPick: (label: string) => void;
}

export function BrowseGrid({ onPick }: BrowseGridProps) {
  const reduced = useReducedMotion();
  return (
    <section className="ht-browse" aria-label="Browse by genre">
      <header className="ht-browse__header">
        <p className="ht-browse__kicker">Browse</p>
        <h2 className="ht-browse__title">Start with a feeling.</h2>
      </header>

      <div className="ht-browse__grid" role="list">
        {TILES.map((tile, i) => (
          <motion.button
            key={tile.id}
            type="button"
            role="listitem"
            onClick={() => onPick(tile.label)}
            initial={reduced ? false : { opacity: 0, y: 10 }}
            animate={reduced ? undefined : { opacity: 1, y: 0 }}
            transition={{
              delay: reduced ? 0 : i * 0.04,
              duration: 0.34,
              ease: [0.16, 1.04, 0.32, 1.02],
            }}
            className="ht-browse__tile"
            style={{
              gridColumn: `span ${tile.colSpan}`,
              gridRow: `span ${tile.rowSpan}`,
              background: tile.background,
              color: tile.foreground,
            }}
            aria-label={`Browse ${tile.label}`}
          >
            <span
              className="ht-browse__dots"
              aria-hidden="true"
              style={{
                backgroundImage:
                  'radial-gradient(circle, rgba(244,239,230,0.18) 1px, transparent 1px)',
                backgroundSize: `${tile.dot}px ${tile.dot}px`,
              }}
            />
            <span className="ht-browse__kicker-line">{tile.kicker}</span>
            <span
              className="ht-browse__label"
              style={{ fontSize: `clamp(28px, ${tile.size / 10}vw, ${tile.size}px)` }}
            >
              {tile.label}
            </span>
            {tile.meta && <span className="ht-browse__meta">{tile.meta}</span>}
          </motion.button>
        ))}
      </div>

      <style>{`
        .ht-browse {
          margin-top: 8px;
        }
        .ht-browse__header {
          display: flex;
          flex-direction: column;
          gap: 6px;
          margin-bottom: 18px;
        }
        .ht-browse__kicker {
          font-family: var(--ht-font-mono);
          font-size: 10px;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: var(--ht-ochre);
          margin: 0;
        }
        .ht-browse__title {
          font-family: var(--ht-font-display);
          font-style: italic;
          font-size: clamp(32px, 5vw, 56px);
          line-height: 1;
          color: var(--ht-text);
          letter-spacing: -0.01em;
          margin: 0;
        }
        .ht-browse__grid {
          display: grid;
          grid-template-columns: repeat(12, 1fr);
          grid-auto-rows: minmax(150px, auto);
          gap: 12px;
        }
        .ht-browse__tile {
          position: relative;
          overflow: hidden;
          padding: 18px 20px 18px;
          border: 0;
          text-align: left;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          gap: 4px;
          isolation: isolate;
          min-height: 150px;
          transition: transform var(--ht-dur-micro) var(--ht-ease-poster);
        }
        .ht-browse__tile:hover {
          transform: translateY(-2px);
        }
        .ht-browse__tile:focus-visible {
          outline: 2px solid var(--ht-focus);
          outline-offset: -3px;
        }
        .ht-browse__dots {
          position: absolute;
          inset: 0;
          z-index: -1;
          opacity: 0.85;
          mix-blend-mode: screen;
          pointer-events: none;
        }
        .ht-browse__kicker-line {
          font-family: var(--ht-font-mono);
          font-size: 10px;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          opacity: 0.78;
          position: relative;
        }
        .ht-browse__label {
          font-family: var(--ht-font-display);
          font-style: italic;
          line-height: 0.92;
          letter-spacing: -0.02em;
          position: relative;
        }
        .ht-browse__meta {
          font-family: var(--ht-font-mono);
          font-size: 10px;
          letter-spacing: 0.06em;
          opacity: 0.74;
          margin-top: 6px;
          position: relative;
        }
        @media (max-width: 900px) {
          .ht-browse__grid {
            grid-template-columns: repeat(6, 1fr);
            grid-auto-rows: minmax(130px, auto);
          }
          .ht-browse__tile {
            grid-column: span 3 !important;
            grid-row: span 1 !important;
          }
          .ht-browse__tile:first-child {
            grid-column: span 6 !important;
          }
        }
        @media (max-width: 480px) {
          .ht-browse__grid {
            grid-template-columns: 1fr;
          }
          .ht-browse__tile,
          .ht-browse__tile:first-child {
            grid-column: span 1 !important;
            min-height: 110px;
          }
        }
      `}</style>
    </section>
  );
}
