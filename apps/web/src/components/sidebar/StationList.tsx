import type { Station } from '@halftone/state';
import { useDebouncedValue } from '@halftone/util';
import { useCallback, useMemo, useRef, useState } from 'react';
import { GENRES } from '../../data/genres';
import { STATIONS } from '../../data/stations';
import { useLibraryStore } from '../../stores/libraryStore';
import { useUIStore } from '../../stores/uiStore';
import { cn } from '../../utils/cn';
import { filterStations } from '../../utils/filterStations';
import { StationRow } from './StationRow';
import { StationRowSkeleton } from './StationRowSkeleton';

interface StationGroup {
  key: string;
  label: string;
  stations: Station[];
}

export function StationList() {
  const query = useUIStore((s) => s.searchQuery);
  const source = useUIStore((s) => s.activeSourceFilter);
  const mood = useUIStore((s) => s.activeMoodFilter);
  const viewMode = useUIStore((s) => s.viewMode);
  const activeSection = useUIStore((s) => s.activeSection);
  const discoverFilter = useUIStore((s) => s.discoverFilter);
  const favorites = useLibraryStore((s) => s.favorites);
  // Debounce the search query so we don't re-rank stations on every keystroke.
  const debouncedQuery = useDebouncedValue(query, 200);

  // Pull-to-refresh state. Skeleton renders while a refresh is in flight.
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [pullDistance, setPullDistance] = useState<number>(0);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const pullStartY = useRef<number | null>(null);

  const triggerRefresh = useCallback((): void => {
    setIsRefreshing(true);
    window.setTimeout(() => setIsRefreshing(false), 600);
  }, []);

  const onTouchStart = useCallback((e: React.TouchEvent<HTMLDivElement>): void => {
    const el = scrollRef.current;
    if (!el || el.scrollTop > 0) return;
    pullStartY.current = e.touches[0]?.clientY ?? null;
  }, []);

  const onTouchMove = useCallback((e: React.TouchEvent<HTMLDivElement>): void => {
    if (pullStartY.current === null) return;
    const y = e.touches[0]?.clientY ?? pullStartY.current;
    const dy = y - pullStartY.current;
    if (dy <= 0) {
      setPullDistance(0);
      return;
    }
    // Resistance curve so the pull doesn't feel weightless.
    setPullDistance(Math.min(80, dy * 0.5));
  }, []);

  const onTouchEnd = useCallback((): void => {
    if (pullDistance > 56) triggerRefresh();
    pullStartY.current = null;
    setPullDistance(0);
  }, [pullDistance, triggerRefresh]);

  const groups = useMemo<StationGroup[]>(() => {
    const favSet = new Set(favorites);

    let baseList = STATIONS;

    if (source === 'fav' || activeSection === 'library') {
      baseList = STATIONS.filter((s) => favSet.has(s.id));
    }

    if (activeSection === 'discover') {
      if (discoverFilter.type === 'genre') {
        const g = GENRES.find((x) => x.id === discoverFilter.id);
        if (g) baseList = baseList.filter(g.match);
      } else if (discoverFilter.type === 'mood') {
        baseList = baseList.filter((s) => s.moods.includes(discoverFilter.id));
      }
    }

    const filtered = filterStations(baseList, {
      query: debouncedQuery,
      source: source === 'fav' ? 'all' : source,
      mood,
    });

    if (debouncedQuery || mood || source !== 'all' || activeSection !== 'stations') {
      return [
        {
          key: 'results',
          label: activeSection === 'library' ? 'Favorites' : 'Results',
          stations: filtered,
        },
      ];
    }

    const favStations = filtered.filter((s) => favSet.has(s.id));
    const restStations = filtered.filter((s) => !favSet.has(s.id));

    const groupsOut: StationGroup[] = [];
    if (favStations.length > 0) {
      groupsOut.push({ key: 'favorites', label: 'Favorites', stations: favStations });
    }
    groupsOut.push({ key: 'all', label: 'All stations', stations: restStations });
    return groupsOut;
  }, [debouncedQuery, source, mood, favorites, activeSection, discoverFilter]);

  const totalCount = groups.reduce((sum, g) => sum + g.stations.length, 0);

  if (totalCount === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-10 text-center">
        <div className="text-3xl mb-3" aria-hidden="true">
          🔭
        </div>
        <p className="text-[var(--text-primary)] text-sm font-medium mb-1">
          {activeSection === 'library' ? 'No favorites yet' : 'No stations found'}
        </p>
        <p className="text-[var(--text-secondary)] text-xs">
          {activeSection === 'library'
            ? 'Heart a station to keep it close.'
            : 'Try a different search or clear filters.'}
        </p>
      </div>
    );
  }

  if (isRefreshing) {
    return (
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto overflow-x-hidden py-2 scroll-fade-mask"
        role="listbox"
        aria-label="Radio stations"
        aria-busy="true"
      >
        <StationRowSkeleton />
      </div>
    );
  }

  return (
    <div
      ref={scrollRef}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      className="flex-1 overflow-y-auto overflow-x-hidden py-2 scroll-fade-mask relative"
      role="listbox"
      aria-label="Radio stations"
      style={{
        transform: pullDistance > 0 ? `translateY(${pullDistance}px)` : undefined,
        transition: pullDistance > 0 ? 'none' : 'transform 0.2s var(--ease)',
      }}
    >
      {pullDistance > 0 && (
        <div
          className="absolute top-0 left-0 right-0 flex items-center justify-center text-[10px] font-mono uppercase tracking-[0.2em] text-[var(--text-tertiary)] pointer-events-none"
          style={{ height: pullDistance, opacity: Math.min(1, pullDistance / 56) }}
          aria-hidden="true"
        >
          {pullDistance > 56 ? 'Release to refresh' : 'Pull to refresh'}
        </div>
      )}
      {groups.map((group) => (
        <section key={group.key} className="mb-3">
          <h2 className="px-5 pt-2 pb-1 text-[11px] uppercase tracking-[0.18em] text-[var(--text-secondary)] font-display font-semibold flex items-center gap-2">
            <span>{group.label}</span>
            <span className="font-mono normal-case tracking-normal">{group.stations.length}</span>
          </h2>
          <div
            className={cn(viewMode === 'grid' ? 'grid grid-cols-2 gap-1 px-1' : 'flex flex-col')}
          >
            {group.stations.map((station) => (
              <StationRow key={station.id} station={station} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
