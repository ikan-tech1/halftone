import { useEffect, useState } from 'react';
/**
 * useReducedMotion — respects Accessibility > Reduce Motion system setting.
 * DESIGN_MANIFESTO §5: "Reduced motion is not 'ugly fallback' — design it."
 * OPERATING_PRINCIPLES §8: "All animations honor Reduce Motion."
 */
import { AccessibilityInfo } from 'react-native';

export function useReducedMotion(): boolean {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    // Get initial value
    void AccessibilityInfo.isReduceMotionEnabled().then(setReducedMotion);

    // Subscribe to changes
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setReducedMotion,
    );

    return () => subscription.remove();
  }, []);

  return reducedMotion;
}
