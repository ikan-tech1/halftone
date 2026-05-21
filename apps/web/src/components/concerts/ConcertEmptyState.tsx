/**
 * ConcertEmptyState — editorial empty hero shown when no Bandsintown
 * key is configured (HALFTONE_SPEC.md §4.9 "Without Bandsintown key").
 *
 * Hero italic "Live music finds you here." + mono caption + body
 * explanation + link to /settings/sources. The fallback recordings shelf
 * is rendered by the parent route once this hero is on the page.
 */

import { motion } from 'framer-motion';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

export function ConcertEmptyState() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.52, ease: [0.16, 1.04, 0.32, 1.02] }}
      aria-label="Concerts not connected to Bandsintown"
      className="relative w-full overflow-hidden"
      style={{
        background: 'var(--ink)',
        minHeight: 'clamp(380px, 56vh, 560px)',
      }}
    >
      {/* Halftone field — paper dots on ink canvas */}
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
        style={{
          backgroundImage: 'radial-gradient(circle, rgba(244,239,230,0.18) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      />

      {/* Risograph orange diagonal accent band (subtle screen-print energy) */}
      <div
        className="absolute pointer-events-none"
        aria-hidden="true"
        style={{
          top: '20%',
          right: '-10%',
          width: '60%',
          height: '6px',
          background: 'var(--risograph-orange)',
          transform: 'rotate(-8deg)',
          opacity: 0.85,
        }}
      />
      <div
        className="absolute pointer-events-none"
        aria-hidden="true"
        style={{
          top: '22%',
          right: '-10%',
          width: '60%',
          height: '2px',
          background: 'var(--acid-lime)',
          transform: 'rotate(-8deg)',
          opacity: 0.6,
        }}
      />

      <div
        className="relative h-full flex flex-col justify-between"
        style={{ minHeight: 'inherit' }}
      >
        <div className="px-5 md:px-10 pt-7 md:pt-10">
          <p
            className="uppercase"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              letterSpacing: '0.12em',
              color: 'var(--paper)',
              opacity: 0.7,
            }}
          >
            Concerts · We're not connected to Bandsintown yet
          </p>
        </div>

        <div className="px-5 md:px-10 md:max-w-[80%]">
          <h1
            className="italic"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(64px, 9vw, 132px)',
              lineHeight: 0.88,
              letterSpacing: '-0.03em',
              color: 'var(--paper)',
              marginLeft: '-0.05em',
            }}
          >
            Live music
            <br />
            finds you here.
          </h1>
        </div>

        <div className="px-5 md:px-10 pb-7 md:pb-10 mt-6 md:mt-8 md:max-w-[64%]">
          <p
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: '15px',
              lineHeight: 1.55,
              color: 'var(--paper)',
              opacity: 0.86,
            }}
          >
            Add a Bandsintown app id in{' '}
            <span style={{ color: 'var(--acid-lime)' }}>Settings → Sources</span> to light this up.
            Until then, here are recent live recordings from your saved artists — cratedigging while
            we wait.
          </p>

          <div className="flex flex-wrap gap-3 mt-5">
            <Link
              to="/settings/sources"
              className="inline-flex items-center gap-2 px-5 py-3 transition-colors"
              style={{
                background: 'var(--risograph-orange)',
                color: 'var(--paper)',
                fontFamily: 'var(--font-body)',
                fontSize: '14px',
                fontWeight: 600,
                letterSpacing: '-0.01em',
                transitionDuration: 'var(--ht-dur-micro)',
                transitionTimingFunction: 'var(--ht-ease-poster)',
              }}
              aria-label="Connect Bandsintown in Settings"
            >
              Connect Bandsintown
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
            <a
              href="https://www.bandsintown.com/?came_from=257"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 transition-colors"
              style={{
                background: 'transparent',
                color: 'var(--paper)',
                border: '1px solid var(--paper)',
                fontFamily: 'var(--font-body)',
                fontSize: '14px',
                fontWeight: 600,
                letterSpacing: '-0.01em',
                transitionDuration: 'var(--ht-dur-micro)',
                transitionTimingFunction: 'var(--ht-ease-poster)',
              }}
              onPointerEnter={(e) => {
                e.currentTarget.style.background = 'var(--paper)';
                e.currentTarget.style.color = 'var(--ink)';
              }}
              onPointerLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = 'var(--paper)';
              }}
            >
              Browse on Bandsintown
              <ExternalLink size={12} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
