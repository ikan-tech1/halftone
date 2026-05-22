/**
 * Search route — HALFTONE_SPEC §4.4 implementation.
 *
 * Hero italic input → tab row → results grouped by source OR editorial
 * Browse grid (when no query). Federated across YouTube, Internet Archive,
 * Jamendo, Local catalog, Library, Lyrics; client-side filtered by the
 * active tab.
 *
 * Auto-detects natural-language queries (5+ words OR starts with a quote)
 * and routes them through useNLSearch — same `/api/search` endpoint, but
 * the result rows are tagged as vibe matches.
 *
 * Wedge over Spotify: parallel federation across CC sources + YouTube is
 * what makes the catalog feel infinite. Every row plays via playerStore.
 *
 * Standards held:
 *   - 250ms debounce; Enter forces immediate search.
 *   - Search input auto-focuses on mount; ⌘K already wired by CommandPalette.
 *   - Recent searches surfaced when input is empty + focused.
 *   - No spinners > 400ms — skeletons swap to halftone-dot animation.
 *   - Brand-stack typography, named hues only; no glassmorphism.
 */

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BrowseGrid,
  EmptyResults,
  ErrorState,
  LoadingState,
  RecentSearches,
  ResultRow,
  SOURCE_META,
  SearchInput,
  SectionHeader,
  type SourceFilter,
  SourceTabs,
  badgeForUnifiedSource,
  colorForUnifiedSource,
  formatDuration,
  levenshtein,
  tabForUnifiedSource,
} from '../components/search';
import { useCatalog } from '../hooks/useCatalog';
import { useRecentSearches } from '../hooks/useRecentSearches';
import { useLibraryStore } from '../stores/libraryStore';
import { type CatalogTrack, usePlayerStore } from '../stores/playerStore';
import { useUIStore } from '../stores/uiStore';
import { useNLSearch } from '../utils/use-nl-search';

import type { UnifiedTrack } from '@halftone/catalog';
import type { Track } from '@halftone/state';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Genre words used by the did-you-mean suggester. */
const SUGGESTION_VOCAB = [
  'ambient',
  'jazz',
  'electronic',
  'classical',
  'post-rock',
  'folk',
  'lo-fi',
  'experimental',
  'soul',
  'house',
  'techno',
  'dub',
  'reggae',
  'gospel',
  'shoegaze',
  'punk',
  'metal',
  'country',
  'bluegrass',
  'baroque',
  'minimalism',
];

const DEBOUNCE_MS = 250;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Detects natural-language queries: quoted, or 5+ words. */
function looksNL(q: string): boolean {
  const trimmed = q.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('"') || trimmed.startsWith('“') || trimmed.startsWith('‘')) return true;
  const words = trimmed.split(/\s+/);
  return words.length > 5;
}

/** Convert a UnifiedTrack from the federated /api/search payload to the
 * CatalogTrack shape understood by playerStore. */
function unifiedToCatalogTrack(t: UnifiedTrack): CatalogTrack {
  const isYouTube = t.source === 'youtube';
  const youtubeVideoId = isYouTube ? (t.videoId ?? t.id.replace(/^yt:/, '')) : undefined;
  return {
    id: t.id,
    iaIdentifier: t.id.includes(':') ? (t.id.split(':')[1] ?? t.id) : t.id,
    title: t.title,
    artist: t.artist,
    album: t.album ?? '',
    genre: providerLabelForGenre(t),
    durationMs: t.durationMs ?? 0,
    streamUrl: t.streamUrl ?? '',
    artworkUrl: t.artworkUrl ?? '',
    year: t.year,
    license: t.license,
    source: mapUnifiedSourceToPlayerSource(t.source),
    youtubeVideoId,
  };
}

function mapUnifiedSourceToPlayerSource(s: UnifiedTrack['source']): CatalogTrack['source'] {
  switch (s) {
    case 'spotify-readonly':
      return 'archive';
    case 'radio':
      return 'archive';
    default:
      return s;
  }
}

function providerLabelForGenre(t: UnifiedTrack): string {
  const meta = t.providerMeta as { genre?: string } | undefined;
  if (meta?.genre) return meta.genre;
  if (t.source === 'youtube') return 'YouTube';
  if (t.source === 'jamendo') return 'Jamendo';
  if (t.source === 'local') return 'Local';
  return 'Internet Archive';
}

