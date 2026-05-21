/**
 * demoConcerts — deterministic editorial sample data for /concerts when
 * the Bandsintown source isn't connected AND the user has no listening
 * history yet (HALFTONE_SPEC.md §4.9).
 *
 * Used only by ConcertEmptyState fallback rendering — never replaces real
 * data and never claims to be live. Every demo concert links out to a
 * Bandsintown search for the artist (so even the placeholders are useful).
 */

import type { Concert } from './types';

function isoOffset(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().slice(0, 10);
}

function search(artist: string): string {
  return `https://www.bandsintown.com/?artist=${encodeURIComponent(artist)}`;
}

/**
 * Six instrumental / ambient / experimental shows — the user's listening
 * profile per MEMORY.md skews this way. Deliberately mid-tier venues that
 * exist in real life.
 */
export const DEMO_CONCERTS: Concert[] = [
  {
    id: 'nala-sinephro::placeholder-1',
    artist: 'Nala Sinephro',
    venue: 'Public Records',
    city: 'Brooklyn, NY',
    date: isoOffset(18),
    doors: '20:00',
    ticketsUrl: search('Nala Sinephro'),
    accent: '#3B0F4A',
    genres: ['ambient', 'jazz'],
  },
  {
    id: 'tim-hecker::placeholder-2',
    artist: 'Tim Hecker',
    venue: 'Pioneer Works',
    city: 'Brooklyn, NY',
    date: isoOffset(31),
    doors: '20:30',
    ticketsUrl: search('Tim Hecker'),
    accent: '#1E3FFF',
    genres: ['ambient', 'electronic'],
  },
  {
    id: 'beach-house::placeholder-3',
    artist: 'Beach House',
    venue: 'Brooklyn Steel',
    city: 'Brooklyn, NY',
    date: isoOffset(44),
    doors: '19:30',
    ticketsUrl: search('Beach House'),
    accent: '#5B1A1A',
    genres: ['dream pop', 'shoegaze'],
  },
  {
    id: 'kelly-lee-owens::placeholder-4',
    artist: 'Kelly Lee Owens',
    venue: 'Knockdown Center',
    city: 'Queens, NY',
    date: isoOffset(56),
    doors: '22:00',
    ticketsUrl: search('Kelly Lee Owens'),
    accent: '#FF4D2E',
    genres: ['techno', 'ambient'],
  },
  {
    id: 'cigarettes-after-sex::placeholder-5',
    artist: 'Cigarettes After Sex',
    venue: 'Madison Square Garden',
    city: 'New York, NY',
    date: isoOffset(72),
    doors: '20:00',
    ticketsUrl: search('Cigarettes After Sex'),
    accent: '#0B0A07',
    genres: ['dream pop'],
  },
  {
    id: 'mount-kimbie::placeholder-6',
    artist: 'Mount Kimbie',
    venue: 'Music Hall of Williamsburg',
    city: 'Brooklyn, NY',
    date: isoOffset(85),
    doors: '20:00',
    ticketsUrl: search('Mount Kimbie'),
    accent: '#E2A93B',
    genres: ['electronic', 'post-dubstep'],
  },
];
