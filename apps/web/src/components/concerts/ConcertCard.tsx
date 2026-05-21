/**
 * ConcertCard — single concert tile in the magazine grid (HALFTONE_SPEC.md §4.9).
 *
 * Variants:
 *   - 'standard' → 1:1 photo + date + venue + tickets chip
 *   - 'feature'  → double-wide tile reserved for the top-match concert in
 *                  a grid (used when the section above the hero is in the
 *                  Saved shelf, and we still want a non-uniform layout).
 *
 * Hover → small scale + accent chip shift. Click cover/title row → navigate
 * to artist (handled by parent). Click "Get tickets" chip → opens the
 * Bandsintown link in a new tab.
 */

import { motion } from 'framer-motion';
import { Bookmark, Calendar, ExternalLink, MapPin } from 'lucide-react';
import type { Concert } from './types';

interface Props {
  concert: Concert;
  variant?: 'standard' | 'feature';
  index: number;
  saved: boolean;
  onArtistClick: () => void;
  onTickets: () => void;
  onSaveToggle: () => void;
}

function formatLongDate(iso: string): { month: string; day: string; year: string } {
  try {
    const d = new Date(`${iso}T00:00:00`);
    if (Number.isNaN(d.getTime())) return { month: iso, day: '', year: '' };
    const month = d.toLocaleDateString(undefined, { month: 'short' }).toUpperCase();
    return {
      month,
      day: String(d.getDate()).padStart(2, '0'),
      year: String(d.getFullYear()),
    };
  } catch {
    return { month: iso, day: '', year: '' };
  }
}

