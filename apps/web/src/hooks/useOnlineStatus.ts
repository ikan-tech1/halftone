import { useEffect } from 'react';
import { useUIStore } from '../stores/uiStore';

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
