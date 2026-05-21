/**
 * `useReducedMotion` — subscribes to the OS `prefers-reduced-motion: reduce`
 * media query and re-renders when it changes. Also honors a manual override
 * set via `<html data-motion="reduced">`.
 *
 * Use this to gate the *kind* of motion (substitute a still gradient for the
 * breathing field) — `tokens.css` already zeroes out the *durations* for you.
 */

import { useEffect, useState } from 'react';

export function useReducedMotion(): boolean {
  const get = (): boolean => {
    if (typeof window === 'undefined') return false;
    if (typeof document !== 'undefined') {
      const override = document.documentElement.getAttribute('data-motion');
      if (override === 'reduced') return true;
      if (override === 'full') return false;
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  };

  const [reduced, setReduced] = useState<boolean>(get);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (): void => setReduced(get());
    mql.addEventListener('change', onChange);

    // Re-evaluate when the manual data-motion override flips.
    const observer = new MutationObserver(onChange);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-motion'],
    });

    return () => {
      mql.removeEventListener('change', onChange);
      observer.disconnect();
    };
  }, []);

  return reduced;
}
