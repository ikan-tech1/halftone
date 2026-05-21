import type { UIState } from '@halftone/state';
import { usePrefersReducedMotion } from '@halftone/util';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { Suspense, lazy, useRef } from 'react';
import { usePlayerStore } from '../../stores/playerStore';
import { useUIStore } from '../../stores/uiStore';
import { VisualizerCanvas } from '../visualizer/VisualizerCanvas';
import { AnimatedBackground } from './AnimatedBackground';
import { NowPlaying } from './NowPlaying';

const VisualizerWebGL = lazy(() =>
  import('../visualizer/VisualizerWebGL').then((m) => ({ default: m.VisualizerWebGL })),
);

const DiscoverView = lazy(() =>
  import('../discover/DiscoverView').then((m) => ({ default: m.DiscoverView })),
);

const LibraryView = lazy(() =>
  import('../library/LibraryView').then((m) => ({ default: m.LibraryView })),
);

const StationDetail = lazy(() =>
  import('./StationDetail').then((m) => ({ default: m.StationDetail })),
);

const SECTION_ORDER: UIState['activeSection'][] = ['discover', 'stations', 'library'];

const pageTransition = { duration: 0.45, ease: [0.16, 1.04, 0.32, 1.02] };

function buildPageVariants(direction: 1 | -1 | 0): {
  initial: Record<string, number | string>;
  animate: Record<string, number | string>;
  exit: Record<string, number | string>;
} {
  // Directional slide: -1 = navigating left, 1 = navigating right.
  const offset = direction * 60;
  return {
    initial: {
      opacity: 0,
      x: offset,
      y: 14,
      rotateY: direction * -4,
      scale: 0.97,
      filter: 'blur(8px)',
    },
    animate: {
      opacity: 1,
      x: 0,
      y: 0,
      rotateY: 0,
      scale: 1,
      filter: 'blur(0px)',
    },
    exit: {
      opacity: 0,
      x: -offset * 0.5,
      y: -14,
      rotateY: direction * 3,
      scale: 0.97,
      filter: 'blur(8px)',
    },
  };
}

export function MainArea() {
  const visualizerMode = usePlayerStore((s) => s.visualizerMode);
  const activeSection = useUIStore((s) => s.activeSection);
  const animatedBackground = useUIStore((s) => s.animatedBackground);
  const isWebGL = visualizerMode === 'webgl-galaxy' || visualizerMode === 'webgl-tunnel';
  const prefersReduced = usePrefersReducedMotion();

  const prevSection = useRef<UIState['activeSection']>(activeSection);
  const direction: 1 | -1 | 0 = (() => {
    const fromIdx = SECTION_ORDER.indexOf(prevSection.current);
    const toIdx = SECTION_ORDER.indexOf(activeSection);
    if (fromIdx === -1 || toIdx === -1 || fromIdx === toIdx) return 0;
    return toIdx > fromIdx ? 1 : -1;
  })();
  prevSection.current = activeSection;

  const variants = prefersReduced
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
      }
    : buildPageVariants(direction);
  const effectiveTransition = prefersReduced ? { duration: 0 } : pageTransition;

  return (
    <main
      className="relative flex-1 min-w-0 overflow-hidden flex flex-col"
      style={{ background: 'var(--bg-primary)', perspective: '1400px' }}
    >
      {animatedBackground && <AnimatedBackground />}

      {isWebGL && activeSection === 'stations' && (
        <div className="absolute inset-0 z-0" aria-hidden="true">
          <Suspense fallback={null}>
            <VisualizerWebGL mode={visualizerMode === 'webgl-galaxy' ? 'galaxy' : 'tunnel'} />
          </Suspense>
        </div>
      )}

      {!isWebGL && visualizerMode !== 'off' && activeSection === 'stations' && <VisualizerCanvas />}

      <LayoutGroup>
        <div
          className="relative z-10 flex-1 flex flex-col min-h-0"
          style={{ transformStyle: 'preserve-3d' }}
        >
          <AnimatePresence mode="wait">
            {activeSection === 'discover' && (
              <motion.div
                key="discover"
                initial={variants.initial}
                animate={variants.animate}
                exit={variants.exit}
                transition={effectiveTransition}
                className="flex-1 flex flex-col min-h-0"
                style={{ transformOrigin: 'top center' }}
              >
                <Suspense fallback={null}>
                  <DiscoverView />
                </Suspense>
              </motion.div>
            )}
            {activeSection === 'library' && (
              <motion.div
                key="library"
                initial={variants.initial}
                animate={variants.animate}
                exit={variants.exit}
                transition={effectiveTransition}
                className="flex-1 flex flex-col min-h-0"
                style={{ transformOrigin: 'top center' }}
              >
                <Suspense fallback={null}>
                  <LibraryView />
                </Suspense>
              </motion.div>
            )}
            {activeSection === 'stations' && (
              <motion.div
                key="stations"
                initial={variants.initial}
                animate={variants.animate}
                exit={variants.exit}
                transition={effectiveTransition}
                className="flex-1 flex flex-col min-h-0"
                style={{ transformOrigin: 'top center' }}
              >
                <NowPlaying />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </LayoutGroup>

      <Suspense fallback={null}>
        <StationDetail />
      </Suspense>
    </main>
  );
}
