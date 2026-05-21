/**
 * LiveRecordingCard — fallback shelf card on /concerts when Bandsintown
 * isn't connected (HALFTONE_SPEC.md §4.9). Surfaces Internet Archive
 * etree live recordings for the user's top artists with a "Listen on
 * Archive" external link.
 *
 * Smaller and quieter than ConcertCard — these are nice-to-haves while
 * the user wires up real concert data.
 */

import { motion } from 'framer-motion';
import { ExternalLink, Radio } from 'lucide-react';
import type { LiveRecording } from './types';

interface Props {
  recording: LiveRecording;
  index: number;
}

export function LiveRecordingCard({ recording, index }: Props) {
  return (
    <motion.a
      href={recording.externalUrl}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: Math.min(index * 0.04, 0.32),
        duration: 0.42,
        ease: [0.16, 1.04, 0.32, 1.02],
      }}
      data-testid="live-recording-card"
      className="group flex gap-3 transition-colors"
      style={{
        padding: '14px',
        background: 'var(--bg-surface)',
        border: '1px solid var(--border)',
        textDecoration: 'none',
        color: 'inherit',
        transitionDuration: 'var(--ht-dur-micro)',
        transitionTimingFunction: 'var(--ht-ease-poster)',
      }}
      onPointerEnter={(e) => {
        e.currentTarget.style.borderColor = 'var(--ink)';
      }}
      onPointerLeave={(e) => {
        e.currentTarget.style.borderColor = 'var(--border)';
      }}
      aria-label={`Listen to ${recording.artist} — ${recording.title} on the Internet Archive`}
    >
      {/* Color tile with halftone overlay — stands in for cover art (etree rarely has one) */}
      <div
        className="relative shrink-0 overflow-hidden"
        style={{
          width: '64px',
          height: '64px',
          background: recording.accent,
        }}
        aria-hidden="true"
      >
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(11,10,7,0.42) 1px, transparent 1.3px)',
            backgroundSize: '6px 6px',
            mixBlendMode: 'multiply',
          }}
        />
        <Radio
          size={20}
          className="absolute inset-0 m-auto"
          style={{ color: 'var(--paper)' }}
          aria-hidden="true"
        />
      </div>

      <div className="flex-1 min-w-0 flex flex-col justify-between">
        <div>
          <p
            className="italic truncate"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '17px',
              letterSpacing: '-0.01em',
              color: 'var(--text-primary)',
              lineHeight: 1.15,
            }}
          >
            {recording.title}
          </p>
          <p
            className="truncate uppercase mt-0.5"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              letterSpacing: '0.08em',
              color: 'var(--text-secondary)',
            }}
          >
            {recording.artist}
            {recording.year ? ` · ${recording.year}` : ''}
          </p>
        </div>

        <span
          className="inline-flex items-center gap-1 mt-2 self-start uppercase"
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '10px',
            letterSpacing: '0.08em',
            color: 'var(--cobalt)',
          }}
        >
          Listen on Archive
          <ExternalLink size={10} aria-hidden="true" />
        </span>
      </div>
    </motion.a>
  );
}
