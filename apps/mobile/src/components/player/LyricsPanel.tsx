/**
 * LyricsPanel — collapsed lyrics tray in Now Playing.
 * Tap "Lyrics" to expand to full-screen karaoke view.
 *
 * DESIGN_MANIFESTO §4: "PP Editorial New Italic at 24-44pt, line-height 1.15,
 * max-width 28ch. Current line is --paper, others fade to 30% opacity.
 * Karaoke wipe is a horizontal --hot-coral mask, not a per-character bounce."
 *
 * HALFTONE-TEAM-5: Wire to LRCLIB API once available.
 * HALFTONE-TEAM-6: Fall back to embedded tags → WhisperX.
 */
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { usePlayerStore } from '../../hooks/usePlayerStore';
import { useTheme } from '../../providers/ThemeProvider';
import { colors, spacing } from '../../utils/tokens';

interface LyricLine {
  time: number; // seconds
  text: string;
}

export function LyricsPanel() {
  const { theme } = useTheme();
  const { currentTrack } = usePlayerStore();
  const [expanded, setExpanded] = useState(false);

  const isDark = theme === 'dark';

  if (!currentTrack) return null;

  return (
    <View
      style={[
        styles.container,
        {
          borderTopColor: isDark ? 'rgba(244,239,230,0.08)' : 'rgba(11,10,7,0.08)',
        },
      ]}
    >
      <TouchableOpacity
        style={styles.header}
        onPress={() => setExpanded((v) => !v)}
        accessibilityRole="button"
        accessibilityLabel={expanded ? 'Collapse lyrics' : 'Expand lyrics'}
        accessibilityState={{ expanded }}
      >
        <Text
          style={[
            styles.label,
            {
              color: isDark ? 'rgba(244,239,230,0.4)' : 'rgba(11,10,7,0.4)',
            },
          ]}
        >
          LYRICS
        </Text>
        <Text
          style={[
            styles.chevron,
            {
              color: isDark ? 'rgba(244,239,230,0.25)' : 'rgba(11,10,7,0.25)',
              transform: [{ rotate: expanded ? '180deg' : '0deg' }],
            },
          ]}
        >
          ›
        </Text>
      </TouchableOpacity>

      {expanded && (
        <View style={styles.lyricsPlaceholder}>
          <Text
            style={[
              styles.lyricsUnavailable,
              { color: isDark ? 'rgba(244,239,230,0.3)' : 'rgba(11,10,7,0.3)' },
            ]}
          >
            {/* HALFTONE-TEAM-5/6: Replace with actual synced lyrics */}
            Lyrics loading...
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: spacing[5],
    borderTopWidth: StyleSheet.hairlineWidth,
    marginTop: spacing[4],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing[4],
  },
  label: {
    fontFamily: 'FraktionMono',
    fontSize: 10,
    letterSpacing: 1.4,
  },
  chevron: {
    fontFamily: 'SohneBuch',
    fontSize: 22,
  },
  lyricsPlaceholder: {
    paddingBottom: spacing[6],
    alignItems: 'center',
  },
  lyricsUnavailable: {
    fontFamily: 'EditorialNewItalic',
    fontSize: 20,
    textAlign: 'center',
  },
});
