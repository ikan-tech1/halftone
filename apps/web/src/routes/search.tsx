/**
 * Search route — unified catalog search + natural-language queries.
 *
 * DESIGN_MANIFESTO:
 * - Hero motion: result list flying in with 50ms stagger
 * - No decoration — clean type, single search bar
 * - CLAP / natural language detected and labeled
 *
 * AI-2 wedge: when the heuristic detects a natural-language query (or the
 * server intent classifier returns 'vibe' / 'discovery'), the result list
 * splits into two tabs:
 *   - "Literal" — keyword hits from Meilisearch
 *   - "Semantic" — CLAP-retrieved tracks that match the vibe
 */

import { AnimatePresence, motion } from 'framer-motion';
import { Mic, Pause, Play, Search, Sparkles, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { WhyChip } from '../components/explainer/WhyAmIHearingThis';
import { useCatalog } from '../hooks/useCatalog';
import { type CatalogTrack, usePlayerStore } from '../stores/playerStore';
import { useUIStore } from '../stores/uiStore';
import { cn } from '../utils/cn';
import { type NLSearchResult, useNLSearch } from '../utils/use-nl-search';

const GENRE_BROWSE = [
  { id: 'shoegaze', label: 'Shoegaze', color: '#3B0F4A' },
  { id: 'jazz', label: 'Jazz', color: '#E2A93B' },
  { id: 'ambient', label: 'Ambient', color: '#1E3FFF' },
  { id: 'folk', label: 'Folk', color: '#5B1A1A' },
  { id: 'electronic', label: 'Electronic', color: '#FF4D2E' },
  { id: 'soul', label: 'Soul', color: '#FF5B5B' },
  { id: 'post-rock', label: 'Post-rock', color: '#0B0A07' },
  { id: 'r-and-b', label: 'R&B', color: '#E2A93B' },
];

// Mock fallback results — used when the API is unreachable. Keeps the screen
// useful in dev / offline / before the catalog is ingested.
const MOCK_FALLBACK_RESULTS: NLSearchResult[] = [
  {
    id: 'mock-1',
    title: 'Motion Picture Soundtrack',
    artist: 'Radiohead',
    album: 'Kid A',
    providerId: 'mock',
    score: 0.9,
  },
  {
    id: 'mock-2',
    title: 'Black Swan',
    artist: 'Thom Yorke',
    album: 'The Eraser',
    providerId: 'mock',
    score: 0.85,
  },
  {
    id: 'mock-3',
    title: 'Videotape',
    artist: 'Radiohead',
    album: 'In Rainbows',
    providerId: 'mock',
    score: 0.83,
  },
];

const MOCK_SEMANTIC_RESULTS: NLSearchResult[] = [
  {
    id: 'mock-sem-1',
    title: 'Holocene',
    artist: 'Bon Iver',
    album: 'Bon Iver',
    providerId: 'mock',
    score: 0.78,
    isVibeMatch: true,
  },
  {
    id: 'mock-sem-2',
    title: "Lover, You Should've Come Over",
    artist: 'Jeff Buckley',
    album: 'Grace',
    providerId: 'mock',
    score: 0.74,
    isVibeMatch: true,
  },
  {
    id: 'mock-sem-3',
    title: 'Black',
    artist: 'Pearl Jam',
    album: 'Ten',
    providerId: 'mock',
    score: 0.71,
    isVibeMatch: true,
  },
];

type ResultTab = 'literal' | 'semantic';

export default function SearchRoute() {
  const navigate = useNavigate();
  const pushToast = useUIStore((s) => s.pushToast);
  const playTrack = usePlayerStore((s) => s.playTrack);
  const currentTrack = usePlayerStore((s) => s.currentTrack);
  const isPlaying = usePlayerStore((s) => s.isPlaying);

  const [query, setQuery] = useState('');
  const [activeSource, setActiveSource] = useState('all');
  const [tab, setTab] = useState<ResultTab>('literal');
  const inputRef = useRef<HTMLInputElement>(null);

  // '/' shortcut — focus search from anywhere in the app.
  useEffect(() => {
    const handler = () => {
      inputRef.current?.focus();
    };
    window.addEventListener('halftone:focus-search', handler);
    return () => window.removeEventListener('halftone:focus-search', handler);
  }, []);

  // Catalog-based search — always available, no backend required.
  const catalog = useCatalog(query);

  function handlePlayCatalogTrack(track: CatalogTrack, allTracks: CatalogTrack[]) {
    const queue = allTracks.filter((t) => t.id !== track.id).slice(0, 50);
    playTrack(track, { queue });
    navigate('/now-playing');
  }

  // The NL search hook handles debounce, intent classification, splitting
  // into literal vs semantic, and session caching.
  const nl = useNLSearch(query);

  // Fallback for offline / pre-catalog dev: if the API errored AND we have a
  // non-empty query, blend in the mocks so the screen never goes blank.
  const literalResults = useMemo<NLSearchResult[]>(() => {
    if (nl.literalResults.length > 0) return nl.literalResults;
    if (!query.trim() || nl.loading) return [];
    if (!nl.error) return [];
    return MOCK_FALLBACK_RESULTS.filter(
      (r) =>
        r.title.toLowerCase().includes(query.toLowerCase()) ||
        r.artist.toLowerCase().includes(query.toLowerCase()),
    ).concat(MOCK_FALLBACK_RESULTS);
  }, [nl.literalResults, nl.error, nl.loading, query]);

  const semanticResults = useMemo<NLSearchResult[]>(() => {
    if (nl.semanticResults.length > 0) return nl.semanticResults;
    if (!nl.isNL || !query.trim() || nl.loading) return [];
    if (!nl.error) return [];
    return MOCK_SEMANTIC_RESULTS;
  }, [nl.semanticResults, nl.isNL, nl.error, nl.loading, query]);

  const showSemanticTab = nl.isNL || semanticResults.length > 0;
  const activeResults = tab === 'semantic' ? semanticResults : literalResults;

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-[var(--bg)]">
      {/* Search input */}
      <div className="sticky top-0 z-10 bg-[var(--bg)] border-b border-[var(--border)] px-4 md:px-6 py-4">
        <div className="relative max-w-2xl">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search music, or try 'something like Nala Sinephro but faster'"
            className={cn(
              'w-full pl-9 pr-10 py-3',
              'bg-[var(--bg-inset)] border border-[var(--border-strong)]',
              'text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)]',
              'focus:outline-none focus:border-[var(--cobalt)]',
              'transition-colors',
            )}
            style={{ fontFamily: 'var(--font-body)', fontSize: '14px' }}
            aria-label="Search music catalog"
            autoComplete="off"
            autoCorrect="off"
            spellCheck="false"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              className="absolute right-10 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors p-1"
              aria-label="Clear search"
            >
              <X size={14} aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              pushToast({
                message: 'Voice search coming soon',
                description: 'Hum-to-search will be available in the next release.',
                tone: 'info',
              });
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] hover:text-[var(--risograph-orange)] transition-colors p-1"
            aria-label="Hum to search"
          >
            <Mic size={14} aria-hidden="true" />
          </button>
        </div>

        {/* NL query detection badge */}
        {nl.isNL && query && (
          <div className="flex items-center gap-2 mt-2">
            <Sparkles size={11} className="text-[var(--cobalt)] flex-shrink-0" aria-hidden="true" />
            <p
              className="ht-mono text-[var(--cobalt)]"
              style={{ fontSize: '11px', letterSpacing: '0.04em' }}
              aria-live="polite"
            >
              {nl.loading
                ? 'Searching semantically across the catalog…'
                : `Semantic search · intent: ${nl.intent} · ${nl.latencyMs}ms`}
            </p>
          </div>
        )}

        {/* Literal / Semantic tab strip — only shows when NL detected */}
        {showSemanticTab && (
          <div className="flex gap-2 mt-3" role="tablist" aria-label="Search result tabs">
            <ResultTabButton
              label="Literal"
              count={literalResults.length}
              active={tab === 'literal'}
              onClick={() => setTab('literal')}
            />
            <ResultTabButton
              label="Semantic"
              count={semanticResults.length}
              active={tab === 'semantic'}
              onClick={() => setTab('semantic')}
              accent
            />
          </div>
        )}

        {/* Source filter pills */}
        {query && (
          <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
            {['all', 'apple', 'archive', 'library'].map((source) => (
              <button
                key={source}
                type="button"
                onClick={() => setActiveSource(source)}
                className={cn(
                  'flex-shrink-0 px-3 py-1 border text-xs font-medium transition-colors',
                  activeSource === source
                    ? 'bg-[var(--text-primary)] text-[var(--bg)] border-[var(--text-primary)]'
                    : 'bg-transparent text-[var(--text-secondary)] border-[var(--border-strong)] hover:border-[var(--text-secondary)]',
                )}
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11px',
                  letterSpacing: '0.04em',
                  textTransform: 'capitalize',
                }}
                aria-pressed={activeSource === source}
              >
                {source === 'all' ? 'All sources' : source}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="px-4 md:px-6 py-6">
        {/* Browse by genre — only when no query */}
        {!query && (
          <section aria-label="Browse by genre">
            <h2
              className="font-semibold text-[var(--text-primary)] mb-4"
              style={{ fontFamily: 'var(--font-body)', fontSize: '15px', letterSpacing: '-0.01em' }}
            >
              Browse
            </h2>
            <div className="hidden md:grid md:grid-cols-12 md:grid-rows-2 gap-2">
              {GENRE_BROWSE.map((genre, i) => {
                const layout = [
                  'md:col-span-6 md:row-span-2',
                  'md:col-span-3 md:row-span-2',
                  'md:col-span-3 md:row-span-2',
                ];
                const span = layout[i] ?? '';
                const heroSize = i === 0 ? 32 : i < 3 ? 24 : 18;
                return (
                  <motion.button
                    key={genre.id}
                    type="button"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04, duration: 0.38, ease: [0.16, 1.04, 0.32, 1.02] }}
                    className={`relative overflow-hidden text-left p-4 hover:opacity-90 transition-opacity ${span}`}
                    style={{ background: genre.color, minHeight: i === 0 ? 220 : 100 }}
                    aria-label={`Browse ${genre.label}`}
                    onClick={() => setQuery(genre.label)}
                  >
                    <div
                      className="absolute inset-0"
                      aria-hidden="true"
                      style={{
                        backgroundImage:
                          'radial-gradient(circle, rgba(244,239,230,0.12) 1px, transparent 1px)',
                        backgroundSize: i === 0 ? '22px 22px' : '14px 14px',
                      }}
                    />
                    <span
                      className="relative italic block text-[var(--paper)]"
                      style={{
                        fontFamily:
                          'var(--font-display, "PP Editorial New", "Playfair Display", Georgia, serif)',
                        fontSize: `${heroSize}px`,
                        lineHeight: 0.95,
                        letterSpacing: '-0.02em',
                      }}
                    >
                      {genre.label}
                    </span>
                  </motion.button>
                );
              })}
            </div>

            <ul className="md:hidden divide-y" style={{ borderColor: 'var(--ht-border)' }}>
              {GENRE_BROWSE.map((genre, i) => (
                <motion.li
                  key={genre.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03, duration: 0.32, ease: [0.16, 1.04, 0.32, 1.02] }}
                >
                  <button
                    type="button"
                    className="w-full flex items-baseline gap-3 py-3.5 text-left hover:opacity-80 transition-opacity"
                    aria-label={`Browse ${genre.label}`}
                    onClick={() => setQuery(genre.label)}
                  >
                    <span
                      aria-hidden="true"
                      className="inline-block flex-shrink-0"
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        background: genre.color,
                        marginTop: 6,
                      }}
                    />
                    <span
                      className="italic text-[var(--text-primary)]"
                      style={{
                        fontFamily:
                          'var(--font-display, "PP Editorial New", "Playfair Display", Georgia, serif)',
                        fontSize: '26px',
                        lineHeight: 1.05,
                        letterSpacing: '-0.02em',
                      }}
                    >
                      {genre.label}
                    </span>
                  </button>
                </motion.li>
              ))}
            </ul>
          </section>
        )}

        {/* Catalog track results — real playback from Internet Archive */}
        {query && (
          <section aria-label="Catalog results" className="mb-8">
            {catalog.loading && (
              <div className="space-y-3 mt-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="flex items-center gap-3 py-3">
                    <div
                      className="ht-skeleton w-10 h-10 flex-shrink-0"
                      style={{ height: '40px' }}
                    />
                    <div className="flex-1 space-y-2">
                      <div className="ht-skeleton h-3 w-48" style={{ height: '12px' }} />
                      <div className="ht-skeleton h-3 w-32" style={{ height: '12px' }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
            {!catalog.loading && catalog.tracks.length > 0 && (
              <>
                <p
                  className="ht-mono text-[var(--text-tertiary)] mb-4 mt-2"
                  style={{ fontSize: '11px' }}
                >
                  {Math.min(catalog.tracks.length, 40)} tracks · Internet Archive CC
                </p>
                <ul className="divide-y divide-[var(--border)]">
                  {catalog.tracks.slice(0, 40).map((track, i) => {
                    const isCurrentTrack = currentTrack?.id === track.id;
                    return (
                      <motion.li
                        key={track.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          delay: Math.min(i * 0.02, 0.4),
                          duration: 0.28,
                          ease: [0.16, 1.04, 0.32, 1.02],
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => handlePlayCatalogTrack(track, catalog.tracks)}
                          className={cn(
                            'w-full flex items-center gap-3 py-3 hover:bg-[var(--bg-inset)] transition-colors text-left -mx-2 px-2 group',
                            isCurrentTrack && 'bg-[var(--bg-inset)]',
                          )}
                          aria-label={`Play ${track.title} by ${track.artist}`}
                          data-track-id={track.id}
                        >
                          {/* Artwork thumbnail */}
                          <div
                            className="w-10 h-10 flex-shrink-0 relative overflow-hidden bg-[var(--bg-inset)]"
                            aria-hidden="true"
                          >
                            <img
                              src={track.artworkUrl}
                              alt=""
                              className="w-full h-full object-cover"
                              loading="lazy"
                              onError={(e) => {
                                (e.currentTarget as HTMLImageElement).style.opacity = '0';
                              }}
                            />
                            {/* Play indicator overlay */}
                            <div
                              className={cn(
                                'absolute inset-0 flex items-center justify-center bg-black/50 transition-opacity',
                                isCurrentTrack
                                  ? 'opacity-100'
                                  : 'opacity-0 group-hover:opacity-100',
                              )}
                            >
                              {isCurrentTrack && isPlaying ? (
                                <Pause size={12} fill="white" className="text-white" />
                              ) : (
                                <Play size={12} fill="white" className="text-white ml-0.5" />
                              )}
                            </div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p
                              className={cn(
                                'truncate font-medium',
                                isCurrentTrack
                                  ? 'text-[var(--risograph-orange)]'
                                  : 'text-[var(--text-primary)]',
                              )}
                              style={{ fontFamily: 'var(--font-body)', fontSize: '14px' }}
                            >
                              {track.title}
                            </p>
                            <p
                              className="ht-mono text-[var(--text-tertiary)] mt-0.5 truncate"
                              style={{ fontSize: '11px' }}
                            >
                              {track.artist}
                              {track.album && track.album !== track.title
                                ? ` · ${track.album}`
                                : ''}
                            </p>
                          </div>
                          <span
                            className="ht-mono text-[var(--text-tertiary)] flex-shrink-0 hidden sm:block"
                            style={{ fontSize: '10px', letterSpacing: '0.04em' }}
                          >
                            {track.genre}
                          </span>
                        </button>
                      </motion.li>
                    );
                  })}
                </ul>
              </>
            )}
            {!catalog.loading && query && catalog.tracks.length === 0 && (
              <p className="ht-mono text-[var(--text-tertiary)] mt-4" style={{ fontSize: '12px' }}>
                No catalog matches for "{query}"
              </p>
            )}
          </section>
        )}

        {/* NL / server-side search results */}
        <AnimatePresence mode="wait">
          {nl.loading && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-3 mt-2"
            >
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex items-center gap-3 py-3">
                  <div className="ht-skeleton w-10 h-10 flex-shrink-0" style={{ height: '40px' }} />
                  <div className="flex-1 space-y-2">
                    <div className="ht-skeleton h-3 w-48" style={{ height: '12px' }} />
                    <div className="ht-skeleton h-3 w-32" style={{ height: '12px' }} />
                  </div>
                </div>
              ))}
            </motion.div>
          )}

          {!nl.loading && activeResults.length > 0 && (
            <motion.div
              key={`results-${tab}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mt-2"
            >
              <p className="ht-mono text-[var(--text-tertiary)] mb-4" style={{ fontSize: '11px' }}>
                {activeResults.length} {tab === 'semantic' ? 'semantic' : 'literal'} results
              </p>
              <ul className="divide-y divide-[var(--border)]">
                {activeResults.map((result, i) => (
                  <motion.li
                    key={result.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05, duration: 0.38, ease: [0.16, 1.04, 0.32, 1.02] }}
                  >
                    <div className="w-full flex items-center gap-3 py-3 hover:bg-[var(--bg-inset)] transition-colors text-left group -mx-2 px-2">
                      <button
                        type="button"
                        onClick={() => {
                          pushToast({
                            message: `Playing ${result.title}`,
                            description: result.artist,
                            tone: 'info',
                          });
                          navigate('/now-playing');
                        }}
                        className="flex items-center gap-3 flex-1 min-w-0 text-left"
                        aria-label={`Play ${result.title} by ${result.artist}`}
                      >
                        <div
                          className="w-10 h-10 flex-shrink-0 flex items-center justify-center"
                          style={{
                            background: 'var(--bg-inset)',
                            border: '1px solid var(--border)',
                          }}
                          aria-hidden="true"
                        >
                          <span
                            style={{
                              fontFamily: 'var(--font-mono)',
                              fontSize: '10px',
                              color: 'var(--text-tertiary)',
                            }}
                          >
                            {i + 1}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p
                            className="truncate text-[var(--text-primary)] font-medium"
                            style={{ fontFamily: 'var(--font-body)', fontSize: '14px' }}
                          >
                            {result.title}
                          </p>
                          <p
                            className="ht-mono text-[var(--text-tertiary)] mt-0.5"
                            style={{ fontSize: '11px' }}
                          >
                            {result.artist}
                            {result.album ? ` · ${result.album}` : ''}
                          </p>
                        </div>
                        {result.isVibeMatch && (
                          <span
                            className="ht-mono text-[var(--cobalt)] flex-shrink-0"
                            style={{ fontSize: '10px', letterSpacing: '0.04em' }}
                          >
                            VIBE · {Math.round(result.score * 100)}%
                          </span>
                        )}
                      </button>
                      <WhyChip
                        trackId={result.id}
                        trackTitle={result.title}
                        trackArtist={result.artist}
                      />
                    </div>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          )}

          {!nl.loading && query && activeResults.length === 0 && catalog.tracks.length === 0 && (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center pt-16"
            >
              <p
                className="ht-display font-bold text-[var(--text-tertiary)]"
                style={{ fontSize: '18px' }}
              >
                {tab === 'semantic'
                  ? 'No semantic matches yet — try the literal tab.'
                  : `Nothing found for "${query}".`}
              </p>
              <p
                className="text-[var(--text-tertiary)] mt-2"
                style={{ fontSize: '13px', fontFamily: 'var(--font-body)' }}
              >
                {tab === 'semantic'
                  ? 'Describe the sound: "lo-fi piano, raining outside"'
                  : 'Try a different word, or ask the DJ.'}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

interface ResultTabButtonProps {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
  accent?: boolean;
}

function ResultTabButton({ label, count, active, onClick, accent }: ResultTabButtonProps) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-2 px-3 py-1.5 border transition-colors',
        active
          ? 'bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]'
          : 'bg-transparent text-[var(--text-secondary)] border-[var(--border-strong)] hover:border-[var(--text-secondary)]',
      )}
      style={{
        fontFamily: 'var(--font-mono)',
        fontSize: '11px',
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
      }}
    >
      {accent && !active && (
        <Sparkles size={10} className="text-[var(--cobalt)]" aria-hidden="true" />
      )}
      <span>{label}</span>
      <span
        className={cn(
          'text-[10px]',
          active ? 'text-[var(--paper)]/70' : 'text-[var(--text-tertiary)]',
        )}
      >
        {count}
      </span>
    </button>
  );
}
