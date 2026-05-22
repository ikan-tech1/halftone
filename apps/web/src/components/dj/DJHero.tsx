/**
 * DJHero — first-visit / empty-state composition for /dj.
 *
 * HALFTONE_SPEC.md §4.7 first-visit state:
 *   - Editorial italic "Hi. I'm The DJ."
 *   - 4 starter chips that send as new prompts
 *
 * Sits inside the scroll container so it scrolls away as soon as the
 * conversation begins. No separate loading state — the catalog hook
 * preloads; if it lags we show the hero anyway and chips just work.
 *
 * "WHAT'S IN THE AIR" panel (fills the empty space between starter cards
 * and the composer): a time-of-day italic caption + three small track
 * cards from the catalog that match the current vibe. Clicking a card
 * plays it via the playerStore. The panel only renders once the catalog
 * has loaded — no skeleton, no jank.
 */

import { motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { useCatalog } from '../../hooks/useCatalog';
import type { CatalogTrack } from '../../stores/playerStore';
import { DJTrackCard } from './DJTrackCard';

const STARTER_PROMPTS = [
  'Recommend me ambient for tonight',
  'What should I play right now',
  'Make me a playlist for studying',
  'Tell me about a deep cut',
];

interface DJHeroProps {
  onChip: (prompt: string) => void;
  onPlayTrack?: (track: CatalogTrack) => void;
  onQueueTrack?: (track: CatalogTrack) => void;
}

// ---------------------------------------------------------------------------
// Time-of-day vibe — drives the italic caption AND which genres bubble up
// ---------------------------------------------------------------------------

interface TimeVibe {
  /** Mono kicker that runs above the italic caption. */
  kicker: string;
  /** One-sentence italic display caption — voice of the DJ. */
  caption: string;
  /** Lowercase genre tokens to prefer when picking the three tracks. */
  preferGenres: string[];
}

function vibeForHour(hour: number): TimeVibe {
  if (hour >= 23 || hour < 3) {
    return {
      kicker: 'In the air right now',
      caption: 'Past midnight — synthetic, late, alone.',
      preferGenres: ['ambient', 'electronic', 'electronica', 'experimental'],
    };
  }
  if (hour < 6) {
    return {
      kicker: 'In the air right now',
      caption: 'The small hours — drifting, almost asleep.',
      preferGenres: ['ambient', 'experimental', 'jazz'],
    };
  }
  if (hour < 10) {
    return {
      kicker: 'In the air right now',
      caption: 'Morning — let me wake the room up gently.',
      preferGenres: ['folk', 'jazz', 'ambient'],
    };
  }
  if (hour < 14) {
    return {
      kicker: 'In the air right now',
      caption: 'Midday — keep the engine warm without burning it out.',
      preferGenres: ['electronic', 'electronica', 'folk'],
    };
  }
  if (hour < 18) {
    return {
      kicker: 'In the air right now',
      caption: 'Afternoon — something to think alongside.',
      preferGenres: ['jazz', 'experimental', 'folk'],
    };
  }
  if (hour < 21) {
    return {
      kicker: 'In the air right now',
      caption: 'Early evening — golden hour, slightly louder.',
      preferGenres: ['folk', 'jazz', 'electronic'],
    };
  }
  return {
    kicker: 'In the air right now',
    caption: 'Late evening — wind down, no hurry.',
    preferGenres: ['ambient', 'jazz', 'electronica'],
  };
}

/** Pick 3 tracks from the catalog that match the time-of-day preferred genres. */
function pickVibeTracks(catalog: CatalogTrack[], preferGenres: string[]): CatalogTrack[] {
  if (catalog.length === 0) return [];
  const lowered = preferGenres.map((g) => g.toLowerCase());
  const matches = catalog.filter((t) => {
    const g = (t.genre ?? '').toLowerCase();
    return lowered.some((p) => g.includes(p));
  });
  const pool = matches.length >= 3 ? matches : catalog;
  // Stable pseudo-random pick: hash by id so the same vibe shows the same 3
  // tracks across re-renders within an hour. We re-hash on the hour change.
  const seed = `${new Date().getHours()}`;
  const sorted = pool
    .map((t) => ({ t, score: hashCode(`${seed}:${t.id}`) }))
    .sort((a, b) => a.score - b.score)
    .map((x) => x.t);
  return sorted.slice(0, 3);
}

function hashCode(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) | 0;
  }
  return h;
}