/** Convert a persisted library Track into a CatalogTrack playerStore understands. */
function libraryTrackToCatalog(t: Track): CatalogTrack {
  const primary = t.sources?.[0];
  const source = primary?.provider;
  const isYouTube = primary?.uri.includes('youtube') || primary?.uri.includes('youtu.be');
  const youtubeVideoId = isYouTube ? extractVideoId(primary?.uri ?? '') : undefined;
  return {
    id: t.id,
    iaIdentifier: t.id,
    title: t.title,
    artist: t.artist,
    album: t.album ?? '',
    genre: t.genre ?? '',
    durationMs: t.durationMs ?? 0,
    streamUrl: primary?.uri ?? '',
    artworkUrl: t.artworkUrl ?? '',
    accentColor: t.accentColor,
    source: mapLibrarySource(source),
    youtubeVideoId,
  };
}

function mapLibrarySource(
  provider: Track['sources'][number]['provider'] | undefined,
): CatalogTrack['source'] {
  switch (provider) {
    case 'apple':
      return 'apple';
    case 'subsonic':
      return 'subsonic';
    case 'local':
      return 'local';
    case 'archive':
    case 'cc':
      return 'archive';
    default:
      return 'archive';
  }
}

function extractVideoId(uri: string): string | undefined {
  const match = uri.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/);
  return match ? match[1] : undefined;
}

/** Project a CatalogTrack into the persisted library Track shape. */
function catalogToLibraryTrack(c: CatalogTrack): Track {
  const provider: Track['sources'][number]['provider'] =
    c.source === 'youtube'
      ? 'archive' // YouTube isn't a library provider — stash uri only.
      : c.source === 'apple'
        ? 'apple'
        : c.source === 'subsonic'
          ? 'subsonic'
          : c.source === 'local'
            ? 'local'
            : 'archive';
  return {
    id: c.id,
    title: c.title,
    artist: c.artist,
    album: c.album,
    durationMs: c.durationMs,
    artworkUrl: c.artworkUrl,
    genre: c.genre,
    accentColor: c.accentColor,
    sources: [
      {
        provider,
        uri: c.youtubeVideoId ? `https://www.youtube.com/watch?v=${c.youtubeVideoId}` : c.streamUrl,
        canVisualize: c.source !== 'youtube' && c.source !== 'apple',
      },
    ],
  };
}

interface UnifiedRow {
  track: UnifiedTrack;
  tab: SourceFilter;
}

interface LibraryRow {
  track: CatalogTrack;
  tab: 'library';
}

