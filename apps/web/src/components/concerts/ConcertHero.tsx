/**
 * ConcertHero — top-match concert at the head of /concerts
 * (HALFTONE_SPEC.md §4.9). Italic display artist name, bleed-right
 * artist photo with halftone-dot overlay, mono caption row, Risograph
 * Orange "Get tickets" CTA + outline "Save artist" button.
 *
 * The hero is the page's single largest type. It crops the artist name
 * happily on narrow viewports (overflow-hidden + clamp font size) so the
 * magazine-cover treatment survives at 375px.
 */

import { motion } from 'framer-motion';
import { Bookmark, ExternalLink, MapPin, Ticket } from 'lucide-react';
import type { Concert } from './types';

interface Props {
  concert: Concert;
  saved: boolean;
  onSaveToggle: () => void;
  onTickets: () => void;
}

function formatDate(iso: string): string {
  try {
    const d = new Date(`${iso}T00:00:00`);
    if (Number.isNaN(d.getTime())) return iso;
    return d
      .toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
      .toUpperCase();
  } catch {
    return iso;
  }
}

export function ConcertHero({ concert, saved, onSaveToggle, onTickets }: Props) {
  const dateLabel = formatDate(concert.date);
  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.52, ease: [0.16, 1.04, 0.32, 1.02] }}
      aria-label={`Top concert match: ${concert.artist} at ${concert.venue} on ${dateLabel}`}
      className="relative w-full overflow-hidden"
      style={{
        background: concert.accent,
        minHeight: 'clamp(420px, 60vh, 640px)',
      }}
    >
      {/* Bleed-right artist photo with paper-on-ink frame */}
      <div
        className="absolute top-0 right-0 bottom-0 hidden md:block"
        style={{
          width: '46%',
          paddingTop: '32px',
          paddingRight: '32px',
          paddingBottom: '32px',
        }}
        aria-hidden="true"
      >
        <div
          className="relative w-full h-full overflow-hidden"
          style={{
            border: '3px solid var(--paper)',
            outline: '1px solid var(--ink)',
            outlineOffset: '-12px',
          }}
        >
          {concert.artistPhotoUrl ? (
            <img
              src={concert.artistPhotoUrl}
              alt=""
              loading="eager"
              className="absolute inset-0 w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          ) : (
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(135deg, ${concert.accent} 0%, rgba(11,10,7,0.4) 100%)`,
              }}
            />
          )}
          {/* Halftone dot overlay — the brand mark on every artist photo */}
          <div
            className="absolute inset-0 pointer-events-none mix-blend-multiply"
            style={{
              backgroundImage:
                'radial-gradient(circle, rgba(11,10,7,0.55) 1.2px, transparent 1.4px)',
              backgroundSize: '7px 7px',
            }}
          />
        </div>
      </div>

      {/* Halftone field on the canvas (paper-dot ink overlay) */}
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
        style={{
          backgroundImage: 'radial-gradient(circle, rgba(244,239,230,0.18) 1px, transparent 1px)',
          backgroundSize: '22px 22px',
        }}
      />

      {/* Editorial body — kicker, artist name, caption row, CTAs */}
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
              opacity: 0.78,
            }}
          >
            Top match · Live music
          </p>
        </div>

        <div className="px-5 md:px-10 md:max-w-[58%]">
          <h1
            className="italic"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(72px, 10vw, 144px)',
              lineHeight: 0.86,
              letterSpacing: '-0.03em',
              color: 'var(--paper)',
              marginLeft: '-0.06em',
              wordBreak: 'break-word',
              hyphens: 'auto',
            }}
          >
            {concert.artist}
          </h1>
        </div>

        <div className="px-5 md:px-10 pb-7 md:pb-10 mt-6 md:mt-8">
          {/* Mono caption row */}
          <div
            className="flex flex-wrap items-center gap-x-3 gap-y-1 uppercase mb-5"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              letterSpacing: '0.08em',
              color: 'var(--paper)',
              opacity: 0.86,
            }}
          >
            <span>{concert.venue}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <MapPin size={11} aria-hidden="true" />
              {concert.city}
            </span>
            <span aria-hidden="true">·</span>
            <span>{concert.date}</span>
            {concert.doors && (
              <>
                <span aria-hidden="true">·</span>
                <span>Doors {concert.doors}</span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onTickets}
              data-testid="concert-hero-tickets"
              className="inline-flex items-center gap-2 px-5 py-3 transition-transform"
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
              onPointerEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-1px) scale(1.01)';
              }}
              onPointerLeave={(e) => {
                e.currentTarget.style.transform = '';
              }}
              aria-label={`Get tickets to ${concert.artist} at ${concert.venue}`}
            >
              <Ticket size={14} aria-hidden="true" />
              Get tickets
              <ExternalLink size={11} aria-hidden="true" style={{ opacity: 0.7 }} />
            </button>

            <button
              type="button"
              onClick={onSaveToggle}
              aria-pressed={saved}
              data-testid="concert-hero-save"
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
                e.currentTarget.style.color = concert.accent;
              }}
              onPointerLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = 'var(--paper)';
              }}
            >
              <Bookmark size={14} aria-hidden="true" fill={saved ? 'currentColor' : 'none'} />
              {saved ? 'Saved' : 'Save concert'}
            </button>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
