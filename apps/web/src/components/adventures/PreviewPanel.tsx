/**
 * PreviewPanel — the right-column preview for an adventure.
 *
 * Spec §4.8 states:
 *   - Empty: editorial caption + ink dot pattern
 *   - Planning: pulse dots + mono "OWL ALPHA IS PLOTTING..."
 *   - Planned: timeline (vertical list) with cover art + narration captions
 *   - Error: a single retry CTA
 *
 * Each timeline row is a track with cover 80x80 + italic display title
 * (22px) + mono caption + duration. Between adjacent tracks sits a
 * narration bubble — paper-on-ink, italic display 14px, max-width 80%.
 *
 * "Start" plays the queue, "Save" persists to localStorage. Both buttons
 * sit at the top of the preview.
 */

import { motion } from 'framer-motion';
import { Bookmark, Clock, Music, Play, Wand2 } from 'lucide-react';
import type { CatalogTrack } from '../../stores/playerStore';
import type { PreviewState } from './types';

interface PreviewPanelProps {
  state: PreviewState;
  onStart: (tracks: CatalogTrack[]) => void;
  onSave: () => void;
  onRetry: () => void;
  hasUnsavedChanges: boolean;
}

export function PreviewPanel({
  state,
  onStart,
  onSave,
  onRetry,
  hasUnsavedChanges,
}: PreviewPanelProps) {
  return (
    <section
      aria-label="Adventure preview"
      className="p-5 md:p-6 min-h-full"
      style={{
        background: 'var(--ht-surface-lift)',
        border: '1px solid var(--ht-rule-strong)',
      }}
    >
      {state.kind === 'idle' && <IdleState />}
      {state.kind === 'planning' && (
        <PlanningState fromTitle={state.fromTitle} toTitle={state.toTitle} />
      )}
      {state.kind === 'error' && <ErrorState message={state.message} onRetry={onRetry} />}
      {state.kind === 'ready' && (
        <ReadyState
          tracks={state.tracks}
          narration={state.narration}
          totalDurationMs={state.tracks.reduce((sum, t) => sum + (t.durationMs ?? 0), 0)}
          onStart={() => onStart(state.tracks)}
          onSave={onSave}
          hasUnsavedChanges={hasUnsavedChanges}
        />
      )}
    </section>
  );
}

// ---------------------------------------------------------------------------
// Idle
// ---------------------------------------------------------------------------

