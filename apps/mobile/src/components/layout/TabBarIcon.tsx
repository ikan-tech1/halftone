/**
 * TabBarIcon — icon component for the bottom tab bar.
 * Uses react-native-svg for crisp vector rendering.
 * HALFTONE-TEAM-2: Replace SVG paths with final @halftone/ui icons.
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Circle, Line, Path, Rect, Svg } from 'react-native-svg';

type IconName = 'home' | 'search' | 'library' | 'dj' | 'settings';

interface TabBarIconProps {
  name: IconName;
  color: string;
  focused: boolean;
  size?: number;
}

export function TabBarIcon({ name, color, focused, size = 22 }: TabBarIconProps) {
  const strokeWidth = focused ? 2 : 1.5;

  switch (name) {
    case 'home':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M3 12L12 3L21 12V20C21 20.5523 20.5523 21 20 21H15V16H9V21H4C3.44772 21 3 20.5523 3 20V12Z"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
    case 'search':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle cx="11" cy="11" r="7" stroke={color} strokeWidth={strokeWidth} />
          <Line
            x1="16.5"
            y1="16.5"
            x2="21"
            y2="21"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        </Svg>
      );
    case 'library':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Rect x="3" y="3" width="7" height="7" stroke={color} strokeWidth={strokeWidth} rx="1" />
          <Rect x="14" y="3" width="7" height="7" stroke={color} strokeWidth={strokeWidth} rx="1" />
          <Rect x="3" y="14" width="7" height="7" stroke={color} strokeWidth={strokeWidth} rx="1" />
          <Rect
            x="14"
            y="14"
            width="7"
            height="7"
            stroke={color}
            strokeWidth={strokeWidth}
            rx="1"
          />
        </Svg>
      );
    case 'dj':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth={strokeWidth} />
          <Circle cx="12" cy="12" r="3" stroke={color} strokeWidth={strokeWidth} />
          <Line
            x1="12"
            y1="3"
            x2="12"
            y2="5"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        </Svg>
      );
    case 'settings':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle cx="12" cy="12" r="3" stroke={color} strokeWidth={strokeWidth} />
          <Path
            d="M12 2L13.09 8.26L16.5 5.5L14.5 10.5L21 9.41L17.7 12.7L21 15.59L14.5 14L16.5 19L13.09 15.74L12 22L10.91 15.74L7.5 19L9.5 14L3 15.59L6.3 12.7L3 9.41L9.5 10.5L7.5 5.5L10.91 8.26L12 2Z"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
        </Svg>
      );
    default:
      return <View style={{ width: size, height: size }} />;
  }
}

const styles = StyleSheet.create({});
