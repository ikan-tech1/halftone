import { useEffect, useState } from 'react';
import { OnboardingFlow, markOnboardingComplete } from './OnboardingFlow';

/**
 * FirstTimeDetector — opens the editorial welcome flow.
 *
 * Behavior changed 2026-05-21 (production user feedback): the welcome
 * NO LONGER auto-shows on first visit. It blocked nav, scroll, and felt
 * like the app was broken — users couldn't reach the actual content
 * without first hunting for a small "X" or "Begin" button hidden behind
 * the player bar.
 *
 * The welcome is still available on demand:
 *   - dispatch the global event:
 *       window.dispatchEvent(new CustomEvent('halftone:open-onboarding'));
 *   - Settings → Sources has a "Replay welcome" link that fires it.
 *
 * To re-enable auto-show: set localStorage['halftone-onboarding-auto'] = 'true'.
 */
export function FirstTimeDetector() {
  const [open, setOpen] = useState<boolean>(false);

  // Listen for explicit "open onboarding" events. Replaces the auto-open
  // behavior. Users who want the welcome can trigger it from Settings or
  // Help, and it shows on top of the actual app.
  useEffect(() => {
    const handler = (): void => setOpen(true);
    window.addEventListener('halftone:open-onboarding', handler);

    // Opt-in escape hatch for users who explicitly want the auto-show
    // (e.g. for screenshots / docs).
    if (
      typeof localStorage !== 'undefined' &&
      localStorage.getItem('halftone-onboarding-auto') === 'true' &&
      !localStorage.getItem('halftone-onboarded')
    ) {
      const id = window.setTimeout(() => setOpen(true), 400);
      return () => {
        window.clearTimeout(id);
        window.removeEventListener('halftone:open-onboarding', handler);
      };
    }

    return () => window.removeEventListener('halftone:open-onboarding', handler);
  }, []);

  function handleClose() {
    markOnboardingComplete();
    setOpen(false);
  }

  return <OnboardingFlow open={open} onClose={handleClose} />;
}
