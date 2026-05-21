import { useEffect, useState } from 'react';
import { usePlayerStore } from '../../stores/playerStore';
import { OnboardingFlow, hasCompletedOnboarding, markOnboardingComplete } from './OnboardingFlow';

export function FirstTimeDetector() {
  const [open, setOpen] = useState<boolean>(false);
  const isPlaying = usePlayerStore((s) => s.isPlaying);

  useEffect(() => {
    if (!hasCompletedOnboarding()) {
      // Tiny delay so the rest of the UI paints first, then the editorial
      // welcome takes over the canvas.
      const id = window.setTimeout(() => setOpen(true), 400);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, []);

  // Auto-dismiss the welcome once the user presses play. Per the spec
  // ("dismissible by clicking the play button"), pressing play in the
  // mini-player or any track row means they've started — the welcome
  // has served its purpose.
  useEffect(() => {
    if (open && isPlaying) {
      markOnboardingComplete();
      setOpen(false);
    }
  }, [open, isPlaying]);

  useEffect(() => {
    const handler = (): void => setOpen(true);
    window.addEventListener('halftone:open-onboarding', handler);
    return () => window.removeEventListener('halftone:open-onboarding', handler);
  }, []);

  return <OnboardingFlow open={open} onClose={() => setOpen(false)} />;
}
