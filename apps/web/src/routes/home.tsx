/**
 * Home route — "Today's Halftone"
 *
 * DESIGN_MANIFESTO constraints:
 * - Single hero takes 70% of viewport, magazine-cover style
 * - No "Made for You" wall of 12 identical squares
 * - No infinite-scroll algorithmic feed
 * - Editorial New italic for hero title
 * - One hero motion: cover-wall parallax on scroll
 * - AI DJ pill at top, pulsing when new mix is available
 */

import { motion } from 'framer-motion';
import { Calendar, ChevronRight, Clock, Disc3, Headphones, Mic2, Music, Play } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePlayerStore } from '../stores/playerStore';
import { useUIStore } from '../stores/uiStore';
import { cn } from '../utils/cn';

// Seed data representing Today's Halftone editorial hero
const TODAY_HERO = {
  title: 'Slowcore Sunday',
  subtitle: 'Low-tempo, high-feeling. For the in-between hours.',
  coverGradient: 'linear-gradient(135deg, #5B1A1A 0%, #E2A93B 100%)',
  trackCount: 28,
  duration: '1h 52m',
  curatedAt: '8:00 AM',
};

const SHELVES = [
  {
    id: 'todays-halftone',
    label: "Today's Halftone",
    sublabel: 'Refreshed 4× daily',
    badgeColor: '#C8FF00',
    badgeText: 'NEW',
    items: [
      {
        id: '1',
        title: 'Slowcore Sunday',
        artist: 'Various',
        duration: '1h 52m',
        color: '#5B1A1A',
      },
      {
        id: '2',
        title: 'Micro-cluster: Post-Rock Chamber',
        artist: 'Halftone',
        duration: '2h 04m',
        color: '#1E3FFF',
      },
      {
        id: '3',
        title: 'Discover Friday',
        artist: 'Halftone',
        duration: '1h 30m',
        color: '#3B0F4A',
      },
    ],
  },
  {
    id: 'recent',
    label: 'Continue listening',
    sublabel: null,
    badgeColor: null,
    badgeText: null,
    items: [
      { id: '4', title: 'Be the Cowboy', artist: 'Mitski', duration: '33m', color: '#5B1A1A' },
      {
        id: '5',
        title: 'Fetch the Bolt Cutters',
        artist: 'Fiona Apple',
        duration: '51m',
        color: '#E2A93B',
      },
      {
        id: '6',
        title: 'Titanic Rising',
        artist: 'Weyes Blood',
        duration: '42m',
        color: '#3B0F4A',
      },
      { id: '7', title: 'Punisher', artist: 'Phoebe Bridgers', duration: '42m', color: '#1E3FFF' },
    ],
  },
  {
    id: 'concerts',
    label: 'Live near you',
    sublabel: 'Next 90 days · within 100mi',
    badgeColor: null,
    badgeText: null,
    items: [
      {
        id: 'c1',
        title: 'Big Thief',
        artist: 'Brooklyn Steel · 6 weeks',
        duration: null,
        color: '#FF4D2E',
      },
      {
        id: 'c2',
        title: 'Phoebe Bridgers',
        artist: 'Radio City · 8 weeks',
        duration: null,
        color: '#E2A93B',
      },
      {
        id: 'c3',
        title: 'Weyes Blood',
        artist: 'Beacon Theatre · 10 weeks',
        duration: null,
        color: '#3B0F4A',
      },
    ],
  },
];

