/**
 * Playlist detail route — /library/playlists/:id
 */

import { motion } from 'framer-motion';
import { ChevronLeft, Play, Shuffle } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { WhyChip } from '../../components/explainer/WhyAmIHearingThis';
import { AICoverPicker } from '../../components/playlist/AICoverPicker';
import type { CoverProposal } from '../../utils/use-ai-playlist';

const MOCK_TRACKS = [
  {
    id: '1',
    title: 'Motion Picture Soundtrack',
    artist: 'Radiohead',
    album: 'Kid A',
    duration: '5:15',
    year: 2000,
  },
  {
    id: '2',
    title: 'Black Swan',
    artist: 'Thom Yorke',
    album: 'The Eraser',
    duration: '4:53',
    year: 2006,
  },
  {
    id: '3',
    title: 'Videotape',
    artist: 'Radiohead',
    album: 'In Rainbows',
    duration: '4:41',
    year: 2007,
  },
  {
    id: '4',
    title: 'God Only Knows',
    artist: 'Beach Boys',
    album: 'Pet Sounds',
    duration: '2:51',
    year: 1966,
  },
  {
    id: '5',
    title: 'Space Song',
    artist: 'Beach House',
    album: 'Depression Cherry',
    duration: '5:37',
    year: 2015,
  },
];

export default function PlaylistDetailRoute() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const initialName = id
    ? id.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
    : 'Playlist';

  const [name, setName] = useState(initialName);
  const [acceptedCover, setAcceptedCover] = useState<CoverProposal | null>(null);
  const [showAIPicker, setShowAIPicker] = useState(true);

  const aiTracks = MOCK_TRACKS.map((t) => ({
    id: t.id,
    title: t.title,
    artist: t.artist,
  }));

  const handleAccept = ({ title, cover }: { title: string; cover: CoverProposal }) => {
    setName(title);
    setAcceptedCover(cover);
    setShowAIPicker(false);
  };

  const heroBg =
    acceptedCover?.kind === 'procedural'
      ? `linear-gradient(135deg, ${acceptedCover.palette[0]}, ${acceptedCover.palette[1]})`
      : 'linear-gradient(135deg, #1E3FFF, #3B0F4A)';

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-[var(--bg)]">
      {/* Hero */}
      <div
        className="relative px-4 md:px-6 pt-6 pb-8"
        style={{ background: 'linear-gradient(180deg, #1E3FFF22 0%, transparent 100%)' }}
      >
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="flex items-center gap-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors mb-6"
          aria-label="Go back to library"
          style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}
        >
          <ChevronLeft size={14} aria-hidden="true" />
          Library
        </button>

        {acceptedCover?.kind === 'image' ? (
          <img
            src={acceptedCover.url}
            alt={`Cover for ${name}`}
            className="w-24 h-24 mb-4 object-cover"
          />
        ) : (
          <div
            className="w-24 h-24 mb-4"
            style={{
              background: heroBg,
              backgroundImage:
                'radial-gradient(circle, rgba(244,239,230,0.15) 1px, transparent 1px)',
              backgroundSize: '16px 16px',
            }}
            aria-hidden="true"
          />
        )}

        <h1
          className="font-bold text-[var(--text-primary)] mb-1"
          style={{ fontFamily: 'var(--font-body)', fontSize: '24px', letterSpacing: '-0.02em' }}
        >
          {name}
        </h1>
        <p className="ht-mono text-[var(--text-tertiary)]" style={{ fontSize: '11px' }}>
          {MOCK_TRACKS.length} tracks · Halftone playlist
        </p>

        <div className="flex gap-3 mt-5">
          <button
            type="button"
            className="flex items-center gap-2 px-5 py-2.5 bg-[var(--text-primary)] text-[var(--bg)] font-semibold"
            aria-label={`Play playlist: ${name}`}
            style={{ fontFamily: 'var(--font-body)', fontSize: '13px' }}
          >
            <Play size={13} fill="currentColor" aria-hidden="true" />
            Play
          </button>
          <button
            type="button"
            className="flex items-center gap-2 px-5 py-2.5 border border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--text-primary)] transition-colors font-semibold"
            aria-label="Shuffle playlist"
            style={{ fontFamily: 'var(--font-body)', fontSize: '13px' }}
          >
            <Shuffle size={13} aria-hidden="true" />
            Shuffle
          </button>
        </div>
      </div>

      {/* AI cover + title picker — shows once 5+ tracks are present.
          Auto-hides once the user accepts a proposal. */}
      {showAIPicker && (
        <div className="px-4 md:px-6 mt-2 mb-8">
          <AICoverPicker
            tracks={aiTracks}
            initialTitle={name}
            onAccept={handleAccept}
            onDismiss={() => setShowAIPicker(false)}
          />
        </div>
      )}

      {/* Track list */}
      <div className="px-4 md:px-6 pb-32">
        <div className="grid grid-cols-[2rem_1fr_auto_auto] gap-x-3 items-center border-b border-[var(--border)] pb-2 mb-2">
          <span
            className="ht-mono text-[var(--text-tertiary)]"
            style={{ fontSize: '11px', textAlign: 'center' }}
          >
            #
          </span>
          <span className="ht-mono text-[var(--text-tertiary)]" style={{ fontSize: '11px' }}>
            Title
          </span>
          <span className="ht-mono text-[var(--text-tertiary)]" style={{ fontSize: '11px' }}>
            Time
          </span>
          <span className="sr-only">Actions</span>
        </div>
        <ul className="divide-y divide-[var(--border)]">
          {MOCK_TRACKS.map((track, i) => (
            <motion.li
              key={track.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04, duration: 0.38 }}
            >
              <div className="w-full grid grid-cols-[2rem_1fr_auto_auto] gap-x-3 items-center py-2.5 hover:bg-[var(--bg-inset)] transition-colors -mx-2 px-2 group">
                <button
                  type="button"
                  className="grid grid-cols-subgrid col-span-3 items-center text-left"
                  aria-label={`Play track ${i + 1}: ${track.title} by ${track.artist}`}
                >
                  <span
                    className="ht-mono text-[var(--text-tertiary)] text-center group-hover:hidden"
                    style={{ fontSize: '11px' }}
                  >
                    {i + 1}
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
                    <p
                      className="ht-mono text-[var(--text-tertiary)] mt-0.5"
                      style={{ fontSize: '11px' }}
                    >
                      {track.artist}
                    </p>
                  </div>
                  <span
                    className="ht-mono text-[var(--text-tertiary)]"
                    style={{ fontSize: '11px' }}
                  >
                    {track.duration}
                  </span>
                </button>
                <WhyChip trackId={track.id} trackTitle={track.title} trackArtist={track.artist} />
              </div>
            </motion.li>
          ))}
        </ul>
      </div>
    </div>
  );
}
