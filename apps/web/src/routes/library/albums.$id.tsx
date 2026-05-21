/**
 * Album detail route — /library/albums/:id
 */

import { motion } from 'framer-motion';
import { ChevronLeft, Info, Play, Shuffle } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { usePlayerStore } from '../../stores/playerStore';
import { useUIStore } from '../../stores/uiStore';

const MOCK_TRACKS = [
  { id: '1', title: 'Geyser', artist: 'Mitski', duration: '3:47', trackNumber: 1 },
  { id: '2', title: 'Remember My Name', artist: 'Mitski', duration: '2:57', trackNumber: 2 },
  { id: '3', title: 'Who', artist: 'Mitski', duration: '2:42', trackNumber: 3 },
  { id: '4', title: 'A Pearl', artist: 'Mitski', duration: '3:09', trackNumber: 4 },
  { id: '5', title: 'Washing Machine Heart', artist: 'Mitski', duration: '3:22', trackNumber: 5 },
  { id: '6', title: 'Nobody', artist: 'Mitski', duration: '3:14', trackNumber: 6 },
  { id: '7', title: 'Pink in the Night', artist: 'Mitski', duration: '3:00', trackNumber: 7 },
  { id: '8', title: 'A Horse Named Cold Air', artist: 'Mitski', duration: '2:38', trackNumber: 8 },
  { id: '9', title: 'Lonesome Love', artist: 'Mitski', duration: '3:02', trackNumber: 9 },
  { id: '10', title: 'Remember My Name', artist: 'Mitski', duration: '2:57', trackNumber: 10 },
  { id: '11', title: 'Blue Light', artist: 'mitski', duration: '2:09', trackNumber: 11 },
];

export default function AlbumDetailRoute() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const pushToast = useUIStore((s) => s.pushToast);

  const albumName = id ? id.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) : 'Album';

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-[var(--bg)]">
      {/* Hero */}
      <div
        className="relative px-4 md:px-6 pt-6 pb-8"
        style={{ background: 'linear-gradient(180deg, #5B1A1A22 0%, transparent 100%)' }}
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

        <div className="flex gap-5 items-end">
          <div
            className="w-28 h-28 flex-shrink-0"
            style={{
              background: 'linear-gradient(135deg, #5B1A1A, #E2A93B)',
              backgroundImage:
                'radial-gradient(circle, rgba(244,239,230,0.15) 1px, transparent 1px)',
              backgroundSize: '16px 16px',
            }}
            aria-hidden="true"
          />
          <div>
            <p
              className="ht-mono text-[var(--text-tertiary)] mb-1"
              style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em' }}
            >
              Album
            </p>
            <h1
              className="font-bold text-[var(--text-primary)] leading-tight"
              style={{ fontFamily: 'var(--font-body)', fontSize: '22px', letterSpacing: '-0.02em' }}
            >
              {albumName}
            </h1>
            <p className="ht-mono text-[var(--text-tertiary)] mt-1" style={{ fontSize: '11px' }}>
              Mitski · 2018 · {MOCK_TRACKS.length} tracks · 35 min
            </p>
          </div>
        </div>

        <div className="flex gap-3 mt-5">
          <button
            type="button"
            onClick={() => {
              togglePlay();
              navigate('/now-playing');
            }}
            className="flex items-center gap-2 px-5 py-2.5 bg-[var(--text-primary)] text-[var(--bg)] font-semibold"
            aria-label={`Play album: ${albumName}`}
            style={{ fontFamily: 'var(--font-body)', fontSize: '13px' }}
          >
            <Play size={13} fill="currentColor" aria-hidden="true" />
            Play
          </button>
          <button
            type="button"
            onClick={() => {
              togglePlay();
              navigate('/now-playing');
            }}
            className="flex items-center gap-2 px-4 py-2.5 border border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            aria-label="Shuffle album"
          >
            <Shuffle size={13} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() =>
              pushToast({
                message: `${albumName}`,
                description: 'Album info coming soon — ask the DJ for details',
                tone: 'info',
              })
            }
            className="flex items-center gap-2 px-4 py-2.5 border border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            aria-label="Tell me about this album"
          >
            <Info size={13} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Track list */}
      <div className="px-4 md:px-6 pb-32">
        <ul className="divide-y divide-[var(--border)]">
          {MOCK_TRACKS.map((track, i) => (
            <motion.li
              key={track.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03, duration: 0.36 }}
            >
              <button
                type="button"
                onClick={() => {
                  togglePlay();
                  navigate('/now-playing');
                }}
                className="w-full grid grid-cols-[2rem_1fr_auto] gap-x-3 items-center py-2.5 hover:bg-[var(--bg-inset)] transition-colors -mx-2 px-2 group"
                aria-label={`Play track ${track.trackNumber}: ${track.title}`}
              >
                <span
                  className="ht-mono text-[var(--text-tertiary)] text-center group-hover:hidden"
                  style={{ fontSize: '11px' }}
                  aria-hidden={true}
                >
                  {track.trackNumber}
                </span>
                <span
                  className="hidden group-hover:flex items-center justify-center"
                  aria-hidden="true"
                >
                  <Play size={11} fill="currentColor" className="text-[var(--text-primary)]" />
                </span>
                <div className="text-left min-w-0">
                  <p
                    className="truncate text-[var(--text-primary)] font-medium"
                    style={{ fontFamily: 'var(--font-body)', fontSize: '14px' }}
                  >
                    {track.title}
                  </p>
                </div>
                <span className="ht-mono text-[var(--text-tertiary)]" style={{ fontSize: '11px' }}>
                  {track.duration}
                </span>
              </button>
            </motion.li>
          ))}
        </ul>
      </div>
    </div>
  );
}
