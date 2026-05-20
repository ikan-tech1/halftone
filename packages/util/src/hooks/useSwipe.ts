import { useEffect, useLayoutEffect, useRef } from 'react';

interface SwipeOptions {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  threshold?: number;
  ignoreSelector?: string;
}

interface SwipeStart {
  x: number;
  y: number;
  t: number;
  ignored: boolean;
}

export function useSwipe<T extends HTMLElement>(
  ref: React.RefObject<T | null>,
  options: SwipeOptions,
): void {
  const optsRef = useRef(options);
  useLayoutEffect(() => {
    optsRef.current = options;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let start: SwipeStart | null = null;

    const onStart = (e: TouchEvent): void => {
      const touch = e.touches[0];
      if (!touch) return;
      const ignoreSelector = optsRef.current.ignoreSelector;
      const ignored = Boolean(
        ignoreSelector && (e.target as HTMLElement | null)?.closest(ignoreSelector),
      );
      start = { x: touch.clientX, y: touch.clientY, t: Date.now(), ignored };
    };
    const onEnd = (e: TouchEvent): void => {
      if (!start || start.ignored) {
        start = null;
        return;
      }
      const touch = e.changedTouches[0];
      if (!touch) return;
      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;
      const dt = Date.now() - start.t;
      const threshold = optsRef.current.threshold ?? 48;
      if (dt > 600) {
        start = null;
        return;
      }
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);
      if (Math.max(absX, absY) < threshold) {
        start = null;
        return;
      }
      const opts = optsRef.current;
      if (absX > absY) {
        if (dx > 0) opts.onSwipeRight?.();
        else opts.onSwipeLeft?.();
      } else {
        if (dy > 0) opts.onSwipeDown?.();
        else opts.onSwipeUp?.();
      }
      start = null;
    };
    el.addEventListener('touchstart', onStart, { passive: true });
    el.addEventListener('touchend', onEnd, { passive: true });
    return () => {
      el.removeEventListener('touchstart', onStart);
      el.removeEventListener('touchend', onEnd);
    };
  }, [ref]);
}
