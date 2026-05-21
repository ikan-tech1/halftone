/**
 * Library route — saved tracks, albums, artists, smart playlists.
 *
 * DESIGN_MANIFESTO:
 * - Hero motion: cover-wall parallax on scroll
 * - Tabular numerals for track counts, durations
 * - No list clutter — rhythm matters
 */

import { motion } from 'framer-motion';
import { Disc3, Heart, Library, ListMusic, Mic2, Music, Plus, User } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLibraryStore } from '../stores/libraryStore';
import { cn } from '../utils/cn';

type LibTab = 'playlists' | 'albums' | 'artists' | 'saved';

const TABS: Array<{ id: LibTab; label: string; icon: typeof Music }> = [
  { id: 'playlists', label: 'Playlists', icon: ListMusic },
  { id: 'albums', label: 'Albums', icon: Disc3 },
  { id: 'artists', label: 'Artists', icon: User },
  { id: 'saved', label: 'Saved', icon: Heart },
];

// Seed playlists for demo
const SEED_PLAYLISTS = [
  { id: 'discover-friday', name: 'Discover Friday', trackCount: 30, color: '#1E3FFF' },
  { id: 'todays-halftone', name: "Today's Halftone", trackCount: 28, color: '#5B1A1A' },
  { id: 'slowcore-sunday', name: 'Slowcore Sunday', trackCount: 22, color: '#3B0F4A' },
  { id: 'yacht-rock-revival', name: 'Yacht Rock Revival', trackCount: 18, color: '#E2A93B' },
];

const SEED_ALBUMS = [
  { id: 'be-the-cowboy', title: 'Be the Cowboy', artist: 'Mitski', year: 2018, color: '#5B1A1A' },
  {
    id: 'titanic-rising',
    title: 'Titanic Rising',
    artist: 'Weyes Blood',
    year: 2019,
    color: '#3B0F4A',
  },
  { id: 'punisher', title: 'Punisher', artist: 'Phoebe Bridgers', year: 2020, color: '#1E3FFF' },
  {
    id: 'fetch-the-bolt',
    title: 'Fetch the Bolt Cutters',
    artist: 'Fiona Apple',
    year: 2020,
    color: '#E2A93B',
  },
];

const SEED_ARTISTS = [
  { id: 'mitski', name: 'Mitski', trackCount: 47, color: '#5B1A1A' },
  { id: 'radiohead', name: 'Radiohead', trackCount: 112, color: '#3B0F4A' },
  { id: 'nala-sinephro', name: 'Nala Sinephro', trackCount: 12, color: '#1E3FFF' },
  { id: 'weyes-blood', name: 'Weyes Blood', trackCount: 34, color: '#E2A93B' },
];

