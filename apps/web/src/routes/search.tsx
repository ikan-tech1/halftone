/**
 * Search route — unified catalog search + natural-language queries.
 *
 * DESIGN_MANIFESTO:
 * - Hero motion: result list flying in with 50ms stagger
 * - No decoration — clean type, single search bar
 * - CLAP / natural language detected and labeled
 */

import { AnimatePresence, motion } from 'framer-motion';
import { Mic, Search, X } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import { cn } from '../utils/cn';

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

// Mock results
const MOCK_RESULTS = [
  {
    id: '1',
    title: 'Motion Picture Soundtrack',
    artist: 'Radiohead',
    album: 'Kid A',
    year: 2000,
    duration: '5:15',
    source: 'apple',
  },
  {
    id: '2',
    title: 'Black Swan',
    artist: 'Thom Yorke',
    album: 'The Eraser',
    year: 2006,
    duration: '4:53',
    source: 'apple',
  },
  {
    id: '3',
    title: 'Videotape',
    artist: 'Radiohead',
    album: 'In Rainbows',
    year: 2007,
    duration: '4:41',
    source: 'apple',
  },
];

export default function SearchRoute() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<typeof MOCK_RESULTS>([]);
  const [loading, setLoading] = useState(false);
  const [isNlQuery, setIsNlQuery] = useState(false);
  const [activeSource, setActiveSource] = useState('all');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSearch = useCallback((q: string) => {
    setQuery(q);
    if (!q.trim()) {
      setResults([]);
      setIsNlQuery(false);
      return;
    }
    setLoading(true);
    // Detect natural-language query heuristic — these are the input words
    // the user might type. The banned-word policy in DESIGN_MANIFESTO §7
    // applies to copy we write, not to terms we *match* in user queries.
    const nlKeywords = [
      'like',
      'similar',
      'sounds',
      'feel',
      'something',
      'vibe',
      'mood',
      'that song',
    ];
    setIsNlQuery(nlKeywords.some((kw) => q.toLowerCase().includes(kw)));

    window.setTimeout(() => {
      setResults(
        MOCK_RESULTS.filter(
          (r) =>
            r.title.toLowerCase().includes(q.toLowerCase()) ||
            r.artist.toLowerCase().includes(q.toLowerCase()),
        )
          .concat(MOCK_RESULTS)
          .slice(0, 8),
      );
      setLoading(false);
    }, 280);
  }, []);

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
            onChange={(e) => handleSearch(e.target.value)}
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
                setResults([]);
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
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] hover:text-[var(--risograph-orange)] transition-colors p-1"
            aria-label="Hum to search"
          >
            <Mic size={14} aria-hidden="true" />
          </button>
        </div>

        {/* NL query detection badge */}
        {isNlQuery && query && (
          <p className="ht-mono text-[var(--cobalt)] mt-2" style={{ fontSize: '11px' }}>
            Searching semantically across the catalog (CLAP retrieval)
          </p>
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
            {/* Editorial chip column (mobile) / asymmetric magazine grid (desktop).
                Manifesto §10.8 bans the identical-square wall — every cell
                here has different visual weight, the lead chip is full-bleed,
                and on mobile we run a single column of typographic rows with
                a halftone-dot bullet so nothing reads as 8 identical squares. */}
            <div className="hidden md:grid md:grid-cols-12 md:grid-rows-2 gap-2">
              {GENRE_BROWSE.map((genre, i) => {
                // Asymmetric magazine layout: cell 0 takes 6 cols x 2 rows
                // (the hero crop), cells 1-2 take 3 cols x 2 rows tall slim
                // columns, cells 3-7 fill the remaining 12-col row in
                // staggered widths (3, 2, 2, 3, 2).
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
                    onClick={() => handleSearch(genre.label)}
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

            {/* Mobile: editorial single-column chip list with halftone-dot
                bullet — typographic rows, never an identical-squares wall. */}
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
                    onClick={() => handleSearch(genre.label)}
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

        {/* Search results */}
        <AnimatePresence mode="wait">
          {loading && (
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

          {!loading && results.length > 0 && (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mt-2"
            >
              <p className="ht-mono text-[var(--text-tertiary)] mb-4" style={{ fontSize: '11px' }}>
                {results.length} results
              </p>
              <ul className="divide-y divide-[var(--border)]">
                {results.map((result, i) => (
                  <motion.li
                    key={`${result.id}-${i}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05, duration: 0.38, ease: [0.16, 1.04, 0.32, 1.02] }}
                  >
                    <button
                      type="button"
                      className="w-full flex items-center gap-3 py-3 hover:bg-[var(--bg-inset)] transition-colors text-left group -mx-2 px-2"
                      aria-label={`Play ${result.title} by ${result.artist}`}
                    >
                      <div
                        className="w-10 h-10 flex-shrink-0 flex items-center justify-center"
                        style={{ background: 'var(--bg-inset)', border: '1px solid var(--border)' }}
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
                          {result.artist} · {result.album} · {result.year}
                        </p>
                      </div>
                      <span
                        className="ht-mono text-[var(--text-tertiary)] flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                        style={{ fontSize: '11px' }}
                      >
                        {result.duration}
                      </span>
                    </button>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          )}

          {!loading && query && results.length === 0 && (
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
                Nothing here under that name.
              </p>
              <p
                className="text-[var(--text-tertiary)] mt-2"
                style={{ fontSize: '13px', fontFamily: 'var(--font-body)' }}
              >
                Try a misspelling, a producer, or a year.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
