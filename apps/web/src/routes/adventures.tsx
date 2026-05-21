/**
 * Adventures — /adventures (Wave B6)
 *
 * Spec §4.8 — sonic journeys. Hero italic display + two-column workspace:
 *   - LEFT: From / To track pickers, tracks count slider, tempo + familiarity chips,
 *           the Plan the path button.
 *   - RIGHT: live preview with empty / planning / ready / error states.
 *           When ready, a vertical timeline of tracks with narration between
 *           and Start / Save actions on top.
 *
 * Below the workspace sits "Previous adventures" — a horizontal strip of
 * persisted trips loaded from localStorage.
 *
 * Planning path:
 *   - If both selected tracks have UUID ids, POST /api/adventure with the
 *     count/tempo/familiarity knobs.
 *   - Otherwise fall back to a deterministic local planner that builds a
 *     bridge between the two endpoints from the in-memory catalog and uses
 *     /api/adventure's narration shape (or a generated one if the call
 *     fails). This keeps the surface useful before the pgvector ingest.
 *
 * Player integration is READ-ONLY: setQueue/playTrack via the store, exactly
 * as the brief specifies.
 */

import { motion } from 'framer-motion';
import { Wand2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KnobPanel } from '../components/adventures/KnobPanel';
import { PreviewPanel } from '../components/adventures/PreviewPanel';
import { SavedAdventures } from '../components/adventures/SavedAdventures';
import { TrackPicker } from '../components/adventures/TrackPicker';
import {
  type AdventureRecord,
  type Familiarity,
  type TempoArc,
  defaultAdventureName,
  deleteAdventure,
  loadSavedAdventures,
  saveAdventure,
} from '../components/adventures/storage';
import type { PreviewState } from '../components/adventures/types';
import { useCatalog } from '../hooks/useCatalog';
import { type CatalogTrack, usePlayerStore } from '../stores/playerStore';
import { explainApiBase } from '../utils/explain-api-base';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface AdventurePayload {
  tracks: CatalogTrack[];
  narration: string[];
}

