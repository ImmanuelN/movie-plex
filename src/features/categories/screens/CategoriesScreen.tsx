import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { useTheme } from '@/theme';
import movieService from '@/features/movies/movieService';
import { AppImage } from '@/components/ui/AppImage';
import { CustomLoader } from '@/components/ui/CustomLoader';

const GENRES = [
  'Action', 'Adventure', 'Animation', 'Comedy', 'Crime', 'Documentary',
  'Drama', 'Family', 'Fantasy', 'History', 'Horror', 'Music',
  'Mystery', 'Romance', 'Science Fiction', 'Thriller', 'War', 'Western'
];

type RouteParams = {
  params: {
    selectedGenre?: string;
  };
};

export const CategoriesScreen: React.FC = () => {
  const theme = useTheme();
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProp<RouteParams, 'params'>>();
  const initialGenre = route.params?.selectedGenre || 'Action';
  const [selectedGenre, setSelectedGenre] = useState<string>(initialGenre);
  const [selectedType, setSelectedType] = useState<'movie' | 'tvSeries'>('movie');

  // Update selected genre when route param changes
  React.useEffect(() => {
    if (route.params?.selectedGenre && route.params.selectedGenre !== selectedGenre) {
      setSelectedGenre(route.params.selectedGenre);
    }
  }, [route.params?.selectedGenre]);

  const { data, isLoading } = useQuery({
    queryKey: ['genre-titles', selectedGenre, selectedType],
    queryFn: () => movieService.fetchTitlesByGenre(selectedGenre, selectedType),
    staleTime: 1000 * 60 * 10, // 10 mins
  });

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <View style={{ padding: theme.spacing.lg }}>
        <Text style={[theme.typography.h1, { color: theme.colors.text }]}>Categories</Text>
      </View>

      {/* Type Toggle */}
      <View style={{ flexDirection: 'row', paddingHorizontal: theme.spacing.lg, marginBottom: theme.spacing.md }}>
        <TouchableOpacity
          onPress={() => setSelectedType('movie')}
          style={{
            flex: 1,
            paddingVertical: 10,
            backgroundColor: selectedType === 'movie' ? theme.colors.accent : theme.colors.card,
            borderRadius: 8,
            marginRight: 8,
            alignItems: 'center',
          }}
        >
          <Text style={{ color: selectedType === 'movie' ? '#fff' : theme.colors.text, fontWeight: '600' }}>Movies</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setSelectedType('tvSeries')}
          style={{
            flex: 1,
            paddingVertical: 10,
            backgroundColor: selectedType === 'tvSeries' ? theme.colors.accent : theme.colors.card,
            borderRadius: 8,
            alignItems: 'center',
          }}
        >
          <Text style={{ color: selectedType === 'tvSeries' ? '#fff' : theme.colors.text, fontWeight: '600' }}>TV Series</Text>
        </TouchableOpacity>
      </View>

      {/* Genre Pills */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false} 
        style={{ paddingLeft: theme.spacing.lg, marginBottom: theme.spacing.md, maxHeight: 50, flexGrow: 0 }}
        contentContainerStyle={{ alignItems: 'center' }}
      >
        {GENRES.map((genre) => (
          <TouchableOpacity
            key={genre}
            onPress={() => setSelectedGenre(genre)}
            style={{
              paddingHorizontal: 16,
              paddingVertical: 8,
              backgroundColor: selectedGenre === genre ? theme.colors.accent : theme.colors.card,
              borderRadius: 20,
              marginRight: 8,
            }}
          >
            <Text style={{ color: selectedGenre === genre ? '#fff' : theme.colors.text, fontWeight: selectedGenre === genre ? '600' : '400' }}>
              {genre}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Results */}
      <View style={{ flex: 1 }}>
        {isLoading ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <CustomLoader size={60} />
          </View>
        ) : (
          <FlatList
            data={data?.titles ?? []}
            numColumns={2}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ padding: theme.spacing.lg }}
            ListEmptyComponent={
              <View style={{ alignItems: 'center', paddingTop: 40 }}>
                <Text style={{ color: theme.colors.muted }}>No titles found for this genre</Text>
              </View>
            }
            renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => navigation.navigate(String(item.type).toUpperCase() === 'MOVIE' ? 'MovieDetails' : 'SeriesDetails', { titleId: item.id })}
              style={{ width: '48%', marginRight: '4%', marginBottom: 16 }}
            >
              <AppImage uri={item.primaryImage?.url} style={{ width: '100%', height: 250, borderRadius: 8 }} />
              <Text style={{ color: theme.colors.text, marginTop: 6 }} numberOfLines={2}>{item.primaryTitle}</Text>
              {item.startYear && (
                <Text style={{ color: theme.colors.muted, fontSize: 12 }}>{item.startYear}</Text>
              )}
            </TouchableOpacity>
          )}
        />
        )}
      </View>
    </SafeAreaView>
  );
};

export default CategoriesScreen;