export default function LibraryRoute() {
  const [activeTab, setActiveTab] = useState<LibTab>('playlists');
  const savedSongs = useLibraryStore((s) => s.savedSongs);

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-[var(--bg)]">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-[var(--bg)] border-b border-[var(--border)]">
        <div className="flex items-center justify-between px-4 md:px-6 pt-5 pb-3">
          <div className="flex items-center gap-2">
            <Library size={16} className="text-[var(--text-secondary)]" aria-hidden="true" />
            <h1
              className="font-bold text-[var(--text-primary)]"
              style={{ fontFamily: 'var(--font-body)', fontSize: '17px', letterSpacing: '-0.01em' }}
            >
              Your Library
            </h1>
          </div>
          <button
            type="button"
            className="flex items-center gap-1.5 px-3 py-1.5 border border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--text-secondary)] transition-colors"
            aria-label="Create new playlist"
            style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', letterSpacing: '0.04em' }}
          >
            <Plus size={12} aria-hidden="true" />
            New playlist
          </button>
        </div>

        {/* Tab bar */}
        <div
          className="flex gap-0 px-4 md:px-6 overflow-x-auto"
          role="tablist"
          aria-label="Library sections"
        >
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'flex items-center gap-1.5 px-4 py-2.5 border-b-2 transition-colors flex-shrink-0',
                activeTab === tab.id
                  ? 'border-[var(--risograph-orange)] text-[var(--text-primary)]'
                  : 'border-transparent text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]',
              )}
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: '13px',
                fontWeight: activeTab === tab.id ? 600 : 400,
              }}
            >
              <tab.icon size={13} aria-hidden="true" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="px-4 md:px-6 py-6 pb-32">
        {activeTab === 'playlists' && (
          <div role="tabpanel" aria-label="Playlists">
            {SEED_PLAYLISTS.length === 0 ? (
              <EmptyState
                icon={ListMusic}
                title="No playlists yet."
                body="Press the heart on anything that hits."
              />
            ) : (
              <ul className="divide-y divide-[var(--border)]">
                {SEED_PLAYLISTS.map((pl, i) => (
                  <motion.li
                    key={pl.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05, duration: 0.38 }}
                  >
                    <Link
                      to={`/library/playlists/${pl.id}`}
                      className="flex items-center gap-3 py-3 hover:bg-[var(--bg-inset)] transition-colors -mx-2 px-2 group"
                      aria-label={`Open playlist: ${pl.name}`}
                    >
                      <div
                        className="w-10 h-10 flex-shrink-0"
                        style={{ background: pl.color }}
                        aria-hidden="true"
                      >
                        <div
                          className="w-full h-full"
                          style={{
                            backgroundImage:
                              'radial-gradient(circle, rgba(244,239,230,0.12) 1px, transparent 1px)',
                            backgroundSize: '12px 12px',
                          }}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p
                          className="font-semibold text-[var(--text-primary)] truncate"
                          style={{ fontFamily: 'var(--font-body)', fontSize: '14px' }}
                        >
                          {pl.name}
                        </p>
                        <p
                          className="ht-mono text-[var(--text-tertiary)] mt-0.5"
                          style={{ fontSize: '11px' }}
                        >
                          {pl.trackCount} tracks
                        </p>
                      </div>
                    </Link>
                  </motion.li>
                ))}
              </ul>
            )}
          </div>
        )}

        {activeTab === 'albums' && (
          <div role="tabpanel" aria-label="Albums">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {SEED_ALBUMS.map((album, i) => (
                <motion.div
                  key={album.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.38 }}
                >
                  <Link
                    to={`/library/albums/${album.id}`}
                    className="block group"
                    aria-label={`Open album: ${album.title} by ${album.artist}`}
                  >
                    <div
                      className="relative w-full aspect-square mb-2 overflow-hidden"
                      style={{ background: album.color }}
                    >
                      <div
                        className="absolute inset-0"
                        aria-hidden="true"
                        style={{
                          backgroundImage:
                            'radial-gradient(circle, rgba(244,239,230,0.12) 1px, transparent 1px)',
                          backgroundSize: '16px 16px',
                        }}
                      />
                      <div
                        className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        aria-hidden="true"
                      >
                        <div className="w-10 h-10 rounded-full bg-[var(--paper)] flex items-center justify-center">
                          <Music size={14} className="text-[var(--ink)]" />
                        </div>
                      </div>
                    </div>
                    <p
                      className="font-semibold text-[var(--text-primary)] truncate"
                      style={{ fontFamily: 'var(--font-body)', fontSize: '13px' }}
                    >
                      {album.title}
                    </p>
                    <p
                      className="ht-mono text-[var(--text-tertiary)] mt-0.5"
                      style={{ fontSize: '11px' }}
                    >
                      {album.artist} · {album.year}
                    </p>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'artists' && (
          <div role="tabpanel" aria-label="Artists">
            <ul className="divide-y divide-[var(--border)]">
              {SEED_ARTISTS.map((artist, i) => (
                <motion.li
                  key={artist.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.38 }}
                >
                  <Link
                    to={`/library/artists/${artist.id}`}
                    className="flex items-center gap-3 py-3 hover:bg-[var(--bg-inset)] transition-colors -mx-2 px-2 group"
                    aria-label={`Open artist: ${artist.name}`}
                  >
                    <div
                      className="w-10 h-10 flex-shrink-0 rounded-full flex items-center justify-center"
                      style={{ background: artist.color }}
                      aria-hidden="true"
                    >
                      <Mic2 size={14} className="text-[var(--paper)]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p
                        className="font-semibold text-[var(--text-primary)] truncate"
                        style={{ fontFamily: 'var(--font-body)', fontSize: '14px' }}
                      >
                        {artist.name}
                      </p>
                      <p
                        className="ht-mono text-[var(--text-tertiary)] mt-0.5"
                        style={{ fontSize: '11px' }}
                      >
                        {artist.trackCount} tracks in your library
                      </p>
                    </div>
                  </Link>
                </motion.li>
              ))}
            </ul>
          </div>
        )}

        {activeTab === 'saved' && (
          <div role="tabpanel" aria-label="Saved tracks">
            {savedSongs.length === 0 ? (
              <EmptyState
                icon={Heart}
                title="No saves yet."
                body="Press the heart on anything that hits."
              />
            ) : (
              <ul className="divide-y divide-[var(--border)]">
                {savedSongs.map((song, i) => (
                  <motion.li
                    key={`${song.stationName}-${i}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04, duration: 0.38 }}
                  >
                    <button
                      type="button"
                      className="w-full flex items-center gap-3 py-3 hover:bg-[var(--bg-inset)] transition-colors text-left -mx-2 px-2"
                      aria-label={`Play ${song.stationName}`}
                    >
                      <div
                        className="w-10 h-10 flex-shrink-0 flex items-center justify-center text-xl"
                        style={{ background: song.color ?? 'var(--bg-inset)' }}
                        aria-hidden="true"
                      >
                        {song.icon ?? '🎵'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p
                          className="font-medium text-[var(--text-primary)] truncate"
                          style={{ fontFamily: 'var(--font-body)', fontSize: '14px' }}
                        >
                          {song.stationName}
                        </p>
                        <p
                          className="ht-mono text-[var(--text-tertiary)] mt-0.5"
                          style={{ fontSize: '11px' }}
                        >
                          {song.genre}
                        </p>
                      </div>
                    </button>
                  </motion.li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function EmptyState({
  icon: Icon,
  title,
  body,
}: {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  title: string;
  body: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center pt-24 text-center">
      <Icon size={32} className="text-[var(--text-tertiary)] mb-4" aria-hidden="true" />
      <p className="ht-display font-bold text-[var(--text-secondary)]" style={{ fontSize: '18px' }}>
        {title}
      </p>
      <p
        className="text-[var(--text-tertiary)] mt-2 max-w-xs"
        style={{ fontSize: '13px', fontFamily: 'var(--font-body)' }}
      >
        {body}
      </p>
    </div>
  );
}
