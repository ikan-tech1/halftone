/**
 * RN token mirror — the same TS tokens, exposed as raw values RN consumers
 * can spread into StyleSheet.create. No CSS variables in RN; we resolve at
 * import time to the Newsprint canvas defaults.
 *
 * Team 8 (mobile) can swap whole role-token maps to flip canvas mode.
 */

import { bruiseRoles, darkRoles, houseColors, roles } from '../tokens/color.ts';
import { durations, easings, springs } from '../tokens/motion.ts';
import { radii, spacing } from '../tokens/spacing.ts';
import {
  fontFamilies,
  fontSizes,
  fontWeights,
  letterSpacings,
  lineHeights,
} from '../tokens/typography.ts';

export const rnTokens = {
  color: { house: houseColors, role: roles, darkRole: darkRoles, bruiseRole: bruiseRoles },
  space: spacing,
  radius: radii,
  font: {
    family: fontFamilies,
    size: fontSizes,
    weight: fontWeights,
    letterSpacing: letterSpacings,
    lineHeight: lineHeights,
  },
  motion: { duration: durations, easing: easings, spring: springs },
} as const;

export type RnTokens = typeof rnTokens;
