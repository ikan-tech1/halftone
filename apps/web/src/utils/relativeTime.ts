import { useEffect, useState } from 'react';

/**
 * Format an absolute timestamp as a short relative string.
 * Examples: "just now", "5m ago", "3h ago", "2d ago", "Mar 14".
 */
export function getRelativeTime(timestamp: number, now: number = Date.now()): string {
  const diffMs = now - timestamp;
  if (diffMs < 0) {
    // Future — uncommon, but worth handling.
    return formatFutureShort(Math.abs(diffMs));
  }
  const seconds = Math.floor(diffMs / 1000);
  if (seconds < 45) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `${weeks}w ago`;
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

function formatFutureShort(absMs: number): string {
  const minutes = Math.floor(absMs / 60000);
  if (minutes < 1) return 'in a moment';
  if (minutes < 60) return `in ${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `in ${hours}h`;
  const days = Math.floor(hours / 24);
  return `in ${days}d`;
}

/**
 * React hook: returns the relative time for `timestamp` and re-renders every
 * minute so the value stays fresh without polling per-component.
 */
export function useRelativeTime(timestamp: number): string {
  const [value, setValue] = useState<string>(() => getRelativeTime(timestamp));

  useEffect(() => {
    let cancelled = false;
    const update = (): void => {
      if (cancelled) return;
      setValue(getRelativeTime(timestamp));
    };
    update();
    const id = window.setInterval(update, 60_000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [timestamp]);

  return value;
}
