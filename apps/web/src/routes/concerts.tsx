/**
 * Concerts route — /concerts
 * Phase 2-ready stub: shows concert discovery shelf with live/upcoming shows.
 * Real ticket data integration is HALFTONE-TEAM-6.
 */

import { motion } from 'framer-motion';
import { Calendar, ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUIStore } from '../stores/uiStore';

interface Concert {
  id: string;
  artist: string;
  venue: string;
  city: string;
  date: string;
  time: string;
  price: string;
  accent: string;
  isNew?: boolean;
  match: number; // 0-100 taste match score
}

const MOCK_CONCERTS: Concert[] = [
  {
    id: '1',
    artist: 'Mitski',
    venue: 'Brooklyn Paramount',
    city: 'Brooklyn, NY',
    date: 'Jun 14',
    time: '8:00 PM',
    price: '$35–65',
    accent: '#5B1A1A',
    match: 97,
    isNew: true,
  },
  {
    id: '2',
    artist: 'The National',
    venue: 'Radio City Music Hall',
    city: 'New York, NY',
    date: 'Jun 21',
    time: '7:30 PM',
    price: '$55–120',
    accent: '#3B0F4A',
    match: 93,
  },
  {
    id: '3',
    artist: 'Big Thief',
    venue: 'Hollywood Palladium',
    city: 'Los Angeles, CA',
    date: 'Jul 3',
    time: '8:00 PM',
    price: '$40–75',
    accent: '#1E3FFF',
    match: 89,
  },
  {
    id: '4',
    artist: 'Lana Del Rey',
    venue: 'Forest Hills Stadium',
    city: 'Queens, NY',
    date: 'Jul 12',
    time: '7:00 PM',
    price: '$65–150',
    accent: '#E2A93B',
    match: 85,
  },
  {
    id: '5',
    artist: 'Sufjan Stevens',
    venue: 'Carnegie Hall',
    city: 'New York, NY',
    date: 'Aug 1',
    time: '8:00 PM',
    price: '$45–90',
    accent: '#FF4D2E',
    match: 91,
    isNew: true,
  },
  {
    id: '6',
    artist: 'boygenius',
    venue: 'Madison Square Garden',
    city: 'New York, NY',
    date: 'Aug 18',
    time: '7:30 PM',
    price: '$80–200',
    accent: '#C8FF00',
    match: 96,
  },
];

function ConcertCard({
  concert,
  index,
  onTickets,
}: {
  concert: Concert;
  index: number;
  onTickets: (concert: Concert) => void;
}) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.36, ease: [0.2, 0.8, 0.2, 1] }}
      style={{ border: '1px solid var(--border)' }}
    >
      <button
        type="button"
        onClick={() => onTickets(concert)}
        className="w-full text-left group"
        aria-label={`View ${concert.artist} at ${concert.venue} on ${concert.date}`}
      >
        {/* Color accent bar */}
        <div className="h-1.5 w-full" style={{ background: concert.accent }} aria-hidden="true" />

        <div className="p-4">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3
                  className="font-bold text-[var(--text-primary)] truncate"
                  style={{
                    fontFamily: 'var(--font-body)',
                    fontSize: '16px',
                    letterSpacing: '-0.01em',
                  }}
                >
                  {concert.artist}
                </h3>
                {concert.isNew && (
                  <span
                    className="flex-shrink-0 px-1.5 py-0.5 text-[var(--ink)]"
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '9px',
                      background: 'var(--acid-lime)',
                      letterSpacing: '0.06em',
                    }}
                  >
                    NEW
                  </span>
                )}
              </div>
              <p
                className="text-[var(--text-secondary)] truncate"
                style={{ fontFamily: 'var(--font-body)', fontSize: '13px' }}
              >
                {concert.venue}
              </p>
            </div>

            {/* Taste match badge */}
            <div
              className="flex-shrink-0 flex flex-col items-end"
              aria-label={`${concert.match}% taste match`}
            >
              <span
                className="font-bold"
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '18px',
                  color: concert.match >= 90 ? 'var(--risograph-orange)' : 'var(--text-primary)',
                  lineHeight: 1,
                }}
              >
                {concert.match}%
              </span>
              <span
                className="text-[var(--text-tertiary)]"
                style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '0.04em' }}
              >
                match
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-1.5 text-[var(--text-tertiary)]">
                <Calendar size={10} aria-hidden="true" />
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px' }}>
                  {concert.date} · {concert.time}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[var(--text-tertiary)]">
                <MapPin size={10} aria-hidden="true" />
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px' }}>
                  {concert.city}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span
                className="text-[var(--text-primary)] font-medium"
                style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}
              >
                {concert.price}
              </span>
              <div
                className="w-7 h-7 flex items-center justify-center text-[var(--paper)]"
                style={{ background: 'var(--ink)' }}
                aria-hidden="true"
              >
                <ChevronRight size={12} />
              </div>
            </div>
          </div>
        </div>
      </button>
    </motion.article>
  );
}

