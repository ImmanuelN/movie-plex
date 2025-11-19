import React, { useState } from 'react';
import { View, TextInput, StyleSheet, FlatList, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { imdbEndpoints } from '@/api/endpoints';
import movieService from '@/features/movies/movieService';
import useSearchStore from '@/store/searchStore';
import useDebouncedValue from '@/hooks/useDebouncedValue';
import { MovieCard } from '@/components/cards/MovieCard';
import { useTheme } from '@/theme';

export const SearchScreen: React.FC = () => {
  const theme = useTheme();
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query, 250);

  const addToHistory = useSearchStore((s) => s.addToHistory);
  const history = useSearchStore((s) => s.history);
  const clearHistory = useSearchStore((s) => s.clearHistory);

  // Fetch trending/popular titles when no search query
  const { data: trendingData } = useQuery({
    queryKey: ['trending-for-search'],
    queryFn: () => movieService.fetchTrending(),
    staleTime: 1000 * 60 * 10, // 10 mins
    enabled: !debouncedQuery,
  });

  const { data, isSuccess, isError, error } = useQuery({
    queryKey: ['search', debouncedQuery],
    queryFn: async () => {
      return await imdbEndpoints.searchTitles({ query: debouncedQuery });
    },
    enabled: !!debouncedQuery,
    staleTime: 1000 * 60,
  });

  // Add to history only after successful search
  React.useEffect(() => {
    if (isSuccess && debouncedQuery && data?.titles) {
      addToHistory(debouncedQuery);
    }
  }, [isSuccess, debouncedQuery, data, addToHistory]);

  const results = debouncedQuery ? (data?.titles ?? []).filter(Boolean) : (trendingData?.titles ?? []);

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <View style={{ padding: theme.spacing.sm }}>
        <TextInput
          placeholder="Search movies, TV shows, people..."
          placeholderTextColor={theme.colors.muted}
          style={[styles.input, { backgroundColor: theme.colors.surface, color: theme.colors.text }]}
          value={query}
          onChangeText={setQuery}
        />
      </View>

      {!debouncedQuery && query === '' && history.length > 0 && (
        <View style={{ padding: theme.spacing.sm }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ color: theme.colors.muted }}>Recent searches</Text>
            <TouchableOpacity onPress={() => clearHistory()}>
              <Text style={{ color: theme.colors.muted }}>Clear</Text>
            </TouchableOpacity>
          </View>
          <View style={{ marginTop: theme.spacing.sm }}>
            {history.slice(0, 5).map((h, idx) => (
              <TouchableOpacity key={`${h}_${idx}`} onPress={() => setQuery(h)} style={{ paddingVertical: 8 }}>
                <Text style={{ color: theme.colors.text }}>{h}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {!debouncedQuery && query === '' && (
        <View style={{ padding: theme.spacing.sm, marginTop: theme.spacing.sm }}>
          <Text style={[theme.typography.h2, { color: theme.colors.text, marginBottom: theme.spacing.sm }]}>Trending Now</Text>
        </View>
      )}

      <FlatList
        contentContainerStyle={{ padding: theme.spacing.sm }}
        data={results}
        keyExtractor={(item, index) => `${item.id}_${item.type ?? 'unknown'}_${index}`}
        numColumns={3}
        renderItem={({ item }) => (
          <View style={{ flex: 1 / 3 }}>
            <MovieCard title={item} width={120} />
          </View>
        )}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  input: {
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
  },
});

export default SearchScreen;
