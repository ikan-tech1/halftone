import type {
  AlbumSummary,
  ArtistSummary,
  PlaylistSummary,
  TrackSummary,
} from '../../src/types/index.ts';

/**
 * Sample data for Storybook. *No* network requests — we use solid color
 * placeholders so stories are deterministic & airplane-friendly.
 */

const placeholder = (label: string, hex: string): string =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 480 480'>
      <rect width='480' height='480' fill='${hex}'/>
      <text x='50%' y='50%' text-anchor='middle' dominant-baseline='middle'
            font-family='Georgia, serif' font-style='italic' font-size='56'
            fill='#0B0A07' letter-spacing='-2'>${label}</text>
    </svg>`,
  )}`;

export const sampleTrack: TrackSummary = {
  id: 'tr-1',
  title: 'Heaven or Las Vegas',
  artistName: 'Cocteau Twins',
  albumName: 'Heaven or Las Vegas',
  durationSec: 4 * 60 + 58,
  coverUrl: placeholder('Heaven or Las Vegas', '#E2A93B'),
  quality: 'lossless',
  bpm: 124,
  musicalKey: 'F# minor',
  year: 1990,
  replayGain: true,
};

export const sampleTracks: TrackSummary[] = [
  sampleTrack,
  {
    id: 'tr-2',
    title: 'Cellophane',
    artistName: 'FKA Twigs',
    albumName: 'MAGDALENE',
    durationSec: 3 * 60 + 35,
    coverUrl: placeholder('MAGDALENE', '#3B0F4A'),
    quality: 'hi-res',
    bpm: 90,
    musicalKey: 'B♭ minor',
    year: 2019,
  },
  {
    id: 'tr-3',
    title: 'Sunfish',
    artistName: 'Nala Sinephro',
    albumName: 'Endlessness',
    durationSec: 6 * 60 + 12,
    coverUrl: placeholder('Endlessness', '#1E3FFF'),
    quality: 'lossless',
    bpm: 72,
    musicalKey: 'D minor',
    year: 2024,
  },
  {
    id: 'tr-4',
    title: 'Be the Cowboy',
    artistName: 'Mitski',
    albumName: 'Be the Cowboy',
    durationSec: 2 * 60 + 22,
    coverUrl: placeholder('Be the Cowboy', '#FF5B5B'),
    quality: 'lossless',
    bpm: 112,
    musicalKey: 'E minor',
    year: 2018,
  },
  {
    id: 'tr-5',
    title: 'Apple',
    artistName: 'Charli XCX',
    albumName: 'brat',
    durationSec: 2 * 60 + 39,
    coverUrl: placeholder('brat', '#C8FF00'),
    quality: 'lossless',
    bpm: 128,
    musicalKey: 'A minor',
    year: 2024,
  },
  {
    id: 'tr-6',
    title: 'Caprisongs',
    artistName: 'FKA Twigs',
    albumName: 'CAPRISONGS',
    durationSec: 3 * 60 + 19,
    coverUrl: placeholder('CAPRISONGS', '#7A2F8B'),
    quality: 'lossy',
    bpm: 96,
    musicalKey: 'C# minor',
    year: 2022,
  },
];

export const sampleAlbum: AlbumSummary = {
  id: 'al-1',
  title: 'Heaven or Las Vegas',
  artistName: 'Cocteau Twins',
  year: 1990,
  trackCount: 10,
  coverUrl: placeholder('Heaven or Las Vegas', '#E2A93B'),
};

export const sampleArtist: ArtistSummary = {
  id: 'ar-1',
  name: 'Nala Sinephro',
  caption: 'Composer · harpist',
  imageUrl: placeholder('NS', '#1E3FFF'),
};

export const samplePlaylist: PlaylistSummary = {
  id: 'pl-1',
  name: "Today's Halftone",
  caption: '12 tracks · 47m · DJ',
  dj: true,
  coverUrls: [
    placeholder('1', '#E2A93B'),
    placeholder('2', '#3B0F4A'),
    placeholder('3', '#1E3FFF'),
    placeholder('4', '#FF5B5B'),
  ],
};
