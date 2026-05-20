import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'halftone:recent-searches';
const MAX_RECENT = 10;

function readRecent(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((v): v is string => typeof v === 'string').slice(0, MAX_RECENT);
  } catch (err) {
    console.warn('[useRecentSearches] Failed to read recent searches', err);
    return [];
  }
}

function writeRecent(values: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(values.slice(0, MAX_RECENT)));
  } catch (err) {
    console.warn('[useRecentSearches] Failed to persist recent searches', err);
  }
}

interface RecentSearchesHandle {
  recent: string[];
  push: (term: string) => void;
  remove: (term: string) => void;
  clear: () => void;
}

export function useRecentSearches(): RecentSearchesHandle {
  const [recent, setRecent] = useState<string[]>(() => readRecent());

  useEffect(() => {
    const onStorage = (e: StorageEvent): void => {
      if (e.key === STORAGE_KEY) setRecent(readRecent());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const push = useCallback((term: string): void => {
    const trimmed = term.trim();
    if (!trimmed) return;
    setRecent((prev) => {
      const next = [
        trimmed,
        ...prev.filter((p) => p.toLowerCase() !== trimmed.toLowerCase()),
      ].slice(0, MAX_RECENT);
      writeRecent(next);
      return next;
    });
  }, []);

  const remove = useCallback((term: string): void => {
    setRecent((prev) => {
      const next = prev.filter((p) => p !== term);
      writeRecent(next);
      return next;
    });
  }, []);

  const clear = useCallback((): void => {
    writeRecent([]);
    setRecent([]);
  }, []);

  return { recent, push, remove, clear };
}
