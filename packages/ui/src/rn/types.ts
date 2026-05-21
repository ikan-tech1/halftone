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

import type { ComponentType, ReactNode } from 'react';

export interface RNStyle {
  [key: string]: string | number | undefined;
}

export interface RNViewProps {
  style?: RNStyle | RNStyle[];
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