export function ConcertCard({
  concert,
  variant = 'standard',
  index,
  saved,
  onArtistClick,
  onTickets,
  onSaveToggle,
}: Props) {
  const { month, day, year } = formatLongDate(concert.date);
  const feature = variant === 'feature';

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: Math.min(index * 0.05, 0.4),
        duration: 0.42,
        ease: [0.16, 1.04, 0.32, 1.02],
      }}
      data-testid="concert-card"
      className="group relative flex flex-col"
      style={{
        background: 'var(--bg-surface)',
        border: '1px solid var(--border)',
      }}
      aria-label={`${concert.artist} at ${concert.venue}, ${concert.city}, on ${concert.date}`}
    >
      {/* Photo + save toggle wrapper — kept as siblings (NOT nested buttons)
          so each is independently focusable and the HTML is valid. */}
      <div className="relative" style={{ aspectRatio: '1 / 1' }}>
        <button
          type="button"
          onClick={onArtistClick}
          className="absolute inset-0 overflow-hidden text-left transition-transform"
          style={{
            background: concert.accent,
            transitionDuration: 'var(--ht-dur-micro)',
            transitionTimingFunction: 'var(--ht-ease-poster)',
          }}
          onPointerEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.012)';
          }}
          onPointerLeave={(e) => {
            e.currentTarget.style.transform = '';
          }}
          aria-label={`See more from ${concert.artist}`}
        >
          {concert.artistPhotoUrl ? (
            <img
              src={concert.artistPhotoUrl}
              alt=""
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          ) : (
            <div className="absolute inset-0 flex items-end p-4" aria-hidden="true">
              <span
                className="italic"
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: feature ? '64px' : '40px',
                  lineHeight: 0.9,
                  color: 'var(--paper)',
                  opacity: 0.92,
                }}
              >
                {concert.artist.split(' ')[0]}
              </span>
            </div>
          )}
          {/* Halftone dot border treatment */}
          <div
            className="absolute inset-0 pointer-events-none"
            aria-hidden="true"
            style={{
              backgroundImage: 'radial-gradient(circle, rgba(11,10,7,0.42) 1px, transparent 1.3px)',
              backgroundSize: '8px 8px',
              mixBlendMode: 'multiply',
            }}
          />
        </button>
        {/* Save toggle — sibling, NOT child, of the artist-click button */}
        <button
          type="button"
          onClick={onSaveToggle}
          aria-pressed={saved}
          aria-label={saved ? `Unsave ${concert.artist}` : `Save ${concert.artist}`}
          className="absolute top-2 right-2 inline-flex items-center justify-center"
          style={{
            width: '32px',
            height: '32px',
            background: saved ? 'var(--hot-coral)' : 'rgba(11,10,7,0.45)',
            color: 'var(--paper)',
          }}
        >
          <Bookmark size={13} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
        </button>
      </div>

      {/* Editorial body */}
      <div className="flex flex-col gap-2 p-4">
        {/* Date in mono large for scannability */}
        <div className="flex items-baseline gap-2">
          <span
            className="uppercase"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: feature ? '32px' : '24px',
              lineHeight: 1,
              color: 'var(--text-primary)',
              letterSpacing: '-0.01em',
            }}
          >
            {month}
          </span>
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: feature ? '32px' : '24px',
              lineHeight: 1,
              color: 'var(--text-primary)',
              fontWeight: 600,
              letterSpacing: '-0.01em',
            }}
          >
            {day}
          </span>
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              color: 'var(--text-secondary)',
              letterSpacing: '0.06em',
            }}
          >
            {year}
          </span>
          {concert.doors && (
            <span
              className="ml-auto inline-flex items-center gap-1"
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                color: 'var(--text-secondary)',
                letterSpacing: '0.04em',
              }}
            >
              <Calendar size={10} aria-hidden="true" />
              {concert.doors}
            </span>
          )}
        </div>

        {/* Artist + venue */}
        <button
          type="button"
          onClick={onArtistClick}
          className="text-left"
          aria-label={`Open artist page for ${concert.artist}`}
        >
          <p
            className="italic"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: feature ? '32px' : '20px',
              lineHeight: 1.05,
              color: 'var(--text-primary)',
              letterSpacing: '-0.02em',
            }}
          >
            {concert.artist}
          </p>
          <p
            className="mt-1 truncate"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '18px',
              fontStyle: 'italic',
              color: 'var(--text-secondary)',
              letterSpacing: '-0.01em',
              lineHeight: 1.15,
            }}
          >
            {concert.venue}
          </p>
        </button>

        {/* Caption row — city, distance, optional taste match */}
        <div
          className="flex flex-wrap items-center gap-x-2 gap-y-1 uppercase"
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '10px',
            letterSpacing: '0.08em',
            color: 'var(--text-secondary)',
          }}
        >
          <span className="inline-flex items-center gap-1">
            <MapPin size={10} aria-hidden="true" />
            {concert.city}
          </span>
          {typeof concert.distanceMi === 'number' && (
            <>
              <span aria-hidden="true">·</span>
              <span>{Math.round(concert.distanceMi)}mi</span>
            </>
          )}
          {typeof concert.matchScore === 'number' && concert.matchScore >= 0.6 && (
            <>
              <span aria-hidden="true">·</span>
              <span style={{ color: 'var(--risograph-orange)' }}>
                {Math.round(concert.matchScore * 100)}% match
              </span>
            </>
          )}
        </div>

        {/* Bandsintown link chip — Risograph Orange */}
        <a
          href={concert.ticketsUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => {
            e.stopPropagation();
            onTickets();
          }}
          className="inline-flex items-center gap-1.5 self-start mt-1 transition-colors"
          style={{
            padding: '6px 10px',
            background: 'var(--risograph-orange)',
            color: 'var(--paper)',
            fontFamily: 'var(--font-mono)',
            fontSize: '11px',
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            transitionDuration: 'var(--ht-dur-micro)',
            transitionTimingFunction: 'var(--ht-ease-poster)',
          }}
          aria-label={`Open Bandsintown listing for ${concert.artist} at ${concert.venue}`}
        >
          <ExternalLink size={11} aria-hidden="true" />
          Get tickets
        </a>
      </div>
    </motion.article>
  );
}
