/**
 * `AlbumCard` (RN) — cover + title + artist. Mobile-shape.
 */

import { createElement } from 'react';
import type { AlbumSummary } from '../types/index.ts';
import { rnTokens } from './tokens.ts';
import { getRN } from './types.ts';
import type { TextStyle, ViewStyle } from './types.ts';

const { color, font, space } = rnTokens;

export interface RNAlbumCardProps {
  album: AlbumSummary;
  size?: number;
  onPress?: () => void;
  testID?: string;
}

export function AlbumCard({ album, size = 160, onPress, testID }: RNAlbumCardProps) {
  const { View, Text, Image, Pressable } = getRN();
  return createElement(
    Pressable,
    {
      testID,
      onPress,
      accessibilityRole: 'button',
      accessibilityLabel: `${album.title} by ${album.artistName}`,
      style: { width: size } as ViewStyle,
    },
    album.coverUrl
      ? createElement(Image, {
          source: { uri: album.coverUrl },
          resizeMode: 'cover',
          accessibilityLabel: `${album.title} cover`,
          style: {
            width: size,
            height: size,
            backgroundColor: color.role.surfaceSunk,
          } as ViewStyle,
        })
      : createElement(View, {
          style: { width: size, height: size, backgroundColor: color.house.ochre } as ViewStyle,
        }),
    createElement(
      View,
      { style: { marginTop: space[3], flexDirection: 'column', gap: space[1] } as ViewStyle },
      createElement(
        Text,
        {
          numberOfLines: 1,
          style: {
            fontFamily: font.family.body,
            fontWeight: '600',
            fontSize: 16,
            color: color.role.text,
          } as TextStyle,
        },
        album.title,
      ),
      createElement(
        Text,
        {
          numberOfLines: 1,
          style: {
            fontFamily: font.family.body,
            fontSize: 13,
            color: color.role.textMuted,
          } as TextStyle,
        },
        album.artistName,
      ),
    ),
  );
}
