/**
 * `Slider` — value slider (seek bar, volume, EQ bands, taste-vector dials).
 *
 * Backed by Radix. The styling is the *Halftone* slider:
 *  - track is a 1px hairline (rule), filled with Cobalt (or Accent if `useAccent`)
 *  - thumb is a small filled circle (8px) — calm
 *  - the seek-bar variant doubles its height when the parent is a Now Playing
 *    bar (via the `size="seek"` prop)
 *
 * Per VISION §design ethos #5: latency is a feature. The seek thumb
 * responds instantly to drag; the BPM pulse for the *filled* portion comes
 * from a wrapping BreathingPulse the caller composes.
 */

import * as RadixSlider from '@radix-ui/react-slider';
import { forwardRef } from 'react';
import { cn } from '../utils/cn.ts';

export type SliderSize = 'sm' | 'md' | 'seek';

export interface SliderProps extends Omit<RadixSlider.SliderProps, 'children'> {
  size?: SliderSize;
  /** Use accent token for the filled portion (default: cobalt). */
  useAccent?: boolean;
  /** Accessible label. */
  'aria-label'?: string;
}

const sizeMap: Record<SliderSize, { track: string; range: string; thumb: string }> = {
  sm: { track: 'h-1', range: 'h-1', thumb: 'h-3 w-3' },
  md: { track: 'h-1', range: 'h-1', thumb: 'h-4 w-4' },
  seek: { track: 'h-[3px]', range: 'h-[3px]', thumb: 'h-4 w-4' },
};

export const Slider = forwardRef<HTMLSpanElement, SliderProps>(function Slider(
  { size = 'md', useAccent, className, ...rest },
  ref,
) {
  const { track, range, thumb } = sizeMap[size];
  const filledColor = useAccent ? 'var(--ht-accent)' : 'var(--ht-cobalt)';

  return (
    <RadixSlider.Root
      ref={ref}
      className={cn('relative flex items-center select-none touch-none w-full', className)}
      {...rest}
    >
      <RadixSlider.Track
        className={cn('relative grow rounded-full overflow-hidden', track)}
        style={{ background: 'var(--ht-rule)' }}
      >
        <RadixSlider.Range
          className={cn('absolute rounded-full', range)}
          style={{ background: filledColor }}
        />
      </RadixSlider.Track>
      <RadixSlider.Thumb
        className={cn(
          'block rounded-full',
          'focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2',
          'transition-transform duration-micro ease-confident',
          'hover:scale-110 active:scale-95',
          thumb,
        )}
        style={{ background: filledColor }}
        aria-label={rest['aria-label']}
      />
    </RadixSlider.Root>
  );
});