interface CatalogRow {
  track: CatalogTrack;
  tab: 'local';
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export default function SearchRoute() {
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const pushToast = useUIStore((s) => s.pushToast);
  const playTrack = usePlayerStore((s) => s.playTrack);
  const enqueue = usePlayerStore((s) => s.addTrackToQueue);
  const currentTrack = usePlayerStore((s) => s.currentTrack);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const likedIds = useLibraryStore((s) => s.likedIds);
  const likeTrack = useLibraryStore((s) => s.likeTrack);
  const unlikeTrack = useLibraryStore((s) => s.unlikeTrack);
  const addToLibrary = useLibraryStore((s) => s.addTrackToLibrary);
  const tracksCache = useLibraryStore((s) => s.tracksCache);

  const inputRef = useRef<HTMLInputElement>(null);
  const [rawQuery, setRawQuery] = useState('');
  const [debounced, setDebounced] = useState('');
  const [tab, setTab] = useState<SourceFilter>('all');
  const [inputFocused, setInputFocused] = useState(false);
  // When a Browse-grid tile is clicked we want the input to show the friendly
  // label (e.g. "Ambient") but the federated search to run on the rich
  // OR-expanded query (e.g. "ambient OR drone OR brian eno"). This ref pins
  // the rich query through one debounce cycle; cleared on any user keystroke.
  const queryOverrideRef = useRef<string | null>(null);
  const {
    recent,
    push: pushRecent,
    remove: removeRecent,
    clear: clearRecent,
  } = useRecentSearches();

  // Auto-focus on mount.
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Legacy global shortcut bridge — keeps `/` and other surfaces wired.
  useEffect(() => {
    const handler = (): void => inputRef.current?.focus();
    window.addEventListener('halftone:focus-search', handler);
    return () => window.removeEventListener('halftone:focus-search', handler);
  }, []);

  // Track input focus for the "show recents" state.
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    const onFocus = (): void => setInputFocused(true);
    const onBlur = (): void => {
      // Delay so chip clicks register before the panel collapses.
      window.setTimeout(() => setInputFocused(false), 120);
    };
    el.addEventListener('focus', onFocus);
    el.addEventListener('blur', onBlur);
    return () => {
      el.removeEventListener('focus', onFocus);
      el.removeEventListener('blur', onBlur);
    };
  }, []);

  // Debounce query → debounced search trigger. Honors the genre-tile
  // override on a single cycle so the federated fetch uses the rich query
  // even though the visible input shows the friendly label.
  useEffect(() => {
    const t = window.setTimeout(() => {
      const override = queryOverrideRef.current;
      queryOverrideRef.current = null;
      setDebounced(override ?? rawQuery);
    }, DEBOUNCE_MS);
    return () => window.clearTimeout(t);
  }, [rawQuery]);

  // Deferred query for the catalog client-side filter — keeps typing snappy.
  const deferredQuery = useDeferredValue(debounced);

  // Federated unified-track search (drives YouTube + Archive + Jamendo + Local).
  const nl = useNLSearch(debounced, { limit: 40, debounceMs: 0 });
  const isNL = looksNL(rawQuery) || nl.isNL;

  // Always-on catalog filter (instant, in-memory).
  const catalog = useCatalog(deferredQuery);

  // ── Build typed rows per tab ────────────────────────────────────────────
  const unifiedRows = useMemo<UnifiedRow[]>(
    () =>
      nl.merged.map((track) => ({
        track,
        tab: tabForUnifiedSource(track.source),
      })),
    [nl.merged],
  );

  // Local Halftone catalog (Wave A1 seed) — surfaced under the LOCAL tab.
  const catalogRows = useMemo<CatalogRow[]>(() => {
    if (!debounced) return [];
    return catalog.tracks.slice(0, 40).map((track) => ({ track, tab: 'local' as const }));
  }, [catalog.tracks, debounced]);

  // User library — matched client-side from the IDB cache.
  const libraryRows = useMemo<LibraryRow[]>(() => {
    if (!debounced) return [];
    const q = debounced.toLowerCase().trim();
    const matches: LibraryRow[] = [];
    for (const track of tracksCache.values()) {
      if (
        track.title.toLowerCase().includes(q) ||
        track.artist.toLowerCase().includes(q) ||
        (track.album ?? '').toLowerCase().includes(q)
      ) {
        matches.push({ track: libraryTrackToCatalog(track), tab: 'library' });
      }
    }
    return matches.slice(0, 20);
  }, [debounced, tracksCache]);

  // ── Counts per tab — drives the SourceTabs counter chips ────────────────
  const counts = useMemo<Record<SourceFilter, number>>(() => {
    const c: Record<SourceFilter, number> = {
      all: 0,
      youtube: 0,
      library: libraryRows.length,
      local: catalogRows.length,
      archive: 0,
      lyrics: 0,
    };
    for (const r of unifiedRows) {
      if (r.tab === 'local') c.local += 1;
      else c[r.tab] += 1;
    }
    c.all = c.youtube + c.library + c.local + c.archive + c.lyrics;
    return c;
  }, [unifiedRows, libraryRows.length, catalogRows.length]);

  // ── Grouped rendering — one section per tab unless filtered ─────────────
  const groupedSections = useMemo(() => {
    const groups: Array<{
      tab: Exclude<SourceFilter, 'all'>;
      label: string;
      badge: string;
      color: string;
      tooltip: string;
      rows: Array<UnifiedRow | LibraryRow | CatalogRow>;
    }> = [];

    const pushGroup = (
      tabId: Exclude<SourceFilter, 'all'>,
      rows: Array<UnifiedRow | LibraryRow | CatalogRow>,
    ): void => {
      if (rows.length === 0) return;
      const meta = SOURCE_META[tabId];
      groups.push({
        tab: tabId,
        label: meta.label,
        badge: meta.badge,
        color: meta.color,
        tooltip: meta.tooltip,
        rows,
      });
    };

    if (tab === 'library' || tab === 'all') pushGroup('library', libraryRows);
    if (tab === 'youtube' || tab === 'all') {
      pushGroup(
        'youtube',
        unifiedRows.filter((r) => r.tab === 'youtube'),
      );
    }
    if (tab === 'archive' || tab === 'all') {
      pushGroup(
        'archive',
        unifiedRows.filter((r) => r.tab === 'archive'),
      );
    }
    if (tab === 'local' || tab === 'all') {
      const localFederated = unifiedRows.filter((r) => r.tab === 'local');
      const localAll: Array<UnifiedRow | CatalogRow> = [...localFederated, ...catalogRows];
      pushGroup('local', localAll);
    }
    // Lyrics: spec mentions LRCLIB reverse lookup; not wired yet (Wave C feature).
    // We always render the empty section with a "soon" mono caption rather than
    // a dead-end — see the lyrics inline message below.

    return groups;
  }, [tab, unifiedRows, libraryRows, catalogRows]);

  const hasQuery = debounced.trim().length > 0;
  const fedLoading = nl.loading && hasQuery;
  const showLoading = fedLoading && groupedSections.length === 0;
  const showResults = hasQuery && !showLoading && groupedSections.length > 0;
  const showEmpty = hasQuery && !fedLoading && groupedSections.length === 0 && nl.error === null;
  const showError = hasQuery && nl.error !== null && groupedSections.length === 0;
  const showLyricsHint = (tab === 'lyrics' || tab === 'all') && hasQuery && !showLoading;
  const showRecents = !hasQuery && inputFocused && recent.length > 0;

  // ── Did-you-mean suggestions ────────────────────────────────────────────
  const suggestions = useMemo(() => {
    if (!hasQuery) return [];
    const q = debounced.toLowerCase().trim();
    if (q.length < 3) return [];
    return SUGGESTION_VOCAB.map((word) => ({
      word,
      dist: levenshtein(q, word),
    }))
      .filter((s) => s.dist > 0 && s.dist <= Math.max(2, Math.floor(q.length / 3)))
      .sort((a, b) => a.dist - b.dist)
      .slice(0, 2)
      .map((s) => s.word);
  }, [hasQuery, debounced]);

  // ── Handlers ────────────────────────────────────────────────────────────
  const handlePlayUnified = useCallback(
    (track: UnifiedTrack, group: UnifiedTrack[]): void => {
      const ct = unifiedToCatalogTrack(track);
      const queue = group
        .filter((g) => g.id !== track.id)
        .slice(0, 30)
        .map(unifiedToCatalogTrack);
      playTrack(ct, { queue });
      pushRecent(debounced || rawQuery);
      navigate('/now-playing');
    },
    [navigate, playTrack, pushRecent, debounced, rawQuery],
  );

  const handlePlayCatalog = useCallback(
    (track: CatalogTrack, group: CatalogTrack[]): void => {
      const queue = group.filter((g) => g.id !== track.id).slice(0, 30);
      playTrack(track, { queue });
      pushRecent(debounced || rawQuery);
      navigate('/now-playing');
    },
    [navigate, playTrack, pushRecent, debounced, rawQuery],
  );

  const handleQueueUnified = useCallback(
    (track: UnifiedTrack): void => {
      enqueue(unifiedToCatalogTrack(track));
      pushToast({ message: 'Added to queue', description: track.title, tone: 'success' });
    },
    [enqueue, pushToast],
  );

  const handleQueueCatalog = useCallback(
    (track: CatalogTrack): void => {
      enqueue(track);
      pushToast({ message: 'Added to queue', description: track.title, tone: 'success' });
    },
    [enqueue, pushToast],
  );

  const handleLike = useCallback(
    (track: CatalogTrack | UnifiedTrack): void => {
      const id = track.id;
      if (likedIds.has(id)) {
        unlikeTrack(id);
        return;
      }
      const ct = 'iaIdentifier' in track ? track : unifiedToCatalogTrack(track);
      addToLibrary(catalogToLibraryTrack(ct));
      likeTrack(id);
    },
    [likedIds, likeTrack, unlikeTrack, addToLibrary],
  );

  const handleMore = useCallback(
    (track: CatalogTrack | UnifiedTrack): void => {
      pushToast({
        message: 'Track actions',
        description: `${track.title} — share, lineage, and Why menus land in the next pass.`,
        tone: 'info',
      });
    },
    [pushToast],
  );

  const handleSubmit = useCallback((): void => {
    // Enter → flush debounce immediately. Honors a pending genre-tile rich
    // query override; clears it so the next keystroke isn't sticky.
    const override = queryOverrideRef.current;
    queryOverrideRef.current = null;
    setDebounced(override ?? rawQuery);
  }, [rawQuery]);

  const handleClear = useCallback((): void => {
    queryOverrideRef.current = null;
    setRawQuery('');
    setDebounced('');
    inputRef.current?.focus();
  }, []);

  const handleMic = useCallback((): void => {
    pushToast({
      message: 'Hum-to-search coming soon',
      description: 'Whisper hum recognition lands with mobile Wave I8.',
      tone: 'info',
    });
  }, [pushToast]);

  const handleSuggest = useCallback((term: string): void => {
    setRawQuery(term);
    setDebounced(term);
    inputRef.current?.focus();
  }, []);

  const handleTrySource = useCallback((source: 'youtube' | 'archive'): void => {
    setTab(source);
  }, []);

  const handleRetry = useCallback((): void => {
    const q = debounced;
    setDebounced('');
    window.setTimeout(() => setDebounced(q), 0);
  }, [debounced]);

  // ── Render ──────────────────────────────────────────────────────────────
  return (
    <div className="ht-search-route">
      <div className="ht-search-route__hero">
        <div className="ht-search-route__hero-inner">
          <SearchInput
            ref={inputRef}
            value={rawQuery}
            onChange={(next) => {
              // Any user typing supersedes a pending genre-tile rich-query
              // override so the federated search reflects what they see.
              queryOverrideRef.current = null;
              setRawQuery(next);
            }}
            onSubmit={handleSubmit}
            onClear={handleClear}
            onMicClick={handleMic}
            placeholder={isNL ? 'something like Nala Sinephro' : 'Find any song'}
          />
          <SourceTabs
            active={tab}
            counts={counts}
            onSelect={setTab}
            hasResults={counts.all > 0 || hasQuery}
          />
          {hasQuery && (
            <p className="ht-search-route__status" aria-live="polite">
              {fedLoading
                ? 'Searching every source…'
                : nl.latencyMs > 0
                  ? `${counts.all} ${counts.all === 1 ? 'result' : 'results'} · ${nl.latencyMs}ms${nl.cached ? ' · cached' : ''}${isNL ? ' · vibe match' : ''}`
                  : ''}
            </p>
          )}
        </div>
      </div>

      <main className="ht-search-route__body">
        <div className="ht-search-route__body-inner">
          {!hasQuery && (
            <>
              {showRecents && (
                <RecentSearches
                  items={recent}
                  onPick={(term) => {
                    setRawQuery(term);
                    setDebounced(term);
                  }}
                  onRemove={removeRecent}
                  onClear={clearRecent}
                />
              )}
              <BrowseGrid
                onPick={(label, query) => {
                  // Show the short human label in the input, but fire the
                  // rich OR-expanded query against /api/search so federation
                  // returns 30+ tracks per click instead of bottoming out
                  // against the local seed (Catalog Scale P0 fix).
                  queryOverrideRef.current = query;
                  setRawQuery(label);
                  setDebounced(query);
                  pushRecent(label);
                  inputRef.current?.focus();
                }}
              />
            </>
          )}

          {showLoading && <LoadingState rows={6} />}

          <AnimatePresence mode="wait">
            {showResults && (
              <motion.div
                key={`results-${tab}-${debounced}`}
                initial={reduced ? false : { opacity: 0 }}
                animate={reduced ? undefined : { opacity: 1 }}
                exit={reduced ? undefined : { opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                {groupedSections.map((section) => {
                  const meta =
                    section.rows.length > 0
                      ? `Top ${Math.min(section.rows.length, 30)}`
                      : undefined;
                  return (
                    <section
                      key={section.tab}
                      className="ht-search-route__section"
                      aria-label={`${section.label} results`}
                    >
                      <SectionHeader
                        badge={section.badge}
                        badgeColor={section.color}
                        badgeTooltip={section.tooltip}
                        count={section.rows.length}
                        meta={meta}
                      />
                      <ul className="ht-search-route__list">
                        {section.rows.slice(0, 30).map((row, i) => {
                          if ('iaIdentifier' in row.track) {
                            // Catalog/Library row path
                            const ct = row.track;
                            const groupTracks = section.rows
                              .filter(
                                (r): r is LibraryRow | CatalogRow => 'iaIdentifier' in r.track,
                              )
                              .map((r) => r.track);
                            const liked = likedIds.has(ct.id);
                            const active = currentTrack?.id === ct.id;
                            const sourceBadge = row.tab === 'library' ? 'LIBRARY' : 'LOCAL';
                            const sourceColor =
                              row.tab === 'library' ? 'var(--ht-text)' : 'var(--ht-acid-lime)';
                            const sourceTooltip =
                              row.tab === 'library'
                                ? SOURCE_META.library.tooltip
                                : SOURCE_META.local.tooltip;
                            return (
                              <ResultRow
                                key={ct.id}
                                index={i}
                                title={ct.title}
                                artist={ct.artist}
                                album={ct.album}
                                year={ct.year}
                                artworkUrl={ct.artworkUrl}
                                duration={formatDuration(ct.durationMs)}
                                badge={sourceBadge}
                                badgeColor={sourceColor}
                                badgeTooltip={sourceTooltip}
                                isActive={active}
                                isPlaying={active && isPlaying}
                                isLiked={liked}
                                onPlay={() => handlePlayCatalog(ct, groupTracks)}
                                onQueue={() => handleQueueCatalog(ct)}
                                onLike={() => handleLike(ct)}
                                onMore={() => handleMore(ct)}
                              />
                            );
                          }
                          // Unified row path
                          const ut = row.track;
                          const groupTracks = section.rows
                            .filter((r): r is UnifiedRow => !('iaIdentifier' in r.track))
                            .map((r) => r.track);
                          const liked = likedIds.has(ut.id);
                          const active = currentTrack?.id === ut.id;
                          return (
                            <ResultRow
                              key={ut.id}
                              index={i}
                              title={ut.title}
                              artist={ut.artist}
                              album={ut.album}
                              year={ut.year}
                              artworkUrl={ut.artworkUrl}
                              duration={formatDuration(ut.durationMs)}
                              badge={badgeForUnifiedSource(ut.source)}
                              badgeColor={colorForUnifiedSource(ut.source)}
                              badgeTooltip={SOURCE_META[tabForUnifiedSource(ut.source)].tooltip}
                              isActive={active}
                              isPlaying={active && isPlaying}
                              isLiked={liked}
                              onPlay={() => handlePlayUnified(ut, groupTracks)}
                              onQueue={() => handleQueueUnified(ut)}
                              onLike={() => handleLike(ut)}
                              onMore={() => handleMore(ut)}
                            />
                          );
                        })}
                      </ul>
                    </section>
                  );
                })}

                {showLyricsHint && tab === 'lyrics' && (
                  <p className="ht-search-route__lyrics-hint" role="note">
                    Reverse lyric search lands with LRCLIB integration — your snippet keeps working
                    in YouTube and Archive in the meantime.
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {showError && (
            <ErrorState
              source="Search"
              message={nl.error ?? 'Could not reach the search service.'}
              onRetry={handleRetry}
            />
          )}

          {showEmpty && (
            <EmptyResults
              query={debounced}
              suggestions={suggestions}
              onSuggest={handleSuggest}
              onTrySource={handleTrySource}
            />
          )}
        </div>
      </main>

      <style>{`
        .ht-search-route {
          flex: 1;
          min-height: 0;
          display: flex;
          flex-direction: column;
          background: var(--ht-surface);
          color: var(--ht-text);
        }
        .ht-search-route__hero {
          position: sticky;
          top: 0;
          z-index: 5;
          background: var(--ht-surface);
          border-bottom: 1px solid var(--ht-rule);
        }
        .ht-search-route__hero-inner {
          max-width: 1240px;
          margin: 0 auto;
          padding: 22px 24px 0;
        }
        .ht-search-route__status {
          margin: 4px 0 14px;
          font-family: var(--ht-font-mono);
          font-size: 10px;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--ht-text-muted);
        }
        .ht-search-route__body {
          flex: 1;
          min-height: 0;
          overflow-y: auto;
        }
        .ht-search-route__body-inner {
          max-width: 1240px;
          margin: 0 auto;
          padding: 24px 24px 96px;
        }
        .ht-search-route__section {
          margin-bottom: 16px;
        }
        .ht-search-route__list {
          list-style: none;
          padding: 0;
          margin: 0;
        }
        .ht-search-route__lyrics-hint {
          margin: 18px 0 0;
          padding: 16px 18px;
          border: 1px solid var(--ht-rule);
          border-left: 3px solid var(--ht-ochre);
          font-family: var(--ht-font-body);
          font-size: 14px;
          color: var(--ht-text-muted);
          line-height: 1.5;
        }
        @media (max-width: 640px) {
          .ht-search-route__hero-inner,
          .ht-search-route__body-inner {
            padding-left: 16px;
            padding-right: 16px;
          }
        }
      `}</style>
    </div>
  );
}
