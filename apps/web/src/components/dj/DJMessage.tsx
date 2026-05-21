/**
 * DJMessage — single message in the /dj conversation.
 *
 * HALFTONE_SPEC.md §4.7 — DJ messages get the editorial treatment (ink
 * avatar, italic "The DJ" label, mono timestamp, body type, optional
 * track cards / chips / applied-footer / search results). User messages
 * are right-aligned, ink-on-paper, with NO rounded chat bubble (forbidden
 * §3.8). The user side uses a subtle ink underline on a paper background.
 *
 * Reveal motion: 280ms fade + 8px translate-y (spec §4.7 motion line).
 */

import { motion } from 'framer-motion';
import { useState } from 'react';
import type { DJMessage as DJMessageType } from '../../stores/djStore';
import type { CatalogTrack } from '../../stores/playerStore';
import { DJAppliedFooter } from './DJAppliedFooter';
import { DJAvatar } from './DJAvatar';
import { DJStreamingDot } from './DJStreamingDot';
import { DJTrackCard } from './DJTrackCard';

interface DJMessageProps {
  message: DJMessageType;
  onChip: (chip: string) => void;
  onUndo: (messageId: string) => void;
  onPlayTrack: (track: CatalogTrack) => void;
  onQueueTrack: (track: CatalogTrack) => void;
}

function formatTime(ts: number): string {
  const d = new Date(ts);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function DJMessage({ message, onChip, onUndo, onPlayTrack, onQueueTrack }: DJMessageProps) {
  const isDJ = message.role === 'dj';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1.04, 0.32, 1.02] }}
      className={isDJ ? 'flex gap-3 items-start' : 'flex justify-end'}
    >
      {isDJ ? (
        <>
          <DJAvatar size={32} />
          <DJMessageBody
            message={message}
            onChip={onChip}
            onUndo={onUndo}
            onPlayTrack={onPlayTrack}
            onQueueTrack={onQueueTrack}
          />
        </>
      ) : (
        <UserMessageBody text={message.text} timestamp={message.timestamp} />
      )}
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// DJ body — italic name, mono timestamp, body type, attachments
// ---------------------------------------------------------------------------

function DJMessageBody({ message, onChip, onUndo, onPlayTrack, onQueueTrack }: DJMessageProps) {
  return (
    <div className="flex-1 min-w-0">
      <div className="flex items-baseline gap-3 mb-2">
        <span
          className="italic"
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '18px',
            lineHeight: 1,
            color: 'var(--text-primary)',
          }}
        >
          The DJ
        </span>
        <span
          className="ml-auto"
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '10px',
            letterSpacing: '0.08em',
            color: 'var(--text-tertiary)',
          }}
        >
          {formatTime(message.timestamp)}
        </span>
      </div>

      <p
        style={{
          fontFamily: 'var(--font-body)',
          fontSize: '17px',
          lineHeight: 1.5,
          color: 'var(--text-primary)',
          margin: 0,
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
        }}
      >
        {message.text}
        {message.streaming && <DJStreamingDot />}
      </p>

      {/* Inline search-result preview */}
      {message.search && message.search.tracks.length > 0 && (
        <SearchResultBlock
          query={message.search.query}
          tracks={message.search.tracks}
          onPlay={onPlayTrack}
          onQueue={onQueueTrack}
        />
      )}

      {/* Recommended track cards (free-standing, not from a tool) */}
      {message.tracks && message.tracks.length > 0 && (
        <div className="mt-4 space-y-2">
          {message.tracks.map((t) => (
            <DJTrackCard key={t.id} track={t} onPlay={onPlayTrack} onQueue={onQueueTrack} />
          ))}
        </div>
      )}

      {/* Applied-to-queue footer (Acid Lime pill with Undo) */}
      {message.applied && (
        <DJAppliedFooter applied={message.applied} onUndo={() => onUndo(message.id)} />
      )}

      {/* Follow-up chip row */}
      {message.chips && message.chips.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {message.chips.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => onChip(chip)}
              className="px-3 py-1.5 transition-colors focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
              style={{
                border: '1px solid var(--risograph-orange)',
                color: 'var(--risograph-orange)',
                background: 'transparent',
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                letterSpacing: '0.04em',
                borderRadius: 999,
                transitionDuration: '120ms',
                transitionTimingFunction: 'var(--ease-poster)',
              }}
              aria-label={`Follow up: ${chip}`}
            >
              {chip}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Search-result block — inline preview of search_catalog tool output
// ---------------------------------------------------------------------------

function SearchResultBlock({
  query,
  tracks,
  onPlay,
  onQueue,
}: {
  query: string;
  tracks: CatalogTrack[];
  onPlay: (track: CatalogTrack) => void;
  onQueue: (track: CatalogTrack) => void;
}) {
  const [open, setOpen] = useState(true);
  const visible = tracks.slice(0, 4);
  const more = tracks.length - visible.length;
  return (
    <div className="mt-3">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-2 mb-2"
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '10px',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'var(--text-secondary)',
        }}
        aria-expanded={open}
      >
        <span>Searched · {query}</span>
        <span style={{ color: 'var(--ochre)' }}>
          {tracks.length} hit{tracks.length === 1 ? '' : 's'}
        </span>
      </button>
      {open && (
        <div className="space-y-2">
          {visible.map((t) => (
            <DJTrackCard key={t.id} track={t} onPlay={onPlay} onQueue={onQueue} />
          ))}
          {more > 0 && (
            <p
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
                letterSpacing: '0.06em',
                color: 'var(--text-tertiary)',
                margin: 0,
                paddingLeft: 4,
              }}
            >
              + {more} more in the long tail
            </p>
          )}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// User body — right-aligned, ink underline on paper, NO rounded bubble
// ---------------------------------------------------------------------------

function UserMessageBody({ text, timestamp }: { text: string; timestamp: number }) {
  return (
    <div className="max-w-[80%] text-right">
      <p
        style={{
          fontFamily: 'var(--font-body)',
          fontSize: '17px',
          lineHeight: 1.5,
          color: 'var(--text-primary)',
          background: 'var(--bg-surface)',
          borderBottom: '2px solid var(--ink)',
          padding: '10px 14px',
          margin: 0,
          textAlign: 'left',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
        }}
      >
        {text}
      </p>
      <p
        className="mt-1.5"
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '10px',
          letterSpacing: '0.08em',
          color: 'var(--text-tertiary)',
          margin: 0,
        }}
      >
        {formatTime(timestamp)}
      </p>
    </div>
  );
}
