import React from 'react';
import { View, FlatList, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import useWatchlistStore from '@/store/watchlistStore';
import { useTheme } from '@/theme';
import { MovieCard } from '@/components/cards/MovieCard';

export const RecentScreen: React.FC = () => {
  const theme = useTheme();
  const recentlyViewed = useWatchlistStore((s) => s.recentlyViewed);

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <View style={{ padding: theme.spacing.sm }}>
        <Text style={[theme.typography.h2, { color: theme.colors.text }]}>Recently Viewed</Text>
      </View>
      <FlatList
        contentContainerStyle={{ padding: theme.spacing.sm }}
        data={recentlyViewed}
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

export default RecentScreen;
