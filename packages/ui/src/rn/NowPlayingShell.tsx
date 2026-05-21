/**
 * `NowPlayingShell` (RN) — full-screen Now Playing on mobile.
 *
 * Same compositional rule as web: visualizer behind, cropped title, transport,
 * tab panel. Gesture-driven dismissal is wired by the app layer (Team 8).
 */

import { type ReactNode, createElement } from 'react';
import type { TrackSummary } from '../types/index.ts';
import { rnTokens } from './tokens.ts';
import { getRN } from './types.ts';
import type { TextStyle, ViewStyle } from './types.ts';

const { color, font, space } = rnTokens;

export interface RNNowPlayingShellProps {
  track: TrackSummary;
  /** Visualizer (a `View` or `Image`) — full bleed behind. */
  visualizer?: ReactNode;
  /** Transport controls passed by the app. */
  transport?: ReactNode;
  /** Tab panel (Lyrics / Queue / Why). */
  panel?: ReactNode;
  onClose?: () => void;
}

export function NowPlayingShell({
  track,
  visualizer,
  transport,
  panel,
  onClose,
}: RNNowPlayingShellProps) {
  const { View, Text, Pressable } = getRN();
  return createElement(
    View,
    {
      style: {
        flex: 1,
        backgroundColor: color.role.surface,
        position: 'relative',
        overflow: 'hidden',
      } as ViewStyle,
      accessibilityLabel: 'Now playing',
    },
    visualizer &&
      createElement(
        View,
        {
          pointerEvents: 'none',
          style: {
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            opacity: 0.85,
          } as ViewStyle,
        },
        visualizer,
      ),
    createElement(
      View,
      {
        style: {
          paddingTop: space[16],
          paddingHorizontal: space[6],
          flex: 1,
        } as ViewStyle,
      },
      onClose &&
        createElement(
          Pressable,
          {
            onPress: onClose,
            accessibilityRole: 'button',
            accessibilityLabel: 'Close Now Playing',
            hitSlop: 12,
            style: { alignSelf: 'flex-start', marginBottom: space[6] } as ViewStyle,
          },
          createElement(
            Text,
            { style: { color: color.role.textMuted, fontSize: 20 } as TextStyle },
            '⌃',
          ),
        ),
      createElement(
        Text,
        {
          style: {
            fontFamily: font.family.mono,
            fontSize: 11,
            letterSpacing: 1.2,
            textTransform: 'uppercase',
            color: color.role.caption,
            marginBottom: space[2],
          } as TextStyle,
        },
        `Now playing  ${track.musicalKey ?? ''}  ${track.bpm ? `${Math.round(track.bpm)} BPM` : ''}`.trim(),
      ),
      createElement(
        Text,
        {
          numberOfLines: 3,
          style: {
            fontFamily: font.family.display,
            fontStyle: 'italic',
            fontSize: 56,
            lineHeight: 56,
            letterSpacing: -1.5,
            color: color.role.text,
            marginLeft: -8,
          } as TextStyle,
        },
        track.title,
      ),
      createElement(
        Text,
        {
          style: {
            fontFamily: font.family.body,
            fontSize: 18,
            color: color.role.text,
            marginTop: space[3],
          } as TextStyle,
        },
        track.artistName,
      ),
      createElement(View, { style: { marginTop: space[8] } as ViewStyle }, transport),
      createElement(View, { style: { marginTop: space[6], flex: 1 } as ViewStyle }, panel),
    ),
  );
}
