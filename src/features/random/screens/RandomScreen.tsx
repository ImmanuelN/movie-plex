import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { useTheme } from '@/theme';
import movieService from '@/features/movies/movieService';
import { AppImage } from '@/components/ui/AppImage';
import { Ionicons } from '@expo/vector-icons';
import type { CompositeNavigationProp } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

export const RandomScreen: React.FC = () => {
  const theme = useTheme();
  const navigation = useNavigation<any>();
  const [selectedType, setSelectedType] = useState<'movie' | 'tvSeries'>('movie');
  const [refreshKey, setRefreshKey] = useState(0);

  const { data, isLoading } = useQuery({
    queryKey: ['random-titles', selectedType, refreshKey],
    queryFn: async () => {
      const response = selectedType === 'movie' 
        ? await movieService.fetchTopMovies()
        : await movieService.fetchTopTV();
      
      // Pick a random title from the results
      const titles = response?.titles ?? [];
      if (titles.length === 0) return null;
      const randomIndex = Math.floor(Math.random() * titles.length);
      return titles[randomIndex];
    },
    staleTime: 0, // Always fetch fresh
  });

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  const handleNavigate = () => {
    if (!data) return;
    const screenName = data.type === 'movie' ? 'MovieDetails' : 'SeriesDetails';
    // Navigate to Home tab first, then to the detail screen
    navigation.navigate('Home', {
      screen: screenName,
      params: { titleId: data.id }
    });
  };

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <View style={{ padding: theme.spacing.lg }}>
        <Text style={[theme.typography.h1, { color: theme.colors.text }]}>Random Suggestion</Text>
        <Text style={{ color: theme.colors.muted, marginTop: 8 }}>Discover something new</Text>
      </View>

      {/* Type Toggle with Random Button */}
      <View style={{ flexDirection: 'row', paddingHorizontal: theme.spacing.lg, marginBottom: theme.spacing.lg, alignItems: 'center' }}>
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
            marginRight: 8,
            alignItems: 'center',
          }}
        >
          <Text style={{ color: selectedType === 'tvSeries' ? '#fff' : theme.colors.text, fontWeight: '600' }}>TV Series</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleRefresh}
          style={{
            paddingVertical: 10,
            paddingHorizontal: 16,
            backgroundColor: theme.colors.accent,
            borderRadius: 8,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name="shuffle" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Random Title Display */}
      {isLoading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={theme.colors.accent} />
        </View>
      ) : data ? (
        <View style={{ flex: 1, padding: theme.spacing.lg, alignItems: 'center' }}>
          <TouchableOpacity onPress={handleNavigate} style={{ alignItems: 'center', width: '100%' }}>
            <AppImage uri={data.primaryImage?.url} style={{ width: 280, height: 420, borderRadius: 12 }} />
            <Text style={[theme.typography.h2, { color: theme.colors.text, marginTop: 16, textAlign: 'center' }]}>
              {data.primaryTitle}
            </Text>
            {data.startYear && (
              <Text style={{ color: theme.colors.muted, marginTop: 4 }}>{data.startYear}</Text>
            )}
            {data.rating?.aggregateRating && (
              <Text style={{ color: theme.colors.accent, marginTop: 8 }}>⭐ {data.rating.aggregateRating}</Text>
            )}
            {data.plot && (
              <Text style={{ color: theme.colors.muted, marginTop: 12, textAlign: 'center', paddingHorizontal: 16 }} numberOfLines={4}>
                {data.plot}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      ) : (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ color: theme.colors.muted }}>No titles available</Text>
        </View>
      )}
    </SafeAreaView>
  );
};

export default RandomScreen;
