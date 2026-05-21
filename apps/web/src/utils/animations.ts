import type { Transition, Variants } from 'framer-motion';

export const easeOut: [number, number, number, number] = [0.16, 1.04, 0.32, 1.02];

export const springSnappy: Transition = {
  type: 'spring',
  stiffness: 300,
  damping: 30,
};

export const springGentle: Transition = {
  type: 'spring',
  stiffness: 180,
  damping: 24,
};

export const springBouncy: Transition = {
  type: 'spring',
  stiffness: 420,
  damping: 18,
};

export const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: easeOut },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: { duration: 0.2, ease: easeOut },
  },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.2, ease: easeOut },
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    transition: { duration: 0.15, ease: easeOut },
  },
};

export const slideInRight: Variants = {
  hidden: { opacity: 0, x: 100 },
  visible: {
    opacity: 1,
    x: 0,
    transition: springSnappy,
  },
  exit: {
    opacity: 0,
    x: 80,
    transition: { duration: 0.2, ease: easeOut },
  },
};

export const slideInLeft: Variants = {
  hidden: { opacity: 0, x: -100 },
  visible: {
    opacity: 1,
    x: 0,
    transition: springSnappy,
  },
  exit: {
    opacity: 0,
    x: -80,
    transition: { duration: 0.2, ease: easeOut },
  },
};

export const staggerContainer: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.03,
      delayChildren: 0.05,
    },
  },
};

export const staggerChild: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: springGentle,
  },
};

export const heartPop: Variants = {
  initial: { scale: 1 },
  pop: {
    scale: [1, 1.3, 0.92, 1],
    transition: { duration: 0.45, ease: easeOut, times: [0, 0.4, 0.7, 1] },
  },
};

export const ripple: Variants = {
  hidden: { scale: 0, opacity: 0.6 },
  visible: {
    scale: 2.4,
    opacity: 0,
    transition: { duration: 0.6, ease: easeOut },
  },
};

export const shake: Variants = {
  hidden: { x: 0 },
  visible: {
    x: [0, -6, 6, -4, 4, -2, 2, 0],
    transition: { duration: 0.5, ease: easeOut },
  },
};

export const checkmarkDraw: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  visible: {
    pathLength: 1,
    opacity: 1,
    transition: { duration: 0.45, ease: easeOut },
  },
};

export const crossfade: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.35, ease: easeOut } },
  exit: { opacity: 0, transition: { duration: 0.2, ease: easeOut } },
};

export const overlayBackdrop: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.25, ease: easeOut } },
  exit: { opacity: 0, transition: { duration: 0.2, ease: easeOut } },
};
