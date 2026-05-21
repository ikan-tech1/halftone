/**
 * @halftone/ui/motion — motion primitives.
 *
 * - spring / tween / pick — framer-motion presets
 * - HeroMorph — shared-element transition (album cover morph)
 * - StaggerList — staggered children fly-in
 * - PosterPeel — the signature Now-Playing reveal
 * - HalftoneWipe — page-transition riso-dot mask
 * - BreathingPulse — audio-reactive subtle pulse layer
 */

export { spring, tween, pick } from './springs.ts';
export { HeroMorph, type HeroMorphProps } from './HeroMorph.tsx';
export { StaggerList, type StaggerListProps } from './StaggerList.tsx';
export { PosterPeel, type PosterPeelProps } from './PosterPeel.tsx';
export { HalftoneWipe, type HalftoneWipeProps } from './HalftoneWipe.tsx';
export {
  BreathingPulse,
  type BreathingPulseProps,
  type BreathingShape,
} from './BreathingPulse.tsx';