function IdleState() {
  return (
    <div
      className="flex flex-col items-center justify-center text-center"
      style={{ minHeight: 320 }}
    >
      <div
        aria-hidden="true"
        className="mb-6"
        style={{
          width: 96,
          height: 96,
          background:
            'radial-gradient(circle, var(--ht-ink) 1.5px, transparent 1.5px) 0 0 / 14px 14px',
          opacity: 0.6,
        }}
      />
      <p
        className="italic"
        style={{
          fontFamily: 'var(--ht-font-display)',
          fontSize: '28px',
          lineHeight: 1.15,
          color: 'var(--ht-text)',
          letterSpacing: '-0.01em',
          maxWidth: 340,
        }}
      >
        Pick a start and destination. The DJ will plot the route.
      </p>
      <p
        className="mt-3"
        style={{
          fontFamily: 'var(--ht-font-mono)',
          fontSize: '11px',
          letterSpacing: '0.08em',
          color: 'var(--ht-text-muted)',
          textTransform: 'uppercase',
        }}
      >
        Owl Alpha narrates the transitions
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Planning
// ---------------------------------------------------------------------------

function PlanningState({ fromTitle, toTitle }: { fromTitle: string; toTitle: string }) {
  return (
    <div
      className="flex flex-col items-center justify-center text-center"
      style={{ minHeight: 320 }}
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-2.5 mb-6" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => (
          <motion.span
            key={i}
            className="block"
            style={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              background: 'var(--ht-acid-lime)',
              border: '1.5px solid var(--ht-ink)',
            }}
            animate={{ opacity: [0.25, 1, 0.25], y: [0, -6, 0] }}
            transition={{
              duration: 1.2,
              repeat: Number.POSITIVE_INFINITY,
              delay: i * 0.12,
              ease: [0.4, 0, 0.6, 1],
            }}
          />
        ))}
      </div>
      <p
        style={{
          fontFamily: 'var(--ht-font-mono)',
          fontSize: '12px',
          letterSpacing: '0.12em',
          color: 'var(--ht-text)',
          textTransform: 'uppercase',
        }}
      >
        Owl Alpha is plotting...
      </p>
      <p
        className="mt-2 italic"
        style={{
          fontFamily: 'var(--ht-font-display)',
          fontSize: '18px',
          lineHeight: 1.25,
          color: 'var(--ht-text-muted)',
          maxWidth: 320,
        }}
      >
        From <span style={{ color: 'var(--ht-text)' }}>{fromTitle}</span> to{' '}
        <span style={{ color: 'var(--ht-text)' }}>{toTitle}</span>
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Error
// ---------------------------------------------------------------------------

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div
      className="flex flex-col items-center justify-center text-center"
      style={{ minHeight: 320 }}
      role="alert"
    >
      <span
        className="mb-4 px-2 py-1"
        style={{
          fontFamily: 'var(--ht-font-mono)',
          fontSize: '10px',
          letterSpacing: '0.12em',
          background: 'var(--ht-ink)',
          color: 'var(--ht-paper)',
          textTransform: 'uppercase',
        }}
      >
        Plotting failed
      </span>
      <p
        className="italic"
        style={{
          fontFamily: 'var(--ht-font-display)',
          fontSize: '24px',
          lineHeight: 1.2,
          color: 'var(--ht-text)',
          maxWidth: 320,
        }}
      >
        {message}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 inline-flex items-center gap-2 px-5 h-12 transition-transform"
        style={{
          fontFamily: 'var(--ht-font-mono)',
          fontSize: '12px',
          letterSpacing: '0.08em',
          background: 'var(--ht-ink)',
          color: 'var(--ht-paper)',
          textTransform: 'uppercase',
        }}
      >
        <Wand2 size={14} aria-hidden="true" />
        Try again
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Ready (timeline)
// ---------------------------------------------------------------------------

interface ReadyStateProps {
  tracks: CatalogTrack[];
  narration: string[];
  totalDurationMs: number;
  onStart: () => void;
  onSave: () => void;
  hasUnsavedChanges: boolean;
}

