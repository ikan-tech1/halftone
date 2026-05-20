/**
 * Library tab — user's saved tracks, albums, artists, playlists.
 * DESIGN_MANIFESTO §9: "Library lists — rhythm matters. Hold the grid."
 */
import React, { useState } from 'react';
import { FlatList, SectionList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../providers/ThemeProvider';
import { colors, spacing } from '../../utils/tokens';

type LibraryFilter = 'tracks' | 'albums' | 'artists' | 'playlists';

export default function LibraryScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<LibraryFilter>('tracks');

  const isDark = theme === 'dark';
  const ink = isDark ? colors.newsprint : colors.pressBlack;
  const paper = isDark ? colors.pressBlack : colors.newsprint;

  const filters: LibraryFilter[] = ['tracks', 'albums', 'artists', 'playlists'];

  return (
    <View style={[styles.container, { backgroundColor: paper }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <Text style={[styles.title, { color: ink }]}>Library</Text>
      </View>

      {/* Filter pills — calm, not showy */}
      <View style={styles.filters}>
        {filters.map((f) => (
          <TouchableOpacity
            key={f}
            style={[
              styles.filterPill,
              {
                backgroundColor:
                  filter === f ? (isDark ? colors.newsprint : colors.pressBlack) : 'transparent',
                borderColor: isDark ? 'rgba(244,239,230,0.15)' : 'rgba(11,10,7,0.15)',
              },
            ]}
            onPress={() => setFilter(f)}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.filterLabel,
                {
                  color:
                    filter === f
                      ? isDark
                        ? colors.pressBlack
                        : colors.newsprint
                      : isDark
                        ? 'rgba(244,239,230,0.5)'
                        : 'rgba(11,10,7,0.5)',
                },
              ]}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Empty state */}
      <View style={styles.emptyState}>
        <Text
          style={[
            styles.emptyTitle,
            { color: isDark ? 'rgba(244,239,230,0.35)' : 'rgba(11,10,7,0.35)' },
          ]}
        >
          No saves yet.
        </Text>
        <Text
          style={[
            styles.emptySub,
            { color: isDark ? 'rgba(244,239,230,0.25)' : 'rgba(11,10,7,0.25)' },
          ]}
        >
          Press the heart on anything that hits.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[4],
  },
  title: {
    fontFamily: 'SoehneHalbfett',
    fontSize: 28,
    letterSpacing: -0.8,
  },
  filters: {
    flexDirection: 'row',
    paddingHorizontal: spacing[5],
    gap: spacing[2],
    marginBottom: spacing[5],
  },
  filterPill: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
  },
  filterLabel: {
    fontFamily: 'SohneBuch',
    fontSize: 13,
    letterSpacing: 0.2,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
    paddingHorizontal: spacing[8],
  },
  emptyTitle: {
    fontFamily: 'EditorialNewItalic',
    fontSize: 24,
    textAlign: 'center',
  },
  emptySub: {
    fontFamily: 'SohneBuch',
    fontSize: 15,
    textAlign: 'center',
  },
});
