import { useEffect, useState } from 'react';
import { usePlayerStore } from '../../stores/playerStore';
import { OnboardingFlow, hasCompletedOnboarding, markOnboardingComplete } from './OnboardingFlow';

export function FirstTimeDetector() {
  const [open, setOpen] = useState<boolean>(false);
  const currentStation = usePlayerStore((s) => s.currentStation);

  useEffect(() => {
    if (!hasCompletedOnboarding()) {
      // Tiny delay so the rest of the UI paints first, then the modal slides in.
      const id = window.setTimeout(() => setOpen(true), 400);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, []);

  // Auto-dismiss the onboarding modal once the user starts playing a station.
  // This unblocks first-time users who learn-by-doing instead of reading the
  // intro flow — picking a station means the tour has served its purpose.
  useEffect(() => {
    if (open && currentStation) {
      markOnboardingComplete();
      setOpen(false);
    }
  }, [open, currentStation]);

  useEffect(() => {
    const handler = (): void => setOpen(true);
    window.addEventListener('halftone:open-onboarding', handler);
    return () => window.removeEventListener('halftone:open-onboarding', handler);
  }, []);

  return <OnboardingFlow open={open} onClose={() => setOpen(false)} />;
}
