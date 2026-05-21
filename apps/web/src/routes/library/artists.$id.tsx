/**
 * Artist detail route — /library/artists/:id
 */

import { motion } from 'framer-motion';
import { ChevronLeft, Disc3, Play } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { usePlayerStore } from '../../stores/playerStore';
import { useUIStore } from '../../stores/uiStore';

const MOCK_TOP_TRACKS = [
  { id: '1', title: 'Be the Cowboy', album: 'Be the Cowboy', duration: '2:32' },
  { id: '2', title: 'Nobody', album: 'Be the Cowboy', duration: '3:14' },
  { id: '3', title: 'Washing Machine Heart', album: 'Be the Cowboy', duration: '3:22' },
  { id: '4', title: 'Class of 2013', album: 'Retired from Sad', duration: '4:31' },
  { id: '5', title: 'Your Best American Girl', album: 'Puberty 2', duration: '4:13' },
];

const MOCK_ALBUMS = [
  { id: 'be-the-cowboy', title: 'Be the Cowboy', year: 2018, color: '#5B1A1A' },
  { id: 'puberty-2', title: 'Puberty 2', year: 2016, color: '#E2A93B' },
  { id: 'retired-from-sad', title: 'Retired from Sad', year: 2013, color: '#3B0F4A' },
];

export default function ArtistDetailRoute() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const togglePlay = usePlayerStore((s) => s.togglePlay);

  const artistName = id ? id.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) : 'Artist';

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-[var(--bg)]">
      {/* Hero */}
      <div
        className="relative px-4 md:px-6 pt-6 pb-8"
        style={{ background: 'linear-gradient(180deg, #5B1A1A30 0%, transparent 100%)' }}
      >
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="flex items-center gap-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors mb-6"
          style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}
          aria-label="Go back to library"
        >
          <ChevronLeft size={14} aria-hidden="true" />
          Library
        </button>

        <div
          className="w-20 h-20 rounded-full mb-3"
          style={{
            background: 'linear-gradient(135deg, #5B1A1A, #E2A93B)',
          }}
          aria-hidden="true"
        />

        <p
          className="ht-mono text-[var(--text-tertiary)] mb-1"
          style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em' }}
        >
          Artist
        </p>
        <h1
          className="font-bold text-[var(--text-primary)]"
          style={{ fontFamily: 'var(--font-body)', fontSize: '28px', letterSpacing: '-0.02em' }}
        >
          {artistName}
        </h1>
        <p className="ht-mono text-[var(--text-tertiary)] mt-1" style={{ fontSize: '11px' }}>
          47 tracks in your library
        </p>

        <button
          type="button"
          onClick={() => {
            togglePlay();
            navigate('/now-playing');
          }}
          className="flex items-center gap-2 px-5 py-2.5 bg-[var(--text-primary)] text-[var(--bg)] font-semibold mt-5"
          aria-label={`Play ${artistName}`}
          style={{ fontFamily: 'var(--font-body)', fontSize: '13px' }}
        >
          <Play size={13} fill="currentColor" aria-hidden="true" />
          Play
        </button>
      </div>

      <div className="px-4 md:px-6 pb-32 space-y-8">
        {/* Popular tracks */}
        <section aria-label="Popular tracks">
          <h2
            className="font-semibold text-[var(--text-primary)] mb-4"
            style={{ fontFamily: 'var(--font-body)', fontSize: '15px', letterSpacing: '-0.01em' }}
          >
            Popular
          </h2>
          <ul className="divide-y divide-[var(--border)]">
            {MOCK_TOP_TRACKS.map((track, i) => (
              <motion.li
                key={track.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05, duration: 0.38 }}
              >
                <button
                  type="button"
                  onClick={() => {
                    togglePlay();
                    navigate('/now-playing');
                  }}
                  className="w-full flex items-center gap-3 py-2.5 hover:bg-[var(--bg-inset)] transition-colors -mx-2 px-2 group"
                  aria-label={`Play track ${i + 1}: ${track.title}`}
                >
                  <span
                    className="ht-mono text-[var(--text-tertiary)] w-5 text-center group-hover:hidden"
                    style={{ fontSize: '11px' }}
                  >
                    {i + 1}
                  </span>
                  <span
                    className="hidden group-hover:flex items-center justify-center w-5"
                    aria-hidden="true"
                  >
                    <Play size={11} fill="currentColor" className="text-[var(--text-primary)]" />
                  </span>
                  <div className="flex-1 min-w-0 text-left">
                    <p
                      className="truncate font-medium text-[var(--text-primary)]"
                      style={{ fontFamily: 'var(--font-body)', fontSize: '14px' }}
                    >
                      {track.title}
                    </p>
                    <p
                      className="ht-mono text-[var(--text-tertiary)] mt-0.5"
                      style={{ fontSize: '11px' }}
                    >
                      {track.album}
                    </p>
                  </div>
                  <span
                    className="ht-mono text-[var(--text-tertiary)]"
                    style={{ fontSize: '11px' }}
                  >
                    {track.duration}
                  </span>
                </button>
              </motion.li>
            ))}
          </ul>
        </section>

        {/* Albums */}
        <section aria-label="Albums">
          <h2
            className="font-semibold text-[var(--text-primary)] mb-4"
            style={{ fontFamily: 'var(--font-body)', fontSize: '15px', letterSpacing: '-0.01em' }}
          >
            Albums
          </h2>
          <div className="flex gap-4 overflow-x-auto pb-2 -mx-4 md:-mx-6 px-4 md:px-6 snap-x">
            {MOCK_ALBUMS.map((album, i) => (
              <motion.div
                key={album.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06, duration: 0.38 }}
                className="flex-shrink-0 snap-start w-36"
              >
                <button
                  type="button"
                  onClick={() => navigate(`/library/albums/${album.id}`)}
                  className="w-full text-left group"
                  aria-label={`Open album: ${album.title}`}
                >
                  <div
                    className="w-full aspect-square mb-2"
                    style={{ background: album.color }}
                    aria-hidden="true"
                  >
                    <div
                      className="w-full h-full"
                      style={{
                        backgroundImage:
                          'radial-gradient(circle, rgba(244,239,230,0.12) 1px, transparent 1px)',
                        backgroundSize: '14px 14px',
                      }}
                    />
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
                    {album.year}
                  </p>
                </button>
              </motion.div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
