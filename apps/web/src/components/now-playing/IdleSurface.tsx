/**
 * IdleSurface — the "no track playing" state.
 *
 * HALFTONE_SPEC.md §4.6: "No track playing: idle ambient (slow Perlin field
 * driven by time of day) + 'Pick something to listen to' + 3 suggested
 * tracks (use seed catalog)."
 *
 * The IdleAmbientCanvas already paints a slow drifting field. We layer a
 * single editorial sentence + three suggested rows. Each row plays its track
 * with the other two queued behind, so the user is one click from a session.
 */

import { Play } from 'lucide-react';
import type { CatalogTrack } from '../../stores/playerStore';
import { IdleAmbientCanvas } from '../visualizer/IdleAmbientCanvas';
import { formatTime } from './formatTime';

export interface IdleSurfaceProps {
  suggestions: CatalogTrack[];
  onPlay: (track: CatalogTrack, queue: CatalogTrack[]) => void;
}

export function IdleSurface({ suggestions, onPlay }: IdleSurfaceProps) {
  return (
    <div
      className="relative w-full h-full flex flex-col items-stretch"
      style={{ background: 'var(--ht-surface)' }}
    >
      <IdleAmbientCanvas className="absolute inset-0 w-full h-full opacity-70" />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(180deg, rgba(244,239,230,0) 0%, var(--ht-surface) 80%)',
        }}
      />
      <div className="relative z-10 flex flex-col flex-1 min-h-0 px-6 sm:px-12 py-10 max-w-3xl mx-auto w-full">
        <p
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: 11,
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            color: 'var(--ht-ochre)',
            marginBottom: 24,
          }}
        >
          The room is empty
        </p>
        <h1
          style={{
            fontFamily: 'var(--ht-font-display)',
            fontStyle: 'italic',
            fontWeight: 500,
            fontSize: 'clamp(56px, 9vw, 128px)',
            lineHeight: 0.95,
            color: 'var(--ht-text)',
            letterSpacing: '-0.02em',
            marginBottom: 40,
          }}
        >
          Pick something
          <br />
          to listen to.
        </h1>

        {suggestions.length > 0 && (
          <div
            style={{
              borderTop: '1px solid var(--ht-rule)',
              paddingTop: 24,
            }}
          >
            <p
              style={{
                fontFamily: 'var(--ht-font-mono)',
                fontSize: 10,
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                color: 'var(--ht-text-muted)',
                marginBottom: 16,
              }}
            >
              Try these tonight
            </p>
            <ul className="space-y-1">
              {suggestions.slice(0, 3).map((track, i) => (
                <li key={track.id}>
                  <button
                    type="button"
                    onClick={() => {
                      const rest = suggestions.slice(0, 3).filter((_, j) => j !== i);
                      onPlay(track, rest);
                    }}
                    className="group w-full flex items-center gap-4 py-3 text-left transition-colors"
                    style={{ borderBottom: '1px solid var(--ht-rule)' }}
                  >
                    <span
                      className="flex-shrink-0 flex items-center justify-center transition-colors"
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: '50%',
                        background: 'var(--ht-text)',
                        color: 'var(--ht-text-inverse)',
                      }}
                      aria-hidden="true"
                    >
                      <Play size={14} fill="currentColor" style={{ marginLeft: 1 }} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p
                        className="truncate"
                        style={{
                          fontFamily: 'var(--ht-font-display)',
                          fontStyle: 'italic',
                          fontSize: 22,
                          color: 'var(--ht-text)',
                          lineHeight: 1.1,
                        }}
                      >
                        {track.title}
                      </p>
                      <p
                        className="truncate"
                        style={{
                          fontFamily: 'var(--ht-font-mono)',
                          fontSize: 10,
                          letterSpacing: '0.1em',
                          textTransform: 'uppercase',
                          color: 'var(--ht-text-muted)',
                          marginTop: 4,
                        }}
                      >
                        {track.artist}
                        {track.album ? ` — ${track.album}` : ''}
                      </p>
                    </div>
                    <span
                      className="tabular-nums"
                      style={{
                        fontFamily: 'var(--ht-font-mono)',
                        fontSize: 11,
                        color: 'var(--ht-text-muted)',
                      }}
                    >
                      {formatTime(track.durationMs)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
