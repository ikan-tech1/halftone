import { useUIStore } from '@halftone/state';
import { useEffect } from 'react';

export function useOnlineStatus(): void {
  const setOnline = useUIStore((s) => s.setOnline);

  useEffect(() => {
    const update = (): void => setOnline(navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    update();
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, [setOnline]);
}
