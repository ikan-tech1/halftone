/**
 * UnifiedTrack — the cross-source flat shape from HALFTONE_SPEC §A1.
 *
 * Every source (YouTube, Internet Archive, Jamendo, Local uploads, Apple,
 * Spotify-readonly, internet-radio) produces this exact shape. UI surfaces
 * (Search, DJ, Library) consume only this — they never branch on provider
 * internals.
 *
 * This shape is INTENTIONALLY simpler than the full Zod `Track` (which
 * carries UUIDs, audio-features, multi-source merging). It's the wire/UI
 * shape; the full Zod `Track` is the persistence/AudioGraph shape. The
 * two coexist deliberately:
 *   - UnifiedTrack: edge functions, search results, NL hooks, /api/*
 *   - Track:        IndexedDB persistence, AudioGraph dispatch, dedupe internals
 *
 * Conversion helpers live in this file (`toUnifiedTrack`, `fromUnifiedTrack`)
 * so each provider can emit either shape without re-implementing the rules.
 */

// ---------------------------------------------------------------------------
// TrackSource — the canonical source union
// ---------------------------------------------------------------------------

export type TrackSource =
  | 'youtube'
  | 'archive' // Internet Archive (audio + etree)
  | 'jamendo'
  | 'local' // user-uploaded files (Tauri or web upload)
  | 'apple' // Apple MusicKit (subscriber only)
  | 'spotify-readonly' // imported library only — never playable
  | 'radio'; // internet radio (SomaFM, etc.) — discovery surface

/**
 * Source ranking for dedupe — lower number = higher quality / preferred.
 * Per HALFTONE_SPEC §A1 dedupe rules:
 *   local > apple > archive > jamendo > spotify-readonly > youtube > radio
 */
export const TRACK_SOURCE_PRIORITY: Record<TrackSource, number> = {
  local: 0,
  apple: 1,
  archive: 2,
  jamendo: 3,
  'spotify-readonly': 4,
  youtube: 5,
  radio: 6,
};

// ---------------------------------------------------------------------------
// Capability flags
// ---------------------------------------------------------------------------

/**
 * Lightweight per-track capability flags as defined in HALFTONE_SPEC §A1.
 *
 * - canVisualize : true when audio is CORS-clean + DRM-free, so FFT works
 * - canScrobble  : true when we have enough metadata to scrobble (Last.fm /
 *                  ListenBrainz). False for radio + most YouTube.
 * - canDownload  : true for user uploads + IA + Jamendo CC; never for
 *                  YouTube/Apple (TOS).
 */
export interface UnifiedCapabilities {
  canVisualize: boolean;
  canScrobble: boolean;
  canDownload: boolean;
}

// ---------------------------------------------------------------------------
// UnifiedTrack
// ---------------------------------------------------------------------------

/**
 * The flat, cross-source Track shape.
 *
 * Exactly one of `streamUrl` (HTMLMediaElement-compatible) or `videoId`
 * (YouTube IFrame Player) is set. The QueueManager (Wave A2) dispatches
 * to the appropriate playback driver based on which one is non-null.
 */
export interface UnifiedTrack {
  /**
   * Stable composite id: '<source>:<provider_external_id>'.
   * Examples:
   *   'yt:dQw4w9WgXcQ'
   *   'ia:gd77-05-08:track01'
   *   'jamendo:1781603'
   *   'local:f3ab12cd'      (UUID for the upload)
   *   'apple:1454833884'
   *   'radio:somafm-groovesalad'
   */
  id: string;

  title: string;
  artist: string;
  album?: string;
  year?: number;
  durationMs: number;
  artworkUrl?: string;
  source: TrackSource;

  /**
   * <audio>-compatible direct stream URL. EXACTLY ONE of (streamUrl, videoId)
   * is set. Use streamUrl for IA / Jamendo / local blob / Apple-pre-resolved
   * / radio HLS.
   */
  streamUrl?: string;

  /**
   * YouTube videoId. EXACTLY ONE of (streamUrl, videoId) is set. The YT
   * IFrame Player handles it (no streamUrl available because of DRM).
   */
  videoId?: string;

  capabilities: UnifiedCapabilities;

  // ---------------------------------------------------------------------------
  // Optional cross-cutting metadata
  // ---------------------------------------------------------------------------

  /** International Standard Recording Code. Primary dedupe key when present. */
  isrc?: string;
  /** MusicBrainz Recording ID. Secondary dedupe key. */
  mbid?: string;
  /** Beats per minute, when known. */
  bpm?: number;
  /** Camelot-wheel key (e.g. '5A') or pitch ('A minor'), when known. */
  key?: string;
  /**
   * License string. Common values:
   *   'cc-by'  | 'cc-by-sa' | 'cc-by-nc' | 'cc0' | 'pd'
   *   'all-rights-reserved'  (default for major-label catalog)
   *   'taper-friendly'       (IA etree)
   *   'youtube'              (YouTube ToS embed-only)
   */
  license?: string;

  /** Provider-specific extras. UI may peek but should never branch hard on it. */
  providerMeta?: Record<string, unknown>;
}