export function DJHero({ onChip, onPlayTrack, onQueueTrack }: DJHeroProps) {
  const { tracks: catalog } = useCatalog();

  // Re-evaluate vibe when the hour ticks — keeps the caption fresh without
  // an extra subscription. The component only renders on /dj first-visit so
  // a single setInterval is cheap.
  const [hour, setHour] = useState<number>(() => new Date().getHours());
  useEffect(() => {
    const tick = () => {
      const h = new Date().getHours();
      setHour((prev) => (prev === h ? prev : h));
    };
    const handle = setInterval(tick, 60_000);
    return () => clearInterval(handle);
  }, []);

  const vibe = useMemo(() => vibeForHour(hour), [hour]);
  const vibeTracks = useMemo(
    () => pickVibeTracks(catalog, vibe.preferGenres),
    [catalog, vibe.preferGenres],
  );

  const handlePlay = (track: CatalogTrack) => onPlayTrack?.(track);
  const handleQueue = (track: CatalogTrack) => onQueueTrack?.(track);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.52, ease: [0.16, 1.04, 0.32, 1.02] }}
      className="max-w-[640px] mx-auto pt-12 pb-12"
    >
      <p
        className="uppercase mb-6"
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '10px',
          letterSpacing: '0.12em',
          color: 'var(--ochre)',
        }}
      >
        Issue 01 · Side A · Now spinning
      </p>
      <h2
        className="italic mb-6"
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(48px, 8vw, 96px)',
          lineHeight: 0.95,
          letterSpacing: '-0.02em',
          color: 'var(--text-primary)',
        }}
      >
        Hi. I’m The DJ.
      </h2>
      <p
        style={{
          fontFamily: 'var(--font-body)',
          fontSize: '17px',
          lineHeight: 1.55,
          color: 'var(--text-secondary)',
          maxWidth: '52ch',
        }}
      >
        Tell me what room you’re in, what era you’re hunting, what mood you need to break. I listen,
        I queue, I tell you why. No labels. No paid promotion. Your taste, sharpened.
      </p>

      <div className="mt-8 grid sm:grid-cols-2 gap-2">
        {STARTER_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => onChip(prompt)}
            className="text-left p-4 transition-colors focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            style={{
              border: '1px solid var(--ink)',
              background: 'transparent',
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-body)',
              fontSize: '15px',
              lineHeight: 1.4,
              transition: 'background 120ms var(--ease-poster), color 120ms var(--ease-poster)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'var(--ink)';
              e.currentTarget.style.color = 'var(--paper)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.color = 'var(--text-primary)';
            }}
            onFocus={(e) => {
              e.currentTarget.style.background = 'var(--ink)';
              e.currentTarget.style.color = 'var(--paper)';
            }}
            onBlur={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.color = 'var(--text-primary)';
            }}
          >
            <span
              className="block uppercase mb-2"
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '9px',
                letterSpacing: '0.12em',
                color: 'inherit',
                opacity: 0.6,
              }}
            >
              Start a thread
            </span>
            <span
              className="italic"
              style={{ fontFamily: 'var(--font-display)', fontSize: '20px', lineHeight: 1.2 }}
            >
              {prompt}
            </span>
          </button>
        ))}
      </div>

      {/* WHAT'S IN THE AIR — fills the visual gap below the starter cards */}
      {vibeTracks.length > 0 && (
        <section
          className="mt-10 pt-8"
          style={{ borderTop: '1px solid var(--border)' }}
          aria-labelledby="dj-vibe-kicker"
        >
          <p
            id="dj-vibe-kicker"
            className="uppercase mb-3"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              letterSpacing: '0.14em',
              color: 'var(--ochre)',
              margin: 0,
            }}
          >
            {vibe.kicker}
          </p>
          <p
            className="italic mb-5"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '22px',
              lineHeight: 1.25,
              letterSpacing: '-0.01em',
              color: 'var(--text-primary)',
              margin: 0,
            }}
          >
            {vibe.caption}
          </p>
          <div className="space-y-2">
            {vibeTracks.map((track) => (
              <DJTrackCard key={track.id} track={track} onPlay={handlePlay} onQueue={handleQueue} />
            ))}
          </div>
          <p
            className="mt-4 uppercase"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '9px',
              letterSpacing: '0.12em',
              color: 'var(--text-tertiary)',
              margin: '16px 0 0',
            }}
          >
            Picked by the DJ from the catalog — ask for something else and the room shifts.
          </p>
        </section>
      )}
    </motion.div>
  );
}
