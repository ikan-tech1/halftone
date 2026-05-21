import { AnimatePresence, motion } from 'framer-motion';
import { Compass, Flame, Play, Search, Shuffle, Sparkles, Star, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { GENRES } from '../../data/genres';
import { MOODS } from '../../data/moods';
import { STATIONS } from '../../data/stations';
import { useLibraryStore } from '../../stores/libraryStore';
import { usePlayerStore } from '../../stores/playerStore';
import { useRatingsStore } from '../../stores/ratingsStore';
import { useUIStore } from '../../stores/uiStore';
import { generateStationArtURL } from '../../utils/generateStationArt';
import { getDiscoveryStations, getRecommendedForYou } from '../../utils/recommendations';
import { StationCard, StationCardSkeleton } from '../shared/StationCard';
import { DiscoverSearchOverlay } from './DiscoverSearchOverlay';
import { GenreGrid } from './GenreGrid';
import { MoodGrid } from './MoodGrid';
import { MoodWheel } from './MoodWheel';
import { StationOfTheDay } from './StationOfTheDay';

export function DiscoverView() {
  const filter = useUIStore((s) => s.discoverFilter);
  const setFilter = useUIStore((s) => s.setDiscoverFilter);
  const searchQuery = useUIStore((s) => s.searchQuery);
  const setSearchQuery = useUIStore((s) => s.setSearchQuery);
  const setStation = usePlayerStore((s) => s.setStation);
  const clearQueue = usePlayerStore((s) => s.clearQueue);
  const addToQueue = usePlayerStore((s) => s.addToQueue);
  const pushToast = useUIStore((s) => s.pushToast);
  // Subscribe to stationsPlayed so recs recompute as the user listens.
  const stationsPlayed = useLibraryStore((s) => s.stats.stationsPlayed);
  const ratings = useRatingsStore((s) => s.ratings);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);

  const topRated = useMemo(() => {
    const entries = Object.entries(ratings)
      .filter(([, value]) => value >= 4)
      .sort(([, a], [, b]) => b - a);
    return entries
      .map(([id]) => STATIONS.find((s) => s.id === id))
      .filter((s): s is (typeof STATIONS)[number] => Boolean(s))
      .slice(0, 8);
  }, [ratings]);

  const recommended = useMemo(
    () => getRecommendedForYou(6),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [stationsPlayed],
  );
  const discovery = useMemo(
    () => getDiscoveryStations(6),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [stationsPlayed],
  );

  const filtered = useMemo(() => {
    let pool = STATIONS;
    if (filter.type === 'genre') {
      const g = GENRES.find((x) => x.id === filter.id);
      if (g) pool = pool.filter(g.match);
    }
    if (filter.type === 'mood') {
      pool = pool.filter((s) => s.moods.includes(filter.id));
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      pool = pool.filter((s) =>
        [s.name, s.genre, s.description, ...s.tags, ...s.moods].join(' ').toLowerCase().includes(q),
      );
    }
    return pool;
  }, [filter, searchQuery]);

  const filterLabel = useMemo(() => {
    if (filter.type === 'genre') return GENRES.find((g) => g.id === filter.id)?.label;
    if (filter.type === 'mood') return MOODS.find((m) => m.id === filter.id)?.label;
    return null;
  }, [filter]);

  const handleQuickMix = (): void => {
    const pool = filtered.length > 0 ? filtered : STATIONS;
    if (pool.length === 0) return;
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    const [first, ...rest] = shuffled;
    clearQueue();
    setStation(first);
    rest.slice(0, 12).forEach((s) => addToQueue(s));
    pushToast({
      message: `Quick mix${filterLabel ? ` · ${filterLabel}` : ''}`,
      description: `${first.name} now · ${Math.min(rest.length, 12)} queued`,
      tone: 'success',
    });
  };

  // Pick a deterministic-but-varied set of "trending" stations.
  const trending = useMemo(() => {
    const ids = [
      'defcon',
      'rpmain',
      'suburbsofgoa',
      'thetrip',
      'spacestation',
      'fluid',
      'lainonsynthwave',
      'groovesalad',
    ];
    return ids
      .map((id) => STATIONS.find((s) => s.id === id))
      .filter((s): s is (typeof STATIONS)[number] => Boolean(s));
  }, []);

  return (
    <div className="relative z-10 flex-1 overflow-y-auto">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 sm:py-10">
        <motion.header
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1.04, 0.32, 1.02] }}
          className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4"
        >
          <div>
            <p className="text-[10px] uppercase tracking-[0.25em] font-mono text-[var(--text-tertiary)] mb-2">
              Discover
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] leading-tight">
              What's the <span className="italic text-[var(--ht-accent)]">room</span> tonight?
            </h1>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Open full-screen search"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium text-[var(--text-secondary)] bg-[var(--bg-surface)] border border-[var(--border-strong)] hover:text-[var(--text-primary)] hover:border-[var(--border-hover)] transition-colors"
            >
              <Search size={13} />
              Search
              <kbd className="hidden sm:inline font-mono text-[10px] px-1.5 py-0.5 rounded border border-[var(--border-strong)] opacity-70">
                /
              </kbd>
            </button>
            <motion.button
              type="button"
              onClick={handleQuickMix}
              aria-label={`Quick mix — play a random ${filterLabel ?? 'station'}`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.96 }}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full text-base font-bold text-white shadow-lg"
              style={{
                background: 'var(--ht-accent)',
                boxShadow:
                  '0 16px 48px -12px var(--ht-accent), 0 0 0 1px rgba(255,255,255,0.12), 0 0 32px var(--ht-accent)',
                minHeight: '52px',
              }}
            >
              <Shuffle size={18} />
              Quick mix{filterLabel ? ` · ${filterLabel}` : ''}
            </motion.button>
          </div>
        </motion.header>

        <StationOfTheDay />

        {!searchQuery.trim() && filter.type === 'none' && <MoodWheel />}

        {!searchQuery.trim() && filter.type === 'none' && recommended.length > 0 && (
          <section className="mt-8 mb-8" aria-label="Recommended for you">
            <div className="flex items-center justify-between mb-3">
              <h3 className="flex items-center gap-1.5 font-display text-lg font-semibold text-[var(--text-primary)]">
                <Sparkles size={13} className="text-[var(--ht-accent)]" />
                Recommended for you
              </h3>
              <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-tertiary)]">
                Tuned to your taste
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 card-mount-stagger">
              {recommended.map((s) => (
                <StationCard key={s.id} station={s} size="sm" />
              ))}
            </div>
          </section>
        )}

        {!searchQuery.trim() && filter.type === 'none' && topRated.length > 0 && (
          <section className="mb-8" aria-label="Top rated stations">
            <div className="flex items-center justify-between mb-3">
              <h3 className="flex items-center gap-1.5 font-display text-lg font-semibold text-[var(--text-primary)]">
                <Star size={13} className="text-[var(--ht-ochre)]" fill="currentColor" />
                Your top rated
              </h3>
              <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-tertiary)]">
                4★ and up
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 card-mount-stagger">
              {topRated.map((s) => (
                <StationCard key={s.id} station={s} size="sm" />
              ))}
            </div>
          </section>
        )}

        {!searchQuery.trim() && filter.type === 'none' && discovery.length > 0 && (
          <section className="mb-8" aria-label="New to you">
            <div className="flex items-center justify-between mb-3">
              <h3 className="flex items-center gap-1.5 font-display text-lg font-semibold text-[var(--text-primary)]">
                <Compass size={13} className="text-[var(--ht-cobalt)]" />
                New to you
              </h3>
              <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-tertiary)]">
                Worth a spin
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 card-mount-stagger">
              {discovery.map((s) => (
                <StationCard key={s.id} station={s} size="sm" />
              ))}
            </div>
          </section>
        )}

        {!searchQuery.trim() && filter.type === 'none' && trending.length > 0 && (
          <section className="mb-8" aria-label="Trending stations">
            <div className="flex items-center justify-between mb-3">
              <h3 className="flex items-center gap-1.5 font-display text-lg font-semibold text-[var(--text-primary)]">
                <Flame size={13} className="text-[var(--ht-ochre)]" />
                Trending
              </h3>
              <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-tertiary)]">
                Hot right now
              </span>
            </div>
            <div
              className="flex gap-3 overflow-x-auto pb-2 scroll-fade-mask"
              style={{ scrollSnapType: 'x mandatory' }}
            >
              {trending.map((s, i) => {
                const art = generateStationArtURL(s);
                return (
                  <motion.button
                    key={s.id}
                    initial={{ opacity: 0, y: 12, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ delay: i * 0.04, duration: 0.35, ease: [0.16, 1.04, 0.32, 1.02] }}
                    whileHover={{ scale: 1.05, y: -3 }}
                    whileTap={{ scale: 0.95 }}
                    type="button"
                    onClick={() => setStation(s)}
                    aria-label={`Play ${s.name}`}
                    className="relative shrink-0 w-[160px] h-[200px] rounded-[20px] overflow-hidden group cursor-pointer"
                    style={{
                      scrollSnapAlign: 'start',
                      boxShadow: `0 14px 36px -14px ${s.color}cc, 0 0 0 1px ${s.color}44`,
                    }}
                  >
                    <span
                      className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                      style={{ backgroundImage: `url("${art}")` }}
                      aria-hidden="true"
                    />
                    <span
                      className="absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(to bottom, rgba(0,0,0,0) 30%, rgba(0,0,0,0.78) 100%)',
                      }}
                      aria-hidden="true"
                    />
                    {/* trending badge */}
                    <span
                      className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold font-mono uppercase tracking-wider text-white"
                      style={{
                        background: 'linear-gradient(135deg, var(--ht-ochre), var(--ht-hot-coral))',
                        boxShadow: '0 4px 14px -2px rgba(251, 146, 60, 0.55)',
                      }}
                      aria-hidden="true"
                    >
                      TRENDING
                    </span>
                    <span className="absolute bottom-3 left-3 right-3 text-left" aria-hidden="true">
                      <span className="block font-display text-sm font-bold text-white drop-shadow truncate">
                        {s.name}
                      </span>
                      <span className="block text-[10px] text-white/75 truncate">
                        {s.genre.split(/[·•]/)[0].trim()}
                      </span>
                    </span>
                    <span
                      className="absolute top-3 right-3 flex items-center justify-center w-10 h-10 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-200 scale-75 group-hover:scale-100"
                      style={{
                        background: s.color,
                        boxShadow: `0 8px 22px -6px ${s.color}, 0 0 0 4px ${s.color}33`,
                      }}
                      aria-hidden="true"
                    >
                      <Play size={15} fill="currentColor" className="text-white ml-0.5" />
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </section>
        )}

        <div className="mb-8">
          <MoodGrid />
          <GenreGrid />
        </div>

        <AnimatePresence mode="wait">
          {filterLabel ? (
            <motion.section
              key={`${filter.type}-${filter.type === 'none' ? '' : filter.id}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="mt-8"
              aria-label={`${filterLabel} stations`}
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                  {filterLabel} stations
                  <span className="font-mono text-xs text-[var(--text-tertiary)] ml-2">
                    {filtered.length}
                  </span>
                </h3>
                <button
                  type="button"
                  onClick={() => setFilter({ type: 'none' })}
                  className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                  aria-label="Clear filter"
                >
                  <X size={12} />
                  Clear
                </button>
              </div>
              {filtered.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 card-mount-stagger">
                  {filtered.map((s) => (
                    <StationCard key={s.id} station={s} size="sm" />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <StationCardSkeleton key={i} size="sm" />
                  ))}
                </div>
              )}
            </motion.section>
          ) : searchQuery.trim() ? (
            <motion.section
              key="search-results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-8"
              aria-label="Search results"
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                  Results
                  <span className="font-mono text-xs text-[var(--text-tertiary)] ml-2">
                    {filtered.length}
                  </span>
                </h3>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                  aria-label="Clear search"
                >
                  <X size={12} />
                  Clear
                </button>
              </div>
              {filtered.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {filtered.map((s) => (
                    <StationCard key={s.id} station={s} size="sm" />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center text-center py-12 px-6 rounded-[var(--radius-lg)] border border-dashed border-[var(--border-strong)]">
                  <div
                    className="w-20 h-20 rounded-full flex items-center justify-center text-3xl mb-4 relative"
                    style={{
                      background: 'radial-gradient(circle, var(--ht-accent), transparent 70%)',
                    }}
                    aria-hidden="true"
                  >
                    <span
                      className="relative inline-block"
                      style={{
                        width: 14,
                        height: 14,
                        borderRadius: '50%',
                        background: 'var(--ht-accent)',
                      }}
                      aria-hidden="true"
                    />
                    <span
                      className="relative font-mono uppercase text-[var(--paper)]"
                      style={{ fontSize: '9px', letterSpacing: '0.12em' }}
                    >
                      ON
                    </span>
                    <span
                      className="absolute inset-0 rounded-full"
                      style={{
                        border: '1px dashed var(--ht-accent)',
                        animation: 'spin-slow 18s linear infinite',
                      }}
                    />
                  </div>
                  <p className="font-display text-base text-[var(--text-primary)] mb-1">
                    Nothing matched &ldquo;{searchQuery}&rdquo;
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] max-w-sm">
                    Try a different search — a room like &ldquo;late night driving&rdquo;, or a mood
                    like &ldquo;trippy&rdquo;.
                  </p>
                </div>
              )}
            </motion.section>
          ) : null}
        </AnimatePresence>
      </div>

      <DiscoverSearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