function ReadyState({
  tracks,
  narration,
  totalDurationMs,
  onStart,
  onSave,
  hasUnsavedChanges,
}: ReadyStateProps) {
  return (
    <div>
      {/* Top action row: Start + Save + duration caption */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <button
          type="button"
          onClick={onStart}
          className="inline-flex items-center gap-2.5 px-5 transition-transform"
          style={{
            fontFamily: 'var(--ht-font-display)',
            fontStyle: 'italic',
            fontSize: '20px',
            height: 56,
            background: 'var(--ht-risograph-orange)',
            color: 'var(--ht-paper)',
            letterSpacing: '-0.01em',
            border: 'none',
          }}
          aria-label="Start the adventure"
        >
          <Play size={18} fill="currentColor" aria-hidden="true" />
          Start the trip
        </button>
        <button
          type="button"
          onClick={onSave}
          disabled={!hasUnsavedChanges}
          className="inline-flex items-center gap-2 px-4 transition-opacity"
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: '12px',
            letterSpacing: '0.08em',
            height: 56,
            background: 'transparent',
            color: 'var(--ht-text)',
            border: '1px solid var(--ht-ink)',
            textTransform: 'uppercase',
            opacity: hasUnsavedChanges ? 1 : 0.4,
            cursor: hasUnsavedChanges ? 'pointer' : 'default',
          }}
          aria-label={hasUnsavedChanges ? 'Save adventure' : 'Adventure already saved'}
        >
          <Bookmark size={14} aria-hidden="true" />
          {hasUnsavedChanges ? 'Save' : 'Saved'}
        </button>
        <span
          className="ml-auto inline-flex items-center gap-1.5"
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: '11px',
            letterSpacing: '0.08em',
            color: 'var(--ht-text-muted)',
            textTransform: 'uppercase',
          }}
        >
          <Clock size={12} aria-hidden="true" />
          {tracks.length} tracks -- {formatMinutes(totalDurationMs)}
        </span>
      </div>

      {/* Timeline */}
      <ol className="space-y-0" data-testid="adventure-timeline">
        {tracks.map((track, i) => {
          const narrationAfter = narration[i];
          const isLast = i === tracks.length - 1;
          return (
            <motion.li
              key={`${track.id}-${i}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04, duration: 0.32, ease: [0.16, 1.04, 0.32, 1.02] }}
            >
              <TimelineRow track={track} index={i} />
              {!isLast && narrationAfter && <NarrationBubble text={narrationAfter} />}
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}

function TimelineRow({ track, index }: { track: CatalogTrack; index: number }) {
  return (
    <div className="flex items-start gap-4 py-3">
      <span
        className="flex-shrink-0 self-center"
        style={{
          width: 22,
          fontFamily: 'var(--ht-font-mono)',
          fontSize: '11px',
          letterSpacing: '0.04em',
          color: 'var(--ht-text-muted)',
          textAlign: 'right',
        }}
        aria-hidden="true"
      >
        {String(index + 1).padStart(2, '0')}
      </span>
      <div
        className="flex-shrink-0 relative overflow-hidden"
        style={{ width: 80, height: 80, background: track.accentColor ?? 'var(--ht-bruise)' }}
        aria-hidden="true"
      >
        {track.artworkUrl ? (
          <img
            src={track.artworkUrl}
            alt=""
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = 'none';
            }}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <Music size={24} style={{ color: 'var(--ht-paper)', opacity: 0.7 }} />
          </div>
        )}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(244,239,230,0.15) 1px, transparent 1px)',
            backgroundSize: '10px 10px',
            mixBlendMode: 'overlay',
          }}
        />
      </div>
      <div className="flex-1 min-w-0">
        <p
          className="italic truncate"
          style={{
            fontFamily: 'var(--ht-font-display)',
            fontSize: '22px',
            lineHeight: 1.15,
            color: 'var(--ht-text)',
            letterSpacing: '-0.01em',
          }}
        >
          {track.title}
        </p>
        <p
          className="mt-1 truncate"
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: '11px',
            letterSpacing: '0.08em',
            color: 'var(--ht-text-muted)',
            textTransform: 'uppercase',
          }}
        >
          {track.artist}
          {track.album ? ` -- ${track.album}` : ''}
        </p>
      </div>
      <span
        className="flex-shrink-0 self-center"
        style={{
          fontFamily: 'var(--ht-font-mono)',
          fontSize: '11px',
          letterSpacing: '0.04em',
          color: 'var(--ht-text-muted)',
        }}
      >
        {formatDuration(track.durationMs)}
      </span>
    </div>
  );
}

function NarrationBubble({ text }: { text: string }) {
  return (
    <div className="pl-[46px] pr-2 pb-3">
      <div
        className="inline-block p-4"
        style={{
          maxWidth: '80%',
          background: 'var(--ht-ink)',
          color: 'var(--ht-paper)',
          fontFamily: 'var(--ht-font-display)',
          fontSize: '14px',
          fontStyle: 'italic',
          lineHeight: 1.4,
          letterSpacing: '-0.005em',
        }}
      >
        {text}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatDuration(ms?: number): string {
  if (!ms || ms < 1000) return '--:--';
  const total = Math.round(ms / 1000);
  const min = Math.floor(total / 60);
  const sec = total % 60;
  return `${min}:${sec.toString().padStart(2, '0')}`;
}

function formatMinutes(ms: number): string {
  const totalMin = Math.max(1, Math.round(ms / 60000));
  if (totalMin < 60) return `${totalMin} min`;
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}
