/**
 * ListeningCompanion — "Peek from the booth" sidebar — Wave C8
 *
 * Renders inside the /dj surface as a quiet sidebar card. Periodically polls
 * /api/companion with the user's last 20 played tracks. The server decides
 * whether to surface a card or stay silent.
 *
 * Decision per the spec: rather than a floating site-wide overlay (which
 * would need to mount inside layout.tsx — out of scope per COORDINATION.md),
 * we mount this on the /dj surface as a "PEEK FROM THE BOOTH" sidebar.
 * The persistent overlay is deferred to a future wave.
 *
 * Inside the card:
 *   - Editorial tagline (display italic)
 *   - Body (Söhne/Inter 16px)
 *   - Single suggested track (cover art + italic title + mono artist)
 *   - Play → resolves via /api/search and starts playback
 *   - Dismiss → 30-min quiet window
 *
 * Brand:
 *   - Bordered ink card on paper canvas
 *   - Acid Lime hairline + pulse dot when active
 *   - Hot Coral dismiss text on hover (matches DJ error tones)
 */

import { ChevronDown, ChevronUp, Play, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLibraryStore } from '../../stores/libraryStore';
import {
  type CompanionCard,
  DISMISS_QUIET_MS,
  FREQUENCY_INTERVALS,
  isInQuietWindow,
  useCompanionStore,
} from '../../stores/companionStore';
import { type CatalogTrack, usePlayerStore } from '../../stores/playerStore';
import { explainApiBase } from '../../utils/explain-api-base';
import { keyframes as pulseKeyframes } from '../dj/pulse-keyframes';

interface CompanionAPIResponse {
  kind: 'silent' | 'card';
  reason?: string;
  tagline?: string;
  body?: string;
  suggestion?: {
    title: string;
    artist: string;
    year: number | null;
    searchQuery: string;
  };
}

interface UnifiedSearchTrack {
  id: string;
  title: string;
  artist: string;
  album?: string;
  year?: number;
  durationMs?: number;
  artworkUrl?: string;
  source?: string;
  streamUrl?: string;
  videoId?: string;
}

