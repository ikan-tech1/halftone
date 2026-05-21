/**
 * `BottomTabsLayout` (RN) — bottom-tab strip on mobile.
 *
 * Pure RN primitives; the `BottomTab` exported alongside renders icon + label
 * + active accent underline. Consumers pass an icon as a small `View` or a
 * react-native-svg element.
 */

import { type ReactNode, createElement } from 'react';
import { rnTokens } from './tokens.ts';
import { getRN } from './types.ts';
import type { TextStyle, ViewStyle } from './types.ts';

const { color, font, space } = rnTokens;

export interface RNBottomTabsLayoutProps {
  children: ReactNode;
}

export function BottomTabsLayout({ children }: RNBottomTabsLayoutProps) {
  const { View } = getRN();
  return createElement(
    View,
    {
      accessibilityRole: 'tablist',
      style: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        paddingVertical: space[2],
        paddingHorizontal: space[2],
        backgroundColor: color.role.surfaceLift,
        borderTopWidth: 1,
        borderTopColor: color.role.rule,
      } as ViewStyle,
    },
    children,
  );
}

export interface RNBottomTabProps {
  icon: ReactNode;
  label: string;
  active?: boolean;
  onPress?: () => void;
}

export function BottomTab({ icon, label, active, onPress }: RNBottomTabProps) {
  const { Pressable, View, Text } = getRN();
  return createElement(
    Pressable,
    {
      onPress,
      accessibilityRole: 'tab',
      accessibilityState: { selected: !!active },
      accessibilityLabel: label,
      hitSlop: 8,
      style: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: space[2],
      } as ViewStyle,
    },
    createElement(
      View,
      {
        style: {
          width: 22,
          height: 22,
          alignItems: 'center',
          justifyContent: 'center',
        } as ViewStyle,
      },
      icon,
    ),
    createElement(
      Text,
      {
        style: {
          fontFamily: font.family.body,
          fontSize: 11,
          fontWeight: '600',
          letterSpacing: 0.4,
          marginTop: 2,
          color: active ? color.role.text : color.role.textMuted,
        } as TextStyle,
      },
      label,
    ),
    active &&
      createElement(View, {
        style: {
          width: 24,
          height: 2,
          backgroundColor: color.role.accent,
          marginTop: 2,
        } as ViewStyle,
      }),
  );
}
