/**
 * Search tab — unified search across all connected providers.
 * DESIGN_MANIFESTO §9: "Search results — hold the grid".
 * No expressive breaks here. Rhythm matters.
 */
import React, { useState, useCallback } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../providers/ThemeProvider';
import { colors, spacing, typography } from '../../utils/tokens';

interface SearchResult {
  id: string;
  title: string;
  artist: string;
  album: string;
  durationMs: number;
  provider: string;
}

export default function SearchScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const isDark = theme === 'dark';
  const ink = isDark ? colors.newsprint : colors.pressBlack;
  const paper = isDark ? colors.pressBlack : colors.newsprint;

  const handleSearch = useCallback(async (text: string) => {
    setQuery(text);
    if (text.length < 2) {
      setResults([]);
      return;
    }
    setIsSearching(true);
    // HALFTONE-TEAM-6: wire to unified catalog search
    // const hits = await catalogSearch(text, { providers: connectedProviders });
    // setResults(hits);
    setIsSearching(false);
  }, []);

  const formatDuration = (ms: number): string => {
    const s = Math.floor(ms / 1000);
    const m = Math.floor(s / 60);
    return `${m}:${String(s % 60).padStart(2, '0')}`;
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: paper }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Search bar — calm, no decoration */}
      <View
        style={[
          styles.searchBar,
          {
            paddingTop: insets.top + 12,
            backgroundColor: paper,
          },
        ]}
      >
        <View
          style={[
            styles.inputWrapper,
            {
              backgroundColor: isDark ? 'rgba(244,239,230,0.08)' : 'rgba(11,10,7,0.06)',
              borderColor: isDark ? 'rgba(244,239,230,0.12)' : 'rgba(11,10,7,0.12)',
            },
          ]}
        >
          <TextInput
            style={[styles.input, { color: ink }]}
            placeholder="Artist, album, track, mood..."
            placeholderTextColor={isDark ? 'rgba(244,239,230,0.35)' : 'rgba(11,10,7,0.35)'}
            value={query}
            onChangeText={handleSearch}
            returnKeyType="search"
            autoCorrect={false}
            autoCapitalize="none"
            clearButtonMode="while-editing"
          />
        </View>
      </View>

      {/* Results */}
      {results.length === 0 && query.length === 0 && (
        <View style={styles.emptyState}>
          <Text
            style={[
              styles.emptyTitle,
              { color: isDark ? 'rgba(244,239,230,0.35)' : 'rgba(11,10,7,0.35)' },
            ]}
          >
            Try a misspelling, a producer, or a year.
          </Text>
        </View>
      )}

      {results.length === 0 && query.length > 1 && !isSearching && (
        <View style={styles.emptyState}>
          <Text
            style={[
              styles.emptyTitle,
              { color: isDark ? 'rgba(244,239,230,0.35)' : 'rgba(11,10,7,0.35)' },
            ]}
          >
            Nothing here under that name.
          </Text>
        </View>
      )}

      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 120 + insets.bottom }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.trackRow,
              {
                borderBottomColor: isDark ? 'rgba(244,239,230,0.06)' : 'rgba(11,10,7,0.06)',
              },
            ]}
            activeOpacity={0.7}
          >
            <View style={[styles.trackArt, { backgroundColor: colors.bruise }]} />
            <View style={styles.trackInfo}>
              <Text style={[styles.trackTitle, { color: ink }]} numberOfLines={1}>
                {item.title}
              </Text>
              <Text
                style={[
                  styles.trackMeta,
                  { color: isDark ? 'rgba(244,239,230,0.5)' : 'rgba(11,10,7,0.5)' },
                ]}
                numberOfLines={1}
              >
                {item.artist} · {item.album}
              </Text>
            </View>
            <Text
              style={[
                styles.trackDuration,
                { color: isDark ? 'rgba(244,239,230,0.3)' : 'rgba(11,10,7,0.3)' },
              ]}
            >
              {formatDuration(item.durationMs)}
            </Text>
          </TouchableOpacity>
        )}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchBar: {
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[4],
  },
  inputWrapper: {
    borderRadius: 6,
    borderWidth: 1,
    overflow: 'hidden',
  },
  input: {
    fontFamily: 'SohneBuch',
    fontSize: 16,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    height: 46,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing[8],
  },
  emptyTitle: {
    fontFamily: 'EditorialNewItalic',
    fontSize: 22,
    textAlign: 'center',
    lineHeight: 30,
  },
  trackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[5],
    paddingVertical: spacing[3],
    gap: spacing[3],
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  trackArt: {
    width: 44,
    height: 44,
    borderRadius: 3,
  },
  trackInfo: {
    flex: 1,
    gap: 3,
  },
  trackTitle: {
    fontFamily: 'SoehneHalbfett',
    fontSize: 15,
    letterSpacing: -0.1,
  },
  trackMeta: {
    fontFamily: 'SohneBuch',
    fontSize: 12,
  },
  trackDuration: {
    fontFamily: 'FraktionMono',
    fontSize: 11,
  },
});