export default function HomeRoute() {
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const setActiveSection = useUIStore((s) => s.setActiveSection);
  const [djPulse, setDjPulse] = useState(true);

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-[var(--bg)]">
      {/* The DJ pill — single accent unread dot, no Sparkles iconography */}
      <div className="sticky top-0 z-10 flex justify-center pt-4 pb-2 bg-[var(--ht-surface)]">
        <motion.button
          onClick={() => window.location.assign('/dj')}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className={cn(
            'flex items-center gap-2 px-4 py-2 border border-[var(--ht-rule-strong)]',
            'bg-[var(--ht-surface-lift)] text-[var(--ht-text)]',
            'font-machine text-xs font-semibold tracking-wide',
            'transition-all duration-200',
          )}
          aria-label="Open the DJ — new mix ready"
        >
          <span
            className={cn(
              'w-2 h-2 rounded-full bg-[var(--ht-accent)]',
              djPulse && 'animate-ht-pulse',
            )}
            aria-hidden="true"
          />
          The DJ
          <span className="text-[var(--ht-text-muted)] font-normal">— new mix ready</span>
        </motion.button>
      </div>

      {/* Hero — 70% viewport, magazine-cover style */}
      <section aria-label="Today's Halftone hero" className="px-4 md:px-6 pt-2 pb-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.52, ease: [0.16, 1.04, 0.32, 1.02] }}
          className="relative w-full overflow-hidden cursor-pointer"
          style={{ minHeight: '60vh', background: TODAY_HERO.coverGradient }}
          onClick={() => setActiveSection('discover')}
          role="button"
          tabIndex={0}
          aria-label={`Play ${TODAY_HERO.title}`}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') setActiveSection('discover');
          }}
        >
          {/* Halftone dot field overlay (idle/ambient pattern) */}
          <div
            className="absolute inset-0 pointer-events-none"
            aria-hidden="true"
            style={{
              backgroundImage:
                'radial-gradient(circle, rgba(244,239,230,0.15) 1px, transparent 1px)',
              backgroundSize: '20px 20px',
            }}
          />

          {/* Editorial typography — cropped hero title */}
          <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
            <p
              className="ht-mono text-[var(--paper)] opacity-70 mb-2 uppercase tracking-widest"
              style={{ fontSize: '10px' }}
            >
              Today's Halftone · {TODAY_HERO.curatedAt} · {TODAY_HERO.trackCount} tracks ·{' '}
              {TODAY_HERO.duration}
            </p>
            {/* Hero title — PP Editorial New italic at album-cover scale,
                cropped off the left edge per DESIGN_MANIFESTO §4. */}
            <h1
              className="font-display italic font-bold leading-[0.9] text-[var(--ht-paper)] overflow-hidden"
              style={{
                fontSize: 'clamp(96px, 14vw, 180px)',
                letterSpacing: '-0.03em',
                marginLeft: '-12px' /* deliberate magazine-cover bleed */,
              }}
            >
              {TODAY_HERO.title}
            </h1>
            <p
              className="mt-3 text-[var(--paper)] opacity-80 max-w-lg"
              style={{ fontFamily: 'var(--font-body)', fontSize: '14px' }}
            >
              {TODAY_HERO.subtitle}
            </p>

            <div className="flex items-center gap-3 mt-5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  togglePlay();
                }}
                className="flex items-center gap-2 px-5 py-2.5 bg-[var(--paper)] text-[var(--ink)] font-semibold text-sm"
                aria-label={isPlaying ? "Pause Today's Halftone" : "Play Today's Halftone"}
              >
                <Play size={14} fill="currentColor" aria-hidden="true" />
                Play
              </button>
              <button
                type="button"
                className="px-5 py-2.5 border border-[var(--paper)] text-[var(--paper)] text-sm font-semibold"
                aria-label="Learn more about this mix"
              >
                About this mix
              </button>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Shelves */}
      <div className="pb-32 space-y-8 px-4 md:px-6">
        {SHELVES.map((shelf, shelfIdx) => (
          <section key={shelf.id} aria-labelledby={`shelf-${shelf.id}`}>
            <div className="flex items-baseline justify-between mb-4">
              <div className="flex items-center gap-3">
                <h2
                  id={`shelf-${shelf.id}`}
                  className="font-semibold text-[var(--text-primary)]"
                  style={{
                    fontFamily: 'var(--font-body)',
                    fontSize: '15px',
                    letterSpacing: '-0.01em',
                  }}
                >
                  {shelf.label}
                </h2>
                {shelf.badgeText && (
                  <span
                    className="px-2 py-0.5 text-[10px] font-bold tracking-widest"
                    style={{
                      background: shelf.badgeColor ?? '#C8FF00',
                      color: '#0B0A07',
                      fontFamily: 'var(--font-mono)',
                    }}
                    aria-label={`New: ${shelf.label}`}
                  >
                    {shelf.badgeText}
                  </span>
                )}
                {shelf.sublabel && (
                  <span
                    className="ht-mono text-[var(--text-tertiary)]"
                    style={{ fontSize: '11px' }}
                  >
                    {shelf.sublabel}
                  </span>
                )}
              </div>
              <button
                type="button"
                className="flex items-center gap-1 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors"
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11px',
                  letterSpacing: '0.04em',
                }}
                aria-label={`See all ${shelf.label}`}
              >
                See all <ChevronRight size={12} aria-hidden="true" />
              </button>
            </div>

            <div className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory -mx-4 md:-mx-6 px-4 md:px-6">
              {shelf.items.map((item, i) => (
                <motion.button
                  key={item.id}
                  type="button"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: shelfIdx * 0.08 + i * 0.04,
                    duration: 0.42,
                    ease: [0.16, 1.04, 0.32, 1.02],
                  }}
                  className={cn(
                    'relative flex-shrink-0 snap-start overflow-hidden group',
                    'text-left transition-transform duration-200',
                    shelf.id === 'concerts' ? 'w-52' : 'w-40 md:w-48',
                  )}
                  style={{
                    aspectRatio: '1 / 1',
                    background: item.color,
                  }}
                  aria-label={`Play ${item.title}`}
                >
                  {/* Halftone dot field */}
                  <div
                    className="absolute inset-0"
                    aria-hidden="true"
                    style={{
                      backgroundImage:
                        'radial-gradient(circle, rgba(244,239,230,0.12) 1px, transparent 1px)',
                      backgroundSize: '16px 16px',
                    }}
                  />

                  {/* Icon */}
                  <div className="absolute top-3 left-3" aria-hidden="true">
                    {shelf.id === 'concerts' ? (
                      <Mic2 size={16} className="text-[var(--ht-paper)] opacity-60" />
                    ) : shelf.id === 'todays-halftone' ? (
                      // Halftone-dot ink stamp instead of Sparkles — the
                      // riso-mark is the AI affordance, not generic AI iconography.
                      <span
                        className="block w-4 h-4 rounded-full"
                        style={{ background: 'var(--ht-acid-lime)' }}
                      />
                    ) : (
                      <Headphones size={16} className="text-[var(--ht-paper)] opacity-60" />
                    )}
                  </div>

                  {/* Play button on hover */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-10 h-10 rounded-full bg-[var(--paper)] flex items-center justify-center">
                      <Play size={14} fill="currentColor" className="text-[var(--ink)] ml-0.5" />
                    </div>
                  </div>

                  {/* Text */}
                  <div className="absolute bottom-0 left-0 right-0 p-3">
                    <p
                      className="font-semibold text-[var(--paper)] leading-tight truncate"
                      style={{ fontFamily: 'var(--font-body)', fontSize: '13px' }}
                    >
                      {item.title}
                    </p>
                    <p
                      className="ht-mono text-[var(--paper)] opacity-65 mt-0.5 truncate"
                      style={{ fontSize: '10px' }}
                    >
                      {item.artist}
                      {item.duration && ` · ${item.duration}`}
                    </p>
                  </div>
                </motion.button>
              ))}
            </div>
          </section>
        ))}

        {/* Connect a source — empty state nudge */}
        <section aria-label="Connect your music library">
          <div
            className="border border-[var(--border-strong)] p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4"
            style={{ background: 'var(--bg-inset)' }}
          >
            <div className="w-10 h-10 flex items-center justify-center border border-[var(--border-strong)] flex-shrink-0">
              <Music size={18} className="text-[var(--text-secondary)]" aria-hidden="true" />
            </div>
            <div className="flex-1 min-w-0">
              <p
                className="font-semibold text-[var(--text-primary)]"
                style={{ fontFamily: 'var(--font-body)', fontSize: '14px' }}
              >
                Connect Apple Music or Spotify
              </p>
              <p className="text-[var(--text-secondary)] mt-0.5" style={{ fontSize: '13px' }}>
                Your library, on Halftone. We never see your payment details.
              </p>
            </div>
            <Link
              to="/settings/sources"
              className="ht-btn flex-shrink-0"
              style={{ fontSize: '13px', padding: '8px 16px' }}
            >
              Connect
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
