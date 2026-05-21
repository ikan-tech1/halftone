/**
 * Minimal shape declarations for React Native primitives.
 *
 * `@halftone/ui` does not depend on `react-native`. Team 8 (mobile app)
 * provides the real module via its bundler resolution; we only need the
 * structural shape so this package type-checks in isolation.
 *
 * If a downstream Expo/RN consumer wants to consume `@halftone/ui/rn`,
 * the runtime require of 'react-native' resolves to their app's copy.
 */

// ─── Style types (subset of react-native StyleSheet shapes) ──────────────────
// These cover every property used in the @halftone/ui RN components so we can
// cast inline style objects as `ViewStyle` / `TextStyle` rather than `as any`.

export type ViewStyle = {
  flex?: number;
  flexDirection?: 'row' | 'column' | 'row-reverse' | 'column-reverse';
  alignItems?: 'flex-start' | 'flex-end' | 'center' | 'stretch' | 'baseline';
  alignSelf?: 'flex-start' | 'flex-end' | 'center' | 'stretch' | 'auto';
  justifyContent?:
    | 'flex-start'
    | 'flex-end'
    | 'center'
    | 'space-between'
    | 'space-around'
    | 'space-evenly';
  /** Accepts number (px) or CSS string token from rnTokens.space */
  padding?: number | string;
  /** Accepts number (px) or CSS string token from rnTokens.space */
  paddingHorizontal?: number | string;
  /** Accepts number (px) or CSS string token from rnTokens.space */
  paddingVertical?: number | string;
  paddingTop?: number | string;
  paddingBottom?: number | string;
  paddingLeft?: number | string;
  paddingRight?: number | string;
  margin?: number | string;
  marginHorizontal?: number | string;
  marginVertical?: number | string;
  marginTop?: number | string;
  marginBottom?: number | string;
  marginLeft?: number | string;
  marginRight?: number | string;
  width?: number | string;
  height?: number | string;
  minWidth?: number | string;
  maxWidth?: number | string;
  minHeight?: number | string;
  maxHeight?: number | string;
  backgroundColor?: string;
  borderRadius?: number;
  borderWidth?: number;
  borderTopWidth?: number;
  borderColor?: string;
  borderTopColor?: string;
  position?: 'absolute' | 'relative';
  top?: number | string;
  left?: number | string;
  right?: number | string;
  bottom?: number | string;
  opacity?: number;
  transform?: Array<{
    translateX?: number;
    translateY?: number;
    scale?: number;
    rotate?: string;
  }>;
  overflow?: 'hidden' | 'visible' | 'scroll';
  /** Accepts number (px) or CSS string token from rnTokens.space */
  gap?: number | string;
};

export type TextStyle = ViewStyle & {
  fontSize?: number;
  fontWeight?:
    | '100'
    | '200'
    | '300'
    | '400'
    | '500'
    | '600'
    | '700'
    | '800'
    | '900'
    | 'bold'
    | 'normal';
  fontFamily?: string;
  fontStyle?: 'normal' | 'italic';
  color?: string;
  letterSpacing?: number;
  lineHeight?: number;
  textAlign?: 'left' | 'right' | 'center';
  textTransform?: 'uppercase' | 'lowercase' | 'capitalize' | 'none';
};

import type { ComponentType, ReactNode } from 'react';

/** @deprecated Use ViewStyle/TextStyle directly. Kept for StyleSheet.create compat. */
export interface RNStyle {
  [key: string]: unknown;
}

export interface RNViewProps {
  style?: ViewStyle | TextStyle | (ViewStyle | TextStyle)[];
  accessibilityLabel?: string;
  accessibilityRole?: string;
  accessibilityState?: { selected?: boolean; busy?: boolean; disabled?: boolean };
  testID?: string;
  onPress?: () => void;
  pointerEvents?: 'auto' | 'box-none' | 'box-only' | 'none';
  children?: ReactNode;
}

export interface RNTextProps extends RNViewProps {
  numberOfLines?: number;
  ellipsizeMode?: 'head' | 'middle' | 'tail' | 'clip';
}

export interface RNImageProps extends Omit<RNViewProps, 'children'> {
  source?: { uri: string } | number;
  resizeMode?: 'cover' | 'contain' | 'stretch' | 'center';
}

export interface RNPressableProps extends RNViewProps {
  hitSlop?: number | { top?: number; right?: number; bottom?: number; left?: number };
  onLongPress?: () => void;
  disabled?: boolean;
}

export interface RNModule {
  View: ComponentType<RNViewProps>;
  Text: ComponentType<RNTextProps>;
  Image: ComponentType<RNImageProps>;
  Pressable: ComponentType<RNPressableProps>;
  StyleSheet: { create: <T extends Record<string, RNStyle>>(s: T) => T };
}

/**
 * Lazily resolve react-native at runtime. Throws at use, not at import, so
 * this package can be type-checked without the dep installed.
 *
 * We declare `require` locally rather than depending on `@types/node` so a
 * consumer who imports `@halftone/ui/rn` from a plain TS project also
 * type-checks. At runtime, both Metro (RN/Expo) and Node have `require`.
 */
declare const require: (id: string) => unknown;

let cached: RNModule | undefined;
export function getRN(): RNModule {
  if (cached) return cached;
  try {
    const rn = require('react-native') as RNModule;
    cached = rn;
    return rn;
  } catch (err) {
    throw new Error(
      '@halftone/ui/rn requires `react-native` to be installed in the consumer app. ' +
        'Add it to your Expo project and ensure the bundler resolves it.',
      { cause: err },
    );
  }
}
