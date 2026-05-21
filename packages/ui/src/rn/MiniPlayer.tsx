/**
 * `MiniPlayer` (RN) — bottom mini-player on mobile.
 *
 * Sits above the BottomTabs in the app's layout. The active accent left
 * edge is a flat strip; the visualizer FFT is fed by Team 3's RN adapter.
 */

import { createElement } from 'react';
import type { TrackSummary } from '../types/index.ts';
import { rnTokens } from './tokens.ts';
import { getRN } from './types.ts';
import type { TextStyle, ViewStyle } from './types.ts';

const { color, font, space } = rnTokens;

export interface RNMiniPlayerProps {
  track?: TrackSummary;
  playing?: boolean;
  progress?: number;
  onPlayPause?: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onExpand?: () => void;
}

export function MiniPlayer({
  track,
  playing,
  progress = 0,
  onPlayPause,
  onPrev,
  onNext,
  onExpand,
}: RNMiniPlayerProps) {
  const { View, Text, Image, Pressable } = getRN();

  return createElement(
    View,
    {
      accessibilityLabel: 'Mini player',
      style: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: space[3],
        gap: space[3],
        backgroundColor: color.role.surfaceLift,
        borderTopWidth: 1,
        borderTopColor: color.role.rule,
      } as ViewStyle,
    },
    // Left-edge accent bar
    createElement(View, {
      style: {
        position: 'absolute',
        left: 0,
        top: 0,
        bottom: 0,
        width: 3,
        backgroundColor: color.role.accent,
      } as ViewStyle,
    }),
    createElement(
      Pressable,
      {
        onPress: onExpand,
        accessibilityRole: 'button',
        accessibilityLabel: 'Expand Now Playing',
        style: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: space[3] } as ViewStyle,
      },
      track?.coverUrl
        ? createElement(Image, {
            source: { uri: track.coverUrl },
            resizeMode: 'cover',
            accessibilityLabel: `${track.title ?? 'Track'} cover`,
            style: { width: 48, height: 48, backgroundColor: color.role.surfaceSunk } as ViewStyle,
          })
        : createElement(View, {
            style: { width: 48, height: 48, backgroundColor: color.role.surfaceSunk } as ViewStyle,
          }),
      createElement(
        View,
        { style: { flex: 1, minWidth: 0, flexDirection: 'column' } as ViewStyle },
        createElement(
          Text,
          {
            numberOfLines: 1,
            style: {
              fontFamily: font.family.body,
              fontWeight: '500',
              fontSize: 15,
              color: color.role.text,
            } as TextStyle,
          },
          track?.title ?? 'Nothing playing',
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
          track?.artistName ?? 'Press play on anything.',
        ),
        createElement(
          View,
          {
            style: {
              marginTop: 6,
              height: 2,
              backgroundColor: color.role.rule,
              borderRadius: 1,
              overflow: 'hidden',
            } as ViewStyle,
          },
          createElement(View, {
            style: {
              width: `${Math.max(0, Math.min(1, progress)) * 100}%`,
              height: '100%',
              backgroundColor: color.house.cobalt,
            } as ViewStyle,
          }),
        ),
      ),
    ),
    createElement(
      Pressable,
      {
        onPress: onPrev,
        accessibilityRole: 'button',
        accessibilityLabel: 'Previous track',
        hitSlop: 12,
        style: { padding: space[2] } as ViewStyle,
      },
      createElement(Text, { style: { fontSize: 18, color: color.role.text } as TextStyle }, '‹'),
    ),
    createElement(
      Pressable,
      {
        onPress: onPlayPause,
        accessibilityRole: 'button',
        accessibilityLabel: playing ? 'Pause' : 'Play',
        hitSlop: 12,
        style: {
          width: 40,
          height: 40,
          borderRadius: 4,
          backgroundColor: color.role.accent,
          alignItems: 'center',
          justifyContent: 'center',
        } as ViewStyle,
      },
      createElement(
        Text,
        { style: { fontSize: 16, color: color.role.accentText, fontWeight: '700' } as TextStyle },
        playing ? '❚❚' : '►',
      ),
    ),
    createElement(
      Pressable,
      {
        onPress: onNext,
        accessibilityRole: 'button',
        accessibilityLabel: 'Next track',
        hitSlop: 12,
        style: { padding: space[2] } as ViewStyle,
      },
      createElement(Text, { style: { fontSize: 18, color: color.role.text } as TextStyle }, '›'),
    ),
  );
}