const FILTER_TABS = ['All', 'This week', 'This month', 'Free', 'Sold out'] as const;
type FilterTab = (typeof FILTER_TABS)[number];

export default function ConcertsRoute() {
  const navigate = useNavigate();
  const pushToast = useUIStore((s) => s.pushToast);
  const [activeFilter, setActiveFilter] = useState<FilterTab>('All');

  const topMatch = MOCK_CONCERTS.reduce((best, c) => (c.match > best.match ? c : best));

  function handleTickets(concert: Concert) {
    pushToast({
      message: `${concert.artist} · ${concert.venue}`,
      description: `${concert.date} · ${concert.price} — real ticket links coming soon`,
      tone: 'info',
    });
  }

  return (
    <div className="flex-1 min-h-0 overflow-y-auto" style={{ background: 'var(--bg-primary)' }}>
      {/* Header */}
      <div className="px-4 md:px-6 pt-6 pb-2 flex-shrink-0">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="flex items-center gap-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors mb-6"
          style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}
          aria-label="Go back"
        >
          <ChevronLeft size={14} aria-hidden="true" />
          Back
        </button>

        <div className="mb-6">
          <p
            className="text-[var(--text-tertiary)] mb-1"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
            }}
          >
            Near you · New York
          </p>
          <h1
            className="text-[var(--text-primary)] font-bold leading-none"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '36px',
              fontStyle: 'italic',
              letterSpacing: '-0.03em',
            }}
          >
            Concerts
          </h1>
          <p
            className="text-[var(--text-secondary)] mt-2"
            style={{ fontFamily: 'var(--font-body)', fontSize: '14px', lineHeight: '1.4' }}
          >
            Shows matched to your taste — ranked by how well they fit what you play.
          </p>
        </div>
      </div>

      {/* Top match hero */}
      <div className="px-4 md:px-6 mb-6">
        <div className="relative overflow-hidden" style={{ background: topMatch.accent }}>
          {/* Halftone dot texture */}
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                'radial-gradient(circle, rgba(244,239,230,0.15) 1px, transparent 1px)',
              backgroundSize: '12px 12px',
            }}
            aria-hidden="true"
          />

          <button
            type="button"
            onClick={() => handleTickets(topMatch)}
            className="relative w-full text-left p-5"
            aria-label={`Top match: ${topMatch.artist} at ${topMatch.venue} on ${topMatch.date}`}
          >
            <div className="flex items-start justify-between">
              <div>
                <p
                  className="mb-1"
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '10px',
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    color: 'rgba(244,239,230,0.7)',
                  }}
                >
                  Top match
                </p>
                <h2
                  className="font-bold leading-none mb-1"
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '28px',
                    fontStyle: 'italic',
                    letterSpacing: '-0.03em',
                    color: 'var(--paper)',
                  }}
                >
                  {topMatch.artist}
                </h2>
                <p
                  style={{
                    fontFamily: 'var(--font-body)',
                    fontSize: '13px',
                    color: 'rgba(244,239,230,0.8)',
                  }}
                >
                  {topMatch.venue} · {topMatch.date}
                </p>
              </div>

              <div className="flex flex-col items-end">
                <span
                  className="font-bold leading-none"
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '32px',
                    color: 'var(--paper)',
                  }}
                >
                  {topMatch.match}%
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '9px',
                    color: 'rgba(244,239,230,0.7)',
                    letterSpacing: '0.06em',
                  }}
                >
                  taste match
                </span>
              </div>
            </div>

            <div
              className="inline-flex items-center gap-1.5 mt-4 px-3 py-1.5"
              style={{ background: 'var(--paper)', color: 'var(--ink)' }}
            >
              <span style={{ fontFamily: 'var(--font-body)', fontSize: '12px', fontWeight: 600 }}>
                Get tickets · {topMatch.price}
              </span>
            </div>
          </button>
        </div>
      </div>

      {/* Filter tabs */}
      <div
        className="px-4 md:px-6 mb-4 flex gap-3 overflow-x-auto pb-1"
        role="tablist"
        aria-label="Concert filters"
      >
        {FILTER_TABS.map((tab) => {
          const isActive = activeFilter === tab;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveFilter(tab)}
              className="flex-shrink-0 px-3 py-1.5 transition-colors"
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                background: isActive ? 'var(--ink)' : 'transparent',
                color: isActive ? 'var(--paper)' : 'var(--text-secondary)',
                border: isActive ? 'none' : '1px solid var(--border)',
                letterSpacing: '0.04em',
              }}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {/* Concert list */}
      <div className="px-4 md:px-6 pb-32 space-y-3">
        {MOCK_CONCERTS.map((concert, i) => (
          <ConcertCard key={concert.id} concert={concert} index={i} onTickets={handleTickets} />
        ))}
      </div>

      {/* Phase 2 note — internal, not shown to users */}
      {/* HALFTONE-TEAM-6: wire Ticketmaster/SeatGeek API for real concert data */}
    </div>
  );
}
