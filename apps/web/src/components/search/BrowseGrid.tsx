/**
 * BrowseGrid — editorial magazine layout of genre tiles for the empty state.
 *
 * HALFTONE_SPEC §4.4 — never 12 identical squares; asymmetric magazine layout.
 * Tiles use bold Riso colors with halftone-dot overlays + display italic type.
 *
 * Click a tile → fires a federated search via /api/search (YouTube + IA +
 * Jamendo + local) using the tile's curated `query` field. Each query is an
 * OR-expanded keyword set so a click on "Soft Rock" returns 30+ tracks across
 * artists, not just whatever happens to be tagged `soft rock` in the seed.
 *
 * Wedge over Spotify: the same federated search the input drives also powers
 * Browse — clicks never bottom out into a 5-result dead end.
 */

import { motion, useReducedMotion } from 'framer-motion';

interface GenreTile {
  id: string;
  label: string;
  /** Caption above the title — magazine kicker style. */
  kicker: string;
  /**
   * Rich OR-expanded search query fed to /api/search when this tile is
   * clicked. Multi-term so federated providers return broad results across
   * many artists / sub-genres — not a single bare label.
   */
  query: string;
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

// 12 magazine-bento tiles covering the spec's genre canon. Each query is
// OR-expanded so federation always returns a thick slice across providers.
const TILES: GenreTile[] = [
  {
    id: 'ambient',
    label: 'Ambient',
    kicker: 'Late Night',
    query: 'ambient OR drone OR atmospheric OR "brian eno" OR "nala sinephro" OR "harold budd"',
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
    query: 'jazz OR "john coltrane" OR "miles davis" OR mingus OR "alice coltrane" OR "bill evans"',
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
    query: 'electronic OR techno OR house OR "aphex twin" OR "boards of canada" OR idm',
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
    query: 'classical OR bach OR beethoven OR debussy OR chopin OR "philip glass" OR minimalism',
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
    query: '"post-rock" OR "godspeed you" OR mogwai OR "explosions in the sky" OR slint',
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
    query:
      'folk OR "vashti bunyan" OR "nick drake" OR "joni mitchell" OR "bonnie prince billy" OR singer-songwriter',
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
    query: 'lo-fi OR lofi OR "j dilla" OR nujabes OR chillhop OR "study beats"',
    background: 'var(--ht-hot-coral)',
    foreground: 'var(--ht-ink)',
    colSpan: 2,
    rowSpan: 1,
    dot: 12,
    size: 30,
  },
  {
    id: 'experimental',
    label: 'Experimental',
    kicker: 'Outer Limits',
    query: 'experimental OR avant-garde OR "tim hecker" OR "fennesz" OR noise OR drone',
    background: 'var(--ht-acid-lime)',
    foreground: 'var(--ht-ink)',
    colSpan: 2,
    rowSpan: 1,
    dot: 12,
    size: 26,
  },
  {
    id: 'soft-rock',
    label: 'Soft Rock',
    kicker: '70s AM',
    query:
      '"soft rock" OR "carole king" OR "james taylor" OR "fleetwood mac" OR "stevie nicks" OR "yacht rock"',
    background: '#FF5B5B',
    foreground: 'var(--ht-ink)',
    colSpan: 4,
    rowSpan: 1,
    dot: 14,
    size: 36,
  },
  {
    id: 'soul',
    label: 'Soul · R&B',
    kicker: 'Slow Burn',
    query: 'soul OR "marvin gaye" OR "curtis mayfield" OR "d\'angelo" OR "erykah badu" OR neo-soul',
    background: '#2E1A47',
    foreground: 'var(--ht-paper)',
    colSpan: 4,
    rowSpan: 1,
    dot: 14,
    size: 34,
  },
  {
    id: 'blues',
    label: 'Blues',
    kicker: 'Delta',
    query: 'blues OR "robert johnson" OR "muddy waters" OR "howlin wolf" OR "lightnin hopkins"',
    background: '#3B2A1C',
    foreground: 'var(--ht-paper)',
    colSpan: 4,
    rowSpan: 1,
    dot: 12,
    size: 32,
  },
  {
    id: 'dub',
    label: 'Dub',
    kicker: 'Echo Chamber',
    query: 'dub OR "lee perry" OR "king tubby" OR "augustus pablo" OR "scientist" OR reggae',
    background: 'var(--ht-acid-lime)',
    foreground: 'var(--ht-ink)',
    colSpan: 4,
    rowSpan: 1,
    dot: 12,
    size: 34,
  },
];

interface BrowseGridProps {
  /**
   * Invoked with (displayLabel, query) when a tile is clicked. The displayLabel
   * is the short human-readable name; `query` is the OR-expanded federated
   * search string that should be fed to /api/search.
   */
  onPick: (label: string, query: string) => void;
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
            onClick={() => onPick(tile.label, tile.query)}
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
