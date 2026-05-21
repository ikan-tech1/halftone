/**
 * useSavedConcerts — tiny localStorage wrapper for the user's saved concert
 * IDs (HALFTONE_SPEC.md §4.9). Single source of truth for the "Saved"
 * shelf on /concerts.
 *
 * Storage key: 'halftone-saved-concerts' → string[] of stable concert ids.
 * Ids look like "<artist-slug>::<iso-date>" so they survive a Bandsintown
 * outage or a fresh agent run that re-fetches a different event payload
 * for the same show.
 */
import { useCallback, useEffect, useState } from 'react';
import type { Concert } from './types';

const STORAGE_KEY = 'halftone-saved-concerts';
/** Event fired same-tab when the saved set changes, so sibling hook
 * instances stay in sync (the native `storage` event only fires cross-tab). */
const SAME_TAB_EVENT = 'halftone:saved-concerts-changed';

function readStore(): Concert[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (c): c is Concert =>
        typeof c === 'object' &&
        c !== null &&
        typeof (c as Concert).id === 'string' &&
        typeof (c as Concert).artist === 'string',
    );
  } catch {
    return [];
  }
}

function writeStore(items: Concert[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    /* quota / safari private mode → silent */
  }
}

/** Notify sibling hook instances in the same tab. Deferred to a microtask
 * so it never runs during a React render commit phase. */
function notifySameTab(): void {
  if (typeof window === 'undefined') return;
  queueMicrotask(() => {
    window.dispatchEvent(new CustomEvent(SAME_TAB_EVENT));
  });
}

interface SavedConcertsApi {
  saved: Concert[];
  isSaved: (id: string) => boolean;
  save: (concert: Concert) => void;
  unsave: (id: string) => void;
  toggle: (concert: Concert) => void;
}

export function useSavedConcerts(): SavedConcertsApi {
  const [saved, setSaved] = useState<Concert[]>(() => readStore());

  // Cross-tab sync (native storage event) + same-tab sync (custom event)
  // so multiple component instances stay in sync without lifting state.
  useEffect(() => {
    function onStorage(e: StorageEvent): void {
      if (e.key !== STORAGE_KEY) return;
      setSaved(readStore());
    }
    function onSameTab(): void {
      setSaved(readStore());
    }
    window.addEventListener('storage', onStorage);
    window.addEventListener(SAME_TAB_EVENT, onSameTab as EventListener);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener(SAME_TAB_EVENT, onSameTab as EventListener);
    };
  }, []);

  const isSaved = useCallback((id: string) => saved.some((c) => c.id === id), [saved]);

  const save = useCallback((concert: Concert) => {
    setSaved((prev) => {
      if (prev.some((c) => c.id === concert.id)) return prev;
      const next = [concert, ...prev].slice(0, 200);
      writeStore(next);
      notifySameTab();
      return next;
    });
  }, []);

  const unsave = useCallback((id: string) => {
    setSaved((prev) => {
      const next = prev.filter((c) => c.id !== id);
      writeStore(next);
      notifySameTab();
      return next;
    });
  }, []);

  const toggle = useCallback(
    (concert: Concert) => {
      if (saved.some((c) => c.id === concert.id)) {
        unsave(concert.id);
      } else {
        save(concert);
      }
    },
    [saved, save, unsave],
  );

  return { saved, isSaved, save, unsave, toggle };
}
