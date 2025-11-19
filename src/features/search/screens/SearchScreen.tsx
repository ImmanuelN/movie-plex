import React, { useState } from 'react';
import { View, TextInput, StyleSheet, FlatList, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { imdbEndpoints } from '@/api/endpoints';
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

  const { data } = useQuery({
    queryKey: ['search', debouncedQuery],
    queryFn: () => {
      // Record search once debounced value is set
      addToHistory(debouncedQuery);
      return imdbEndpoints.searchTitles({ query: debouncedQuery });
    },
    enabled: !!debouncedQuery,
    staleTime: 1000 * 60,
  });

  const results = (data?.results ?? []).filter(Boolean);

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

          {debouncedQuery === '' && (
            <View style={{ padding: theme.spacing.sm }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ color: theme.colors.muted }}>Recent searches</Text>
                <TouchableOpacity onPress={() => clearHistory()}>
                  <Text style={{ color: theme.colors.muted }}>Clear</Text>
                </TouchableOpacity>
              </View>
              <View style={{ marginTop: theme.spacing.sm }}>
                {history.map((h, idx) => (
                  <TouchableOpacity key={`${h}_${idx}`} onPress={() => setQuery(h)} style={{ paddingVertical: 8 }}>
                    <Text style={{ color: theme.colors.text }}>{h}</Text>
                  </TouchableOpacity>
                ))}
              </View>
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
