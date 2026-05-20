import { useEffect, useState } from 'react';

/**
 * Returns a value that updates only after `delay` ms have passed without
 * a new change. Useful for debouncing search input or expensive recomputes.
 */
export function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState<T>(value);
  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

/**
 * Returns a throttled callback that fires at most once per `wait` ms.
 * Trailing calls are dropped, leading and final calls are preserved.
 */
export function useThrottledValue<T>(value: T, wait = 16): T {
  const [throttled, setThrottled] = useState<T>(value);
  useEffect(() => {
    let lastRun = Date.now();
    const id = window.setTimeout(() => {
      if (Date.now() - lastRun >= wait) {
        setThrottled(value);
        lastRun = Date.now();
      }
    }, wait);
    return () => window.clearTimeout(id);
  }, [value, wait]);
  return throttled;
}