interface SearchResponse {
  merged: UnifiedSearchTrack[];
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function unifiedToCatalog(t: UnifiedSearchTrack): CatalogTrack {
  // The unified shape uses `youtube` source with `videoId` for YT tracks.
  const isYoutube = t.source === 'youtube' || (t.videoId && !t.streamUrl);
  return {
    id: isYoutube ? `yt-${t.videoId ?? t.id}` : `companion-${t.id}`,
    iaIdentifier: t.id,
    title: t.title,
    artist: t.artist,
    album: t.album ?? '',
    genre: '',
    durationMs: t.durationMs ?? 0,
    streamUrl: t.streamUrl ?? '',
    artworkUrl: t.artworkUrl ?? '',
    year: t.year,
    source: isYoutube ? 'youtube' : (t.source as CatalogTrack['source']) ?? 'archive',
    youtubeVideoId: t.videoId,
  };
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ListeningCompanion() {
  const {
    status,
    card,
    frequency,
    lastDismissedAt,
    collapsed,
    enabledForSession,
    setStatus,
    setCard,
    dismiss,
    setCollapsed,
    disableForSession,
    setLastAskedAt,
  } = useCompanionStore();

  const playTrack = usePlayerStore((s) => s.playTrack);
  const recentlyPlayed = useLibraryStore((s) => s.recentlyPlayed ?? []);
  const currentTrack = usePlayerStore((s) => s.currentTrack);

  const [resolvingTrack, setResolvingTrack] = useState(false);
  const [pressHoldTimer, setPressHoldTimer] = useState<number | null>(null);
  const playCountRef = useRef(0);
  const lastTrackIdRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Tick on currentTrack change → bump the play count, fire the companion
  // once we cross the interval threshold for the current frequency.
  useEffect(() => {
    if (!enabledForSession) return;
    if (!currentTrack) return;
    if (lastTrackIdRef.current === currentTrack.id) return;
    lastTrackIdRef.current = currentTrack.id;
    playCountRef.current += 1;

    const threshold = FREQUENCY_INTERVALS[frequency];
    if (playCountRef.current < threshold) return;
    // Quiet window — don't ask while dismissed
    if (isInQuietWindow(lastDismissedAt)) return;

    playCountRef.current = 0;
    void askCompanion();
  }, [currentTrack, frequency, lastDismissedAt, enabledForSession]);

  // First-mount: if there's no card, try once after a short delay so the
  // sidebar is never empty for evangelist users.
  useEffect(() => {
    if (!enabledForSession) return;
    if (card) return;
    if (isInQuietWindow(lastDismissedAt)) return;
    if (recentlyPlayed.length === 0) return;

    const t = window.setTimeout(() => {
      void askCompanion();
    }, 800);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const askCompanion = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setStatus('loading');
    setLastAskedAt(Date.now());

    // Pull last 20 history entries and map onto the recent-track shape.
    const recentTracks = recentlyPlayed.slice(0, 20).map((h) => {
      // history items use stationId / stationName — split the "Title · Artist".
      const name = h.stationName ?? '';
      const sep = name.indexOf(' · ');
      const title = sep > 0 ? name.slice(0, sep) : name;
      const artist = sep > 0 ? name.slice(sep + 3) : '';
      return { id: h.stationId, title, artist };
    });

    try {
      const base = explainApiBase();
      const resp = await fetch(`${base}/companion`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recentTracks,
          frequency,
          lastDismissedMsAgo: lastDismissedAt > 0 ? Date.now() - lastDismissedAt : 0,
        }),
        signal: controller.signal,
      });
      if (!resp.ok) {
        setStatus('silent');
        return;
      }
      const data = (await resp.json()) as CompanionAPIResponse;
      if (data.kind === 'card' && data.tagline && data.body && data.suggestion) {
        const newCard: CompanionCard = {
          id: `cc-${Date.now()}`,
          tagline: data.tagline,
          body: data.body,
          suggestion: data.suggestion,
          receivedAt: Date.now(),
        };
        setCard(newCard);
      } else {
        setStatus('silent');
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      // Fail-silent on a passive feature
      setStatus('silent');
    }
  }, [frequency, recentlyPlayed, lastDismissedAt, setCard, setStatus, setLastAskedAt]);

  const onPlay = useCallback(async () => {
    if (!card) return;
    setResolvingTrack(true);
    try {
      const base = explainApiBase();
      const resp = await fetch(
        `${base}/search?q=${encodeURIComponent(card.suggestion.searchQuery)}&limit=4`,
      );
      if (!resp.ok) {
        setResolvingTrack(false);
        return;
      }
      const data = (await resp.json()) as SearchResponse;
      const hit = data.merged?.[0];
      if (!hit) {
        setResolvingTrack(false);
        return;
      }
      const catalogTrack = unifiedToCatalog(hit);
      playTrack(catalogTrack);
    } catch {
      // ignore — passive feature
    } finally {
      setResolvingTrack(false);
    }
  }, [card, playTrack]);

  // Long-press the dismiss → disable for session
  const onDismissPressStart = useCallback(() => {
    const handle = window.setTimeout(() => {
      disableForSession();
      setPressHoldTimer(null);
    }, 1000);
    setPressHoldTimer(handle);
  }, [disableForSession]);

  const onDismissPressEnd = useCallback(() => {
    if (pressHoldTimer) {
      window.clearTimeout(pressHoldTimer);
      setPressHoldTimer(null);
      dismiss();
    }
  }, [pressHoldTimer, dismiss]);

  // The card is the canonical content; render the shell whenever the
  // companion is enabled for the session.
  const showCard = useMemo(() => status === 'card' && card !== null, [status, card]);