export default function AdventuresRoute() {
  const navigate = useNavigate();
  const { tracks: catalog } = useCatalog();

  // Inputs
  const [from, setFrom] = useState<CatalogTrack | null>(null);
  const [to, setTo] = useState<CatalogTrack | null>(null);
  const [count, setCount] = useState(12);
  const [tempo, setTempo] = useState<TempoArc>('build');
  const [familiarity, setFamiliarity] = useState<Familiarity>('mixed');

  // Preview state machine
  const [preview, setPreview] = useState<PreviewState>({ kind: 'idle' });

  // Saved adventures
  const [saved, setSaved] = useState<AdventureRecord[]>([]);
  const [activeSavedId, setActiveSavedId] = useState<string | null>(null);
  const [lastSavedSignature, setLastSavedSignature] = useState<string | null>(null);

  useEffect(() => {
    setSaved(loadSavedAdventures());
  }, []);

  const canPlan = from !== null && to !== null && from.id !== to.id;

  const handlePlan = useCallback(async () => {
    if (!from || !to) return;
    setActiveSavedId(null);
    setPreview({ kind: 'planning', fromTitle: from.title, toTitle: to.title });

    try {
      const result = await planAdventure({
        from,
        to,
        count,
        tempo,
        familiarity,
        catalog,
      });
      if (result.tracks.length < 2) {
        setPreview({
          kind: 'error',
          message: 'The DJ could not find a path with the catalog on hand. Pick another pair.',
        });
        return;
      }
      setPreview({ kind: 'ready', tracks: result.tracks, narration: result.narration });
      setLastSavedSignature(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown failure';
      setPreview({
        kind: 'error',
        message: `Owl Alpha is offline. ${msg}`.slice(0, 160),
      });
    }
  }, [from, to, count, tempo, familiarity, catalog]);

  const handleStart = useCallback(
    (tracks: CatalogTrack[]) => {
      if (tracks.length === 0) return;
      const [head, ...rest] = tracks;
      const store = usePlayerStore.getState();
      // Build a queue from the remaining tracks; playTrack consumes the first.
      store.playTrack(head, { queue: rest });
      navigate('/now-playing');
    },
    [navigate],
  );

  const handleSave = useCallback(() => {
    if (preview.kind !== 'ready' || !from || !to) return;
    const signature = adventureSignature(from, to, count, tempo, familiarity, preview.tracks);
    if (signature === lastSavedSignature) return;
    const record: AdventureRecord = {
      id: `adv-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name: defaultAdventureName(from, to),
      savedAt: new Date().toISOString(),
      from,
      to,
      count,
      tempo,
      familiarity,
      tracks: preview.tracks,
      narration: preview.narration,
    };
    setSaved(saveAdventure(record));
    setActiveSavedId(record.id);
    setLastSavedSignature(signature);
  }, [preview, from, to, count, tempo, familiarity, lastSavedSignature]);

  const handleDelete = useCallback(
    (id: string) => {
      setSaved(deleteAdventure(id));
      if (activeSavedId === id) setActiveSavedId(null);
    },
    [activeSavedId],
  );

  const handleLoadSaved = useCallback((record: AdventureRecord) => {
    setFrom(record.from);
    setTo(record.to);
    setCount(record.count);
    setTempo(record.tempo);
    setFamiliarity(record.familiarity);
    setPreview({ kind: 'ready', tracks: record.tracks, narration: record.narration });
    setActiveSavedId(record.id);
    setLastSavedSignature(
      adventureSignature(
        record.from,
        record.to,
        record.count,
        record.tempo,
        record.familiarity,
        record.tracks,
      ),
    );
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const hasUnsavedChanges = useMemo(() => {
    if (preview.kind !== 'ready' || !from || !to) return false;
    const sig = adventureSignature(from, to, count, tempo, familiarity, preview.tracks);
    return sig !== lastSavedSignature;
  }, [preview, from, to, count, tempo, familiarity, lastSavedSignature]);

  return (
    <div
      className="flex-1 min-h-0 overflow-y-auto"
      style={{ background: 'var(--ht-surface)', color: 'var(--ht-text)' }}
    >
      <Hero />

      <div className="px-4 md:px-8 pb-12 pt-2 max-w-[1280px] mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-6 lg:gap-10">
          {/* LEFT — knobs */}
          <section aria-label="Adventure inputs" className="space-y-7">
            <TrackPicker
              label="FROM"
              helper="Where the trip starts"
              selected={from}
              onSelect={setFrom}
              onClear={() => setFrom(null)}
            />
            <TrackPicker
              label="TO"
              helper="Where it lands"
              selected={to}
              onSelect={setTo}
              onClear={() => setTo(null)}
            />
            <KnobPanel
              count={count}
              tempo={tempo}
              familiarity={familiarity}
              onCountChange={setCount}
              onTempoChange={setTempo}
              onFamiliarityChange={setFamiliarity}
            />
            <button
              type="button"
              onClick={() => void handlePlan()}
              disabled={!canPlan || preview.kind === 'planning'}
              className="w-full inline-flex items-center justify-center gap-3 transition-transform"
              style={{
                fontFamily: 'var(--ht-font-display)',
                fontStyle: 'italic',
                fontSize: '20px',
                height: 56,
                background: canPlan ? 'var(--ht-risograph-orange)' : 'var(--ht-surface-sunk)',
                color: canPlan ? 'var(--ht-paper)' : 'var(--ht-text-muted)',
                letterSpacing: '-0.01em',
                cursor: canPlan ? 'pointer' : 'not-allowed',
                border: 'none',
              }}
              aria-label="Plan the adventure path"
            >
              <Wand2 size={18} aria-hidden="true" />
              {preview.kind === 'planning' ? 'Plotting...' : 'Plan the path'}
            </button>
            {!canPlan && (
              <p
                style={{
                  fontFamily: 'var(--ht-font-mono)',
                  fontSize: '11px',
                  letterSpacing: '0.06em',
                  color: 'var(--ht-text-muted)',
                  textTransform: 'uppercase',
                  textAlign: 'center',
                }}
              >
                Pick a start and destination to plan the route
              </p>
            )}
          </section>

          {/* RIGHT — preview */}
          <PreviewPanel
            state={preview}
            onStart={handleStart}
            onSave={handleSave}
            onRetry={() => void handlePlan()}
            hasUnsavedChanges={hasUnsavedChanges}
          />
        </div>

        <SavedAdventures
          records={saved}
          activeId={activeSavedId}
          onLoad={handleLoadSaved}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Hero
// ---------------------------------------------------------------------------

function Hero() {
  return (
    <header className="px-4 md:px-8 pt-10 pb-8 md:pt-14 md:pb-10 max-w-[1280px] mx-auto w-full">
      <motion.p
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32 }}
        style={{
          fontFamily: 'var(--ht-font-mono)',
          fontSize: '11px',
          letterSpacing: '0.16em',
          color: 'var(--ht-text-muted)',
          textTransform: 'uppercase',
        }}
      >
        Plan a path through sound -- 5 to 30 tracks
      </motion.p>
      <motion.h1
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1.04, 0.32, 1.02] }}
        className="italic"
        style={{
          fontFamily: 'var(--ht-font-display)',
          fontSize: 'clamp(72px, 10vw, 144px)',
          lineHeight: 0.94,
          letterSpacing: '-0.025em',
          color: 'var(--ht-text)',
          marginTop: 8,
          marginLeft: '-0.04em',
        }}
      >
        Take me somewhere
      </motion.h1>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.15 }}
        className="mt-5 max-w-2xl"
        style={{
          fontFamily: 'var(--ht-font-body)',
          fontSize: '17px',
          lineHeight: 1.5,
          color: 'var(--ht-text-muted)',
        }}
      >
        Pick a track to leave from and a track to land on. Set the shape of the trip and the DJ
        plots the route -- tracks, transitions, the lines in between.
      </motion.p>
    </header>
  );
}

// ---------------------------------------------------------------------------
// Planner
// ---------------------------------------------------------------------------

interface PlanArgs {
  from: CatalogTrack;
  to: CatalogTrack;
  count: number;
  tempo: TempoArc;
  familiarity: Familiarity;
  catalog: CatalogTrack[];
}

async function planAdventure(args: PlanArgs): Promise<AdventurePayload> {
  // Real API path requires UUIDs at both endpoints (the edge function
  // validates the input shape). When we have them, use the API and feed the
  // returned narration through; otherwise plan locally.
  if (UUID_RE.test(args.from.id) && UUID_RE.test(args.to.id)) {
    try {
      const remote = await callAdventureApi(args);
      if (remote) return remote;
    } catch {
      // Fall through to local
    }
  }
  return localPlan(args);
}

interface RemoteWaypoint {
  step: number;
  trackId: string | null;
  title?: string;
  artist?: string;
  bpm_target?: number | null;
  energy?: number;
  genre_hint?: string;
  mood_tags?: string[];
}

interface RemoteResponse {
  waypoints?: RemoteWaypoint[];
  narration?: string | null;
}

async function callAdventureApi(args: PlanArgs): Promise<AdventurePayload | null> {
  const resp = await fetch(`${explainApiBase()}/adventure`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      startTrackId: args.from.id,
      destinationTrackId: args.to.id,
      steps: args.count,
      narrate: true,
      tempo: args.tempo,
      familiarity: args.familiarity,
    }),
  });
  if (!resp.ok) return null;
  const data = (await resp.json()) as RemoteResponse;
  const waypoints = Array.isArray(data.waypoints) ? data.waypoints : [];
  // Stitch together a track list. The API may return null trackIds before
  // pgvector ingest; in that case we still want to render a useful path,
  // so we backfill from the catalog using the genre_hint.
  const tracks: CatalogTrack[] = [args.from];
  for (const wp of waypoints) {
    const resolved = wp.trackId
      ? args.catalog.find((t) => t.id === wp.trackId)
      : findCatalogTrackByHint(wp.genre_hint, args.catalog, tracks);
    if (resolved) tracks.push(resolved);
  }
  if (tracks[tracks.length - 1].id !== args.to.id) {
    tracks.push(args.to);
  }
  const baseNarration = splitNarration(data.narration ?? '', Math.max(0, tracks.length - 1));
  return {
    tracks: dedupeTracks(tracks).slice(0, Math.max(args.count, 2)),
    narration: baseNarration,
  };
}

/**
 * Local fallback planner. Builds an arc from the in-memory catalog by
 * scoring each candidate on its genre overlap, tempo direction, and a
 * weirdness factor controlled by the familiarity knob. Always seats the
 * endpoints at the start and end of the queue so the user's intent stays
 * legible.
 */
function localPlan(args: PlanArgs): AdventurePayload {
  const { from, to, count, tempo, familiarity, catalog } = args;
  const wantInside = Math.max(0, count - 2);

  // Pool of candidate middle tracks (exclude endpoints)
  const pool = catalog.filter((t) => t.id !== from.id && t.id !== to.id);
  if (pool.length === 0) {
    return {
      tracks: [from, to],
      narration: [`From ${from.title} to ${to.title} -- a direct cut.`],
    };
  }

  const fromTerms = termsFromTrack(from);
  const toTerms = termsFromTrack(to);

  const middle: CatalogTrack[] = [];
  const used = new Set<string>([from.id, to.id]);
  for (let i = 0; i < wantInside; i++) {
    const progress = (i + 1) / (wantInside + 1);
    const candidate = pickNextCandidate({
      pool,
      used,
      fromTerms,
      toTerms,
      progress,
      tempo,
      familiarity,
    });
    if (!candidate) break;
    middle.push(candidate);
    used.add(candidate.id);
  }

  const tracks = [from, ...middle, to];
  const narration = buildLocalNarration({ tracks, from, to, tempo, familiarity });
  return { tracks, narration };
}

interface PickArgs {
  pool: CatalogTrack[];
  used: Set<string>;
  fromTerms: Set<string>;
  toTerms: Set<string>;
  progress: number;
  tempo: TempoArc;
  familiarity: Familiarity;
}

function pickNextCandidate({
  pool,
  used,
  fromTerms,
  toTerms,
  progress,
  familiarity,
}: PickArgs): CatalogTrack | null {
  const familiarityBoost = familiarity === 'familiar' ? 1.8 : familiarity === 'mixed' ? 1 : 0.4;
  const weirdnessBoost = familiarity === 'weird' ? 1.4 : familiarity === 'mixed' ? 0.8 : 0.2;

  let best: { track: CatalogTrack; score: number } | null = null;
  for (const candidate of pool) {
    if (used.has(candidate.id)) continue;
    const terms = termsFromTrack(candidate);
    const fromOverlap = overlap(terms, fromTerms);
    const toOverlap = overlap(terms, toTerms);
    // As progress grows, weight pivots from fromTerms to toTerms
    const cohesion = fromOverlap * (1 - progress) + toOverlap * progress;
    const noveltyTerm = candidate.genre ? hashish(candidate.id) : 0.5;
    const score = cohesion * familiarityBoost + noveltyTerm * weirdnessBoost;
    if (!best || score > best.score) best = { track: candidate, score };
  }
  return best?.track ?? null;
}

function termsFromTrack(t: CatalogTrack): Set<string> {
  const fields = [t.genre, t.album, t.artist, t.title]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2);
  return new Set(fields);
}

function overlap(a: Set<string>, b: Set<string>): number {
  let hits = 0;
  for (const t of a) {
    if (b.has(t)) hits++;
  }
  return hits;
}

/** Tiny deterministic hash so the local planner stays stable across renders. */
function hashish(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 33 + id.charCodeAt(i)) >>> 0;
  return (h % 1000) / 1000;
}

function dedupeTracks(list: CatalogTrack[]): CatalogTrack[] {
  const seen = new Set<string>();
  const out: CatalogTrack[] = [];
  for (const t of list) {
    if (seen.has(t.id)) continue;
    seen.add(t.id);
    out.push(t);
  }
  return out;
}

function findCatalogTrackByHint(
  hint: string | undefined,
  catalog: CatalogTrack[],
  exclude: CatalogTrack[],
): CatalogTrack | undefined {
  if (!hint) return undefined;
  const lower = hint.toLowerCase();
  const excludeIds = new Set(exclude.map((t) => t.id));
  return catalog.find(
    (t) => !excludeIds.has(t.id) && (t.genre ?? '').toLowerCase().includes(lower),
  );
}

/**
 * Split the Owl Alpha narration (1-3 sentences) into N transition captions.
 * If it's a single sentence we reuse it once and let the rest stay
 * silent rather than padding with filler.
 */
function splitNarration(text: string, slots: number): string[] {
  if (slots <= 0) return [];
  const trimmed = text.trim();
  if (!trimmed) return new Array<string>(slots).fill('');
  const sentences = trimmed
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (sentences.length === 0) return new Array<string>(slots).fill('');
  const out: string[] = [];
  for (let i = 0; i < slots; i++) {
    out.push(sentences[i % sentences.length] ?? '');
  }
  return out;
}

interface LocalNarrationArgs {
  tracks: CatalogTrack[];
  from: CatalogTrack;
  to: CatalogTrack;
  tempo: TempoArc;
  familiarity: Familiarity;
}

function buildLocalNarration({
  tracks,
  from,
  to,
  tempo,
  familiarity,
}: LocalNarrationArgs): string[] {
  const slots = Math.max(0, tracks.length - 1);
  if (slots === 0) return [];
  const arc =
    tempo === 'steady'
      ? 'holding the tempo steady'
      : tempo === 'build'
        ? 'climbing the BPM ladder'
        : 'easing down toward calm';
  const flavor =
    familiarity === 'familiar'
      ? 'staying close to what you already love'
      : familiarity === 'mixed'
        ? 'leaving room for one or two left turns'
        : 'taking the long way around';
  const openings = [
    `Pulling you out of ${from.artist} and ${arc}.`,
    `Bridge cut -- ${flavor}.`,
    'Halfway in. The shape of the trip is showing.',
    'Pivoting toward the destination.',
    `Last stretch -- the lines start pointing at ${to.title}.`,
  ];
  const out: string[] = [];
  for (let i = 0; i < slots; i++) {
    out.push(openings[Math.min(i, openings.length - 1)]);
  }
  // Cap final caption with a clearer landing note when there is more than one slot
  if (out.length > 1) {
    out[out.length - 1] = `Closing in on ${to.title} by ${to.artist}.`;
  }
  return out;
}

function adventureSignature(
  from: CatalogTrack,
  to: CatalogTrack,
  count: number,
  tempo: TempoArc,
  familiarity: Familiarity,
  tracks: CatalogTrack[],
): string {
  const ids = tracks.map((t) => t.id).join('|');
  return `${from.id}::${to.id}::${count}::${tempo}::${familiarity}::${ids}`;
}
