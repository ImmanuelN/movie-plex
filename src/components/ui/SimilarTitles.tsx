import React from 'react';
import { View, Text, FlatList, TouchableOpacity } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import movieService from '@/features/movies/movieService';
import { AppImage } from './AppImage';
import { useTheme } from '@/theme';

type Props = {
  genre: string;
  type?: 'movie' | 'tvSeries';
  onItemPress?: (id: string, type?: string) => void;
};

export const SimilarTitles: React.FC<Props> = ({ genre, type, onItemPress }) => {
  const theme = useTheme();
  const { data, isLoading } = useQuery({
    queryKey: ['titles-by-genre', genre, type],
    queryFn: () => movieService.fetchTitlesByGenre(genre, type),
    staleTime: 1000 * 60 * 10, // 10 mins
  });

  const items = data?.titles ?? [];

  if (!items.length) return null;

  return (
    <FlatList
      horizontal
      data={items}
      keyExtractor={(i) => i.id}
      renderItem={({ item }) => (
        <TouchableOpacity onPress={() => onItemPress?.(item.id, item.type)} style={{ marginRight: 12 }}>
          <AppImage uri={item.primaryImage?.url} style={{ width: 140, height: 210, borderRadius: 8 }} />
          <Text style={{ color: theme.colors.text, marginTop: 6 }}>{item.primaryTitle}</Text>
        </TouchableOpacity>
      )}
      showsHorizontalScrollIndicator={false}
    />
  );
};

export default SimilarTitles;