  if (!enabledForSession) {
    return null;
  }

  return (
    <aside
      aria-label="Peek from the booth"
      style={{
        position: 'relative',
        padding: 18,
        border: '1px solid var(--ht-rule-strong)',
        background: 'var(--ht-surface)',
        transition: 'transform 280ms var(--ht-ease-poster), opacity 280ms var(--ht-ease-poster)',
      }}
    >
      <style>{pulseKeyframes}</style>

      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: collapsed ? 0 : 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span
            aria-hidden="true"
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: 'var(--ht-acid-lime)',
              border: '1px solid var(--ht-ink)',
              animation: status === 'loading' ? 'ht-dj-pulse 1.6s ease-in-out infinite' : 'none',
            }}
          />
          <span
            style={{
              fontFamily: 'var(--ht-font-mono)',
              fontSize: 10,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: 'var(--ht-text-muted)',
            }}
          >
            Peek from the booth
          </span>
        </div>
        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? 'Expand the companion panel' : 'Collapse the companion panel'}
          aria-expanded={!collapsed}
          style={{
            background: 'transparent',
            border: 'none',
            padding: 4,
            cursor: 'pointer',
            color: 'var(--ht-text-muted)',
            display: 'inline-flex',
            transition: 'color 120ms var(--ht-ease-poster)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = 'var(--ht-text)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = 'var(--ht-text-muted)';
          }}
        >
          {collapsed ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
        </button>
      </header>

      {!collapsed && (
        <>
          {showCard && card ? (
            <CardBody
              card={card}
              onPlay={onPlay}
              onDismissPressStart={onDismissPressStart}
              onDismissPressEnd={onDismissPressEnd}
              resolving={resolvingTrack}
            />
          ) : status === 'loading' ? (
            <LoadingState />
          ) : isInQuietWindow(lastDismissedAt) ? (
            <QuietState lastDismissedAt={lastDismissedAt} />
          ) : (
            <IdleState />
          )}
        </>
      )}
    </aside>
  );
}

// ---------------------------------------------------------------------------
// States
// ---------------------------------------------------------------------------

interface CardBodyProps {
  card: CompanionCard;
  onPlay: () => void;
  onDismissPressStart: () => void;
  onDismissPressEnd: () => void;
  resolving: boolean;
}

