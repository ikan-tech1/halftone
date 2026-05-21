/**
 * Shared @keyframes for the DJ streaming pulse + tool-card reveal.
 *
 * Defined in a TS module (rather than a CSS file) so the DJ surface owns
 * its own motion vocabulary without polluting the global stylesheet. Each
 * component that needs the keyframes inlines this string via <style>.
 */

export const keyframes = `
@keyframes ht-dj-pulse {
  0% { opacity: 0.35; transform: scale(0.85); }
  50% { opacity: 1; transform: scale(1.05); }
  100% { opacity: 0.35; transform: scale(0.85); }
}
@keyframes ht-dj-reveal {
  0% { opacity: 0; transform: scale(0.96); }
  100% { opacity: 1; transform: scale(1); }
}
@media (prefers-reduced-motion: reduce) {
  @keyframes ht-dj-pulse {
    0%, 100% { opacity: 1; transform: scale(1); }
  }
  @keyframes ht-dj-reveal {
    0%, 100% { opacity: 1; transform: scale(1); }
  }
}
`;
