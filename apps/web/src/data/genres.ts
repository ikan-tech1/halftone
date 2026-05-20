import type { Station } from '@halftone/state';

export interface GenreDefinition {
  id: string;
  label: string;
  icon: string;
  color: string;
  description: string;
  match: (station: Station) => boolean;
}

const has = (station: Station, keywords: string[]): boolean => {
  const blob = [station.genre, station.description, ...station.tags].join(' ').toLowerCase();
  return keywords.some((k) => blob.includes(k));
};

export const GENRES: GenreDefinition[] = [
  {
    id: 'ambient',
    label: 'Ambient',
    icon: '🌫️',
    color: '#6366f1',
    description: 'Atmospheric, textural, weightless.',
    match: (s) => has(s, ['ambient', 'drone', 'soundscape']),
  },
  {
    id: 'electronic',
    label: 'Electronic',
    icon: '🎛️',
    color: '#a855f7',
    description: 'Synthesizers, beats, electricity.',
    match: (s) => has(s, ['electronic', 'electro', 'house', 'idm', 'glitch', 'dubstep', 'synth']),
  },
  {
    id: 'space',
    label: 'Space',
    icon: '🪐',
    color: '#8b5cf6',
    description: 'Cosmic, vast, transcendent.',
    match: (s) => has(s, ['space', 'cosmic', 'nasa', 'celestial']),
  },
  {
    id: 'lounge',
    label: 'Lounge',
    icon: '🍸',
    color: '#fb923c',
    description: 'Smooth, sophisticated, mellow.',
    match: (s) => has(s, ['lounge', 'jazz', 'bossa', 'exotica']),
  },
  {
    id: 'retro',
    label: 'Retro',
    icon: '🌅',
    color: '#f472b6',
    description: 'Synthwave, vaporwave, nostalgia.',
    match: (s) => has(s, ['synthwave', 'vaporwave', 'retrowave', '80s', '70s', 'retro']),
  },
  {
    id: 'experimental',
    label: 'Experimental',
    icon: '🧪',
    color: '#06b6d4',
    description: 'Avant-garde, glitch, freeform.',
    match: (s) => has(s, ['experimental', 'avant-garde', 'freeform', 'glitch', 'idm']),
  },
  {
    id: 'rock',
    label: 'Rock',
    icon: '🎸',
    color: '#ef4444',
    description: 'Guitars, drums, attitude.',
    match: (s) => has(s, ['rock', 'metal', 'post-rock']),
  },
  {
    id: 'world',
    label: 'World',
    icon: '🌍',
    color: '#22c55e',
    description: 'Folk, reggae, global sounds.',
    match: (s) => has(s, ['world', 'reggae', 'dub', 'folk', 'goa', 'psybient']),
  },
];

export function getGenreStations(stations: Station[], genreId: string): Station[] {
  const genre = GENRES.find((g) => g.id === genreId);
  if (!genre) return [];
  return stations.filter(genre.match);
}