function CardBody({
  card,
  onPlay,
  onDismissPressStart,
  onDismissPressEnd,
  resolving,
}: CardBodyProps) {
  return (
    <div>
      <p
        style={{
          margin: 0,
          fontFamily: 'var(--ht-font-display)',
          fontStyle: 'italic',
          fontSize: 22,
          lineHeight: 1.15,
          color: 'var(--ht-text)',
          fontWeight: 500,
          letterSpacing: '-0.01em',
        }}
      >
        {card.tagline}
      </p>
      <p
        style={{
          margin: '12px 0 0',
          fontFamily: 'var(--ht-font-body)',
          fontSize: 14,
          lineHeight: 1.5,
          color: 'var(--ht-text-muted)',
        }}
      >
        {card.body}
      </p>

      {/* Suggestion */}
      <div
        style={{
          marginTop: 16,
          padding: 12,
          background: 'var(--ht-surface-sunk)',
          border: '1px solid var(--ht-rule)',
        }}
      >
        <p
          style={{
            margin: 0,
            fontFamily: 'var(--ht-font-mono)',
            fontSize: 10,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--ht-text-muted)',
          }}
        >
          Try this
        </p>
        <p
          style={{
            margin: '6px 0 0',
            fontFamily: 'var(--ht-font-display)',
            fontStyle: 'italic',
            fontSize: 18,
            lineHeight: 1.15,
            color: 'var(--ht-text)',
            fontWeight: 500,
          }}
        >
          {card.suggestion.title}
        </p>
        <p
          style={{
            margin: '4px 0 0',
            fontFamily: 'var(--ht-font-mono)',
            fontSize: 11,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--ht-text-muted)',
          }}
        >
          {card.suggestion.artist}
          {card.suggestion.year ? ` · ${card.suggestion.year}` : ''}
        </p>
      </div>

      {/* Actions */}
      <div style={{ marginTop: 14, display: 'flex', gap: 10, alignItems: 'center' }}>
        <button
          type="button"
          onClick={onPlay}
          disabled={resolving}
          aria-label={`Play ${card.suggestion.title} by ${card.suggestion.artist}`}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '8px 14px',
            background: 'var(--ht-risograph-orange)',
            color: 'var(--ht-paper)',
            border: 'none',
            cursor: resolving ? 'wait' : 'pointer',
            fontFamily: 'var(--ht-font-body)',
            fontSize: 13,
            fontWeight: 700,
            opacity: resolving ? 0.6 : 1,
            transition: 'filter 120ms var(--ht-ease-poster)',
          }}
          onMouseEnter={(e) => {
            if (resolving) return;
            e.currentTarget.style.filter = 'brightness(1.06)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.filter = 'brightness(1)';
          }}
        >
          <Play size={11} fill="currentColor" stroke="none" aria-hidden="true" />
          {resolving ? 'Pulling' : 'Play'}
        </button>
        <button
          type="button"
          onMouseDown={onDismissPressStart}
          onMouseUp={onDismissPressEnd}
          onMouseLeave={onDismissPressEnd}
          onTouchStart={onDismissPressStart}
          onTouchEnd={onDismissPressEnd}
          aria-label="Dismiss the companion. Long-press to silence for the session."
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 12px',
            background: 'transparent',
            border: '1px solid var(--ht-rule-strong)',
            color: 'var(--ht-text-muted)',
            cursor: 'pointer',
            fontFamily: 'var(--ht-font-mono)',
            fontSize: 10,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            transition: 'border-color 120ms var(--ht-ease-poster), color 120ms var(--ht-ease-poster)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'var(--ht-hot-coral)';
            e.currentTarget.style.color = 'var(--ht-hot-coral)';
          }}
        >
          <X size={11} aria-hidden="true" />
          Dismiss
        </button>
      </div>
      <p
        style={{
          margin: '10px 0 0',
          fontFamily: 'var(--ht-font-mono)',
          fontSize: 9,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'var(--ht-text-muted)',
        }}
      >
        Long-press dismiss to silence for the session
      </p>
    </div>
  );
}

function LoadingState() {
  return (
    <div aria-hidden="true">
      <div
        style={{
          height: 18,
          width: '85%',
          background: 'rgba(11,10,7,0.08)',
          marginBottom: 10,
        }}
      />
      <div
        style={{
          height: 14,
          width: '95%',
          background: 'rgba(11,10,7,0.08)',
          marginBottom: 6,
        }}
      />
      <div
        style={{
          height: 14,
          width: '78%',
          background: 'rgba(11,10,7,0.08)',
        }}
      />
    </div>
  );
}

function QuietState({ lastDismissedAt }: { lastDismissedAt: number }) {
  const minsLeft = Math.max(0, Math.ceil((DISMISS_QUIET_MS - (Date.now() - lastDismissedAt)) / 60000));
  return (
    <p
      style={{
        margin: 0,
        fontFamily: 'var(--ht-font-body)',
        fontSize: 14,
        lineHeight: 1.5,
        color: 'var(--ht-text-muted)',
      }}
    >
      Quiet for the next {minsLeft} minute{minsLeft === 1 ? '' : 's'}.
    </p>
  );
}

function IdleState() {
  return (
    <p
      style={{
        margin: 0,
        fontFamily: 'var(--ht-font-body)',
        fontSize: 14,
        lineHeight: 1.5,
        color: 'var(--ht-text-muted)',
      }}
    >
      Watching what you play. Will speak when there's something specific to add.
    </p>
  );
}