// ---------------------------------------------------------------------------
// Normalization helpers (used by dedupe + display)
// ---------------------------------------------------------------------------

/**
 * Suffixes that should be stripped before comparing titles for dedupe.
 * Case-insensitive match; the rule is "if the title is the same modulo this
 * decoration, treat it as the same track".
 */
const TITLE_NOISE_PATTERNS: RegExp[] = [
  /\s*\(remaster(ed)?\)\s*$/i,
  /\s*\(\d{4}\s*-?\s*remaster(ed)?\)\s*$/i,
  /\s*\(\d{4}\s*remaster(ed)?\)\s*$/i,
  /\s*\(live\)\s*$/i,
  /\s*\(live\s+at[^)]*\)\s*$/i,
  /\s*\(album\s+version\)\s*$/i,
  /\s*\(radio\s+edit\)\s*$/i,
  /\s*\(deluxe(\s+edition)?\)\s*$/i,
  /\s*\(bonus\s+track\)\s*$/i,
  /\s*\(stereo\)\s*$/i,
  /\s*\(mono\)\s*$/i,
  /\s*\(explicit\)\s*$/i,
  /\s*\[\d{4}\s*remaster(ed)?\]\s*$/i,
  /\s*\(official\s+(music\s+)?video\)\s*$/i,
  /\s*\(audio\)\s*$/i,
  /\s*\(lyric\s+video\)\s*$/i,
  /\s*\(hd\)\s*$/i,
  /\s*\[official\]\s*$/i,
];

/**
 * Normalize a track title for fuzzy comparison.
 * Lowercase + trim + strip common bracketed suffixes + collapse whitespace.
 */
export function normalizeTitle(raw: string): string {
  let t = raw.trim();
  // Strip common noise suffixes (repeat until none match — handles double-decoration)
  let changed = true;
  let guard = 0;
  while (changed && guard < 5) {
    changed = false;
    for (const re of TITLE_NOISE_PATTERNS) {
      const stripped = t.replace(re, '');
      if (stripped !== t) {
        t = stripped.trim();
        changed = true;
      }
    }
    guard++;
  }
  // Collapse internal whitespace + lowercase + strip remaining punctuation
  return t.toLowerCase().replace(/[^a-z0-9]+/g, '');
}

/**
 * Normalize an artist name for fuzzy comparison.
 * Lowercase + strip common prefixes ("The ") + strip punctuation.
 */
export function normalizeArtist(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^the\s+/, '')
    .replace(/[^a-z0-9]+/g, '');
}

/**
 * The composite key used by the dedupe pass when ISRC is unavailable.
 */
export function fuzzyTrackKey(track: Pick<UnifiedTrack, 'title' | 'artist'>): string {
  return `${normalizeTitle(track.title)}|${normalizeArtist(track.artist)}`;
}

// ---------------------------------------------------------------------------
// Type guards + builders
// ---------------------------------------------------------------------------

/** True iff a UnifiedTrack has a non-empty stream URL we can hand to <audio>. */
export function hasStreamUrl(track: UnifiedTrack): track is UnifiedTrack & { streamUrl: string } {
  return typeof track.streamUrl === 'string' && track.streamUrl.length > 0;
}

/** True iff a UnifiedTrack has a YouTube videoId. */
export function hasVideoId(track: UnifiedTrack): track is UnifiedTrack & { videoId: string } {
  return typeof track.videoId === 'string' && track.videoId.length > 0;
}

/**
 * Build a composite id from source + provider-local id.
 * Example: buildTrackId('youtube', 'dQw4w9WgXcQ') === 'yt:dQw4w9WgXcQ'
 */
export function buildTrackId(source: TrackSource, externalId: string): string {
  return `${shortSource(source)}:${externalId}`;
}

/** Source -> short id prefix used in `id`. */
function shortSource(s: TrackSource): string {
  switch (s) {
    case 'youtube':
      return 'yt';
    case 'archive':
      return 'ia';
    case 'jamendo':
      return 'jam';
    case 'local':
      return 'local';
    case 'apple':
      return 'apl';
    case 'spotify-readonly':
      return 'spr';
    case 'radio':
      return 'radio';
  }
}

/** Inverse of `shortSource` — used by the player to dispatch on source. */
export function parseTrackId(id: string): { source: TrackSource; externalId: string } | null {
  const idx = id.indexOf(':');
  if (idx < 0) return null;
  const prefix = id.slice(0, idx);
  const externalId = id.slice(idx + 1);
  const source = sourceFromPrefix(prefix);
  if (!source) return null;
  return { source, externalId };
}

function sourceFromPrefix(prefix: string): TrackSource | null {
  switch (prefix) {
    case 'yt':
      return 'youtube';
    case 'ia':
      return 'archive';
    case 'jam':
      return 'jamendo';
    case 'local':
      return 'local';
    case 'apl':
      return 'apple';
    case 'spr':
      return 'spotify-readonly';
    case 'radio':
      return 'radio';
    default:
      return null;
  }
}
