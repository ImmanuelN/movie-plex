import React from 'react';
import { View, FlatList, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import useWatchlistStore from '@/store/watchlistStore';
import { useTheme } from '@/theme';
import { MovieCard } from '@/components/cards/MovieCard';

export const WatchlistScreen: React.FC = () => {
  const theme = useTheme();
  const watchlist = useWatchlistStore((s) => s.watchlist);

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <View style={{ padding: theme.spacing.sm }}>
        <Text style={[theme.typography.h2, { color: theme.colors.text }]}>Watchlist</Text>
      </View>
      <FlatList
        contentContainerStyle={{ padding: theme.spacing.sm }}
        data={watchlist}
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

export default WatchlistScreen;
