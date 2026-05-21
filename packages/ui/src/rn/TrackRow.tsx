/**
 * `TrackRow` (RN) — same shape as the web TrackRow.
 *
 * Renders with react-native View / Text / Pressable. Cover image is
 * optional (consumer wires the source). Track-row layout collapses to
 * mobile by default: [cover | title-block | menu-icon].
 */

import { createElement } from 'react';
import type { TrackSummary } from '../types/index.ts';
import { rnTokens } from './tokens.ts';
import { getRN } from './types.ts';
import type { TextStyle, ViewStyle } from './types.ts';

const { color, font, space } = rnTokens;

export interface RNTrackRowProps {
  track: TrackSummary;
  active?: boolean;
  playing?: boolean;
  onPlay?: () => void;
  onLongPress?: () => void;
  testID?: string;
}

export function TrackRow({ track, active, playing, onPlay, onLongPress, testID }: RNTrackRowProps) {
  const { View, Text, Image, Pressable } = getRN();
  const firstLetter = track.title.charAt(0);
  const rest = track.title.slice(1);

  return createElement(
    Pressable,
    {
      testID,
      onPress: onPlay,
      onLongPress,
      accessibilityRole: 'button',
      accessibilityLabel: `Play ${track.title} by ${track.artistName}`,
      accessibilityState: { selected: !!active, busy: !!playing },
      style: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: space[3],
        paddingVertical: space[2],
        paddingHorizontal: space[3],
        backgroundColor: active ? color.role.surfaceSunk : 'transparent',
        borderRadius: 2,
      } as ViewStyle,
    },
    track.coverUrl
      ? createElement(Image, {
          source: { uri: track.coverUrl },
          resizeMode: 'cover',
          accessibilityLabel: `${track.albumName ?? track.title} cover`,
          style: { width: 48, height: 48, backgroundColor: color.role.surfaceSunk } as ViewStyle,
        })
      : createElement(View, {
          style: { width: 48, height: 48, backgroundColor: color.role.surfaceSunk } as ViewStyle,
        }),
    createElement(
      View,
      { style: { flex: 1, minWidth: 0, flexDirection: 'column', gap: 2 } as ViewStyle },
      createElement(
        View,
        { style: { flexDirection: 'row', alignItems: 'baseline', gap: 6 } as ViewStyle },
        createElement(
          Text,
          {
            style: {
              fontFamily: font.family.display,
              fontStyle: 'italic',
              fontSize: 28,
              lineHeight: 28,
              color: active ? color.role.accent : color.role.text,
            } as TextStyle,
          },
          firstLetter,
        ),
        createElement(
          Text,
          {
            numberOfLines: 1,
            style: {
              flex: 1,
              fontFamily: font.family.body,
              fontWeight: '500',
              fontSize: 17,
              color: color.role.text,
            } as TextStyle,
          },
          rest,
        ),
      ),
      createElement(
        Text,
        {
          numberOfLines: 1,
          style: {
            fontFamily: font.family.body,
            fontSize: 14,
            color: color.role.textMuted,
          } as TextStyle,
        },
        track.artistName,
      ),
    ),
  );
}
