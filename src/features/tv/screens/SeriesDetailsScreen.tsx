import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { RouteProp, useRoute } from '@react-navigation/native';
import tvService from '../tvService';
import movieService from '@/features/movies/movieService';
import { useTheme } from '@/theme';
import { AppImage } from '@/components/ui/AppImage';
import { CustomLoader } from '@/components/ui/CustomLoader';
import useWatchlistStore from '@/store/watchlistStore';
import { useSnackbar } from '@/components/ui/Snackbar';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, useAnimatedScrollHandler, interpolate, Extrapolate } from 'react-native-reanimated';

type RouteParams = {
  params: { titleId: string };
};

export const SeriesDetailsScreen: React.FC = () => {
  const route = useRoute() as RouteProp<RouteParams, 'params'>;
  const theme = useTheme();
  const { titleId } = route.params;
  
  console.log('📺 SeriesDetailsScreen mounted with titleId:', titleId);
  console.log('📺 Route params:', route.params);

  const [selectedSeason, setSelectedSeason] = useState<number | null>(null);
  
  // Fetch full series details
  const { data: full, isLoading: fullLoading, error: fullError } = useQuery({ 
    queryKey: ['fullTitle', titleId],
    queryFn: () => {
      console.log('📺 Fetching series data for titleId:', titleId);
      return movieService.getFullTitleById(titleId);
    },
    staleTime: 0,
    enabled: !!titleId
  });

  const series = full?.title;
  
  console.log('📺 Series data:', {
    hasData: !!series,
    title: series?.primaryTitle || 'No title yet',
    type: series?.type
  });

  // Fetch seasons
  const { data: seasons, isLoading: seasonsLoading, error: seasonsError } = useQuery({ 
    queryKey: ['seasons', titleId], 
    queryFn: () => {
      console.log('📺 Fetching seasons for titleId:', titleId);
      return tvService.getSeasons(titleId);
    },
    enabled: !!titleId
  });

  console.log('📺 Seasons data:', {
    count: seasons?.seasons?.length || 0,
    seasons: seasons?.seasons?.map(s => s.seasonNumber) || []
  });

  // Fetch episodes for selected season
  const { data: episodes, isLoading: episodesLoading, error: episodesError } = useQuery({
    queryKey: ['episodes', titleId, selectedSeason],
    queryFn: () => {
      console.log('📺 Fetching episodes for titleId:', titleId, 'season:', selectedSeason);
      return tvService.getEpisodes(titleId, selectedSeason ?? undefined);
    },
    enabled: selectedSeason !== null && !!titleId,
  });

  console.log('📺 Episodes data:', {
    selectedSeason,
    count: episodes?.episodes?.length || 0,
    isLoading: episodesLoading
  });

  const toggleWatchlist = useWatchlistStore((s) => s.toggleWatchlist);
  const isInWatchlist = useWatchlistStore((s) => s.isInWatchlist);
  const addRecentlyViewed = useWatchlistStore((s) => s.addRecentlyViewed);
  const snackbar = useSnackbar();

  React.useEffect(() => {
    if (series) {
      console.log('📺 Adding to recently viewed:', series.primaryTitle);
      addRecentlyViewed(series);
    }
  }, [series, addRecentlyViewed]);

  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: withSpring(scale.value) }] }));

  const scrollY = useSharedValue(0);
  const HEADER_EXPANDED_HEIGHT = 420;
  const HEADER_COLLAPSED_HEIGHT = 120;
  const scrollHandler = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
  });

  const headerAnimatedStyle = useAnimatedStyle(() => {
    const height = interpolate(
      scrollY.value,
      [0, HEADER_EXPANDED_HEIGHT - HEADER_COLLAPSED_HEIGHT],
      [HEADER_EXPANDED_HEIGHT, HEADER_COLLAPSED_HEIGHT],
      Extrapolate.CLAMP
    );
    const opacity = interpolate(scrollY.value, [0, 120], [1, 0], Extrapolate.CLAMP);
    return { height, opacity };
  });

  const handleToggle = () => {
    if (!series) return;
    scale.value = 1.15;
    setTimeout(() => (scale.value = 1), 120);
    const was = isInWatchlist(series.id);
    toggleWatchlist(series as any);
    snackbar.show(was ? 'Removed from Watchlist' : 'Added to Watchlist');
  };

  // Show loader while loading initial data
  if (fullLoading) {
    console.log('📺 Showing loader...');
    return (
      <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: theme.colors.background, justifyContent: 'center', alignItems: 'center' }}>
        <CustomLoader size={80} />
      </SafeAreaView>
    );
  }

  // Show error if any
  if (fullError) {
    console.error('📺 Error loading series:', fullError);
    return (
      <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: theme.colors.background, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
        <Text style={{ color: theme.colors.text, textAlign: 'center' }}>Error loading series details</Text>
        <Text style={{ color: theme.colors.muted, marginTop: 10, textAlign: 'center' }}>{String(fullError)}</Text>
      </SafeAreaView>
    );
  }

  // Show no data message
  if (!series) {
    console.log('📺 No series data available');
    return (
      <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: theme.colors.background, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: theme.colors.text }}>No series data found</Text>
      </SafeAreaView>
    );
  }

  console.log('📺 Rendering series details for:', series.primaryTitle);

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <Animated.ScrollView onScroll={scrollHandler} scrollEventThrottle={16}>
        {/* Hero Image */}
        <Animated.View style={[{ width: '100%' }, headerAnimatedStyle]}>
          <AppImage uri={series?.primaryImage?.url} style={{ width: '100%', height: '100%' }} />
        </Animated.View>

        {/* Title and Metadata */}
        <View style={{ padding: theme.spacing.lg }}>
          <Text style={[theme.typography.h1, { color: theme.colors.text }]}>{series?.primaryTitle}</Text>
          <View style={{ flexDirection: 'row', marginTop: theme.spacing.sm, alignItems: 'center' }}>
            {!!series?.rating?.aggregateRating && (
              <Text style={{ color: theme.colors.accent, marginRight: theme.spacing.sm }}>⭐ {series.rating.aggregateRating}</Text>
            )}
            {!!series?.startYear && (
              <Text style={{ color: theme.colors.muted, marginRight: theme.spacing.sm }}>
                {series.startYear}{series.endYear ? ` - ${series.endYear}` : ' - Present'}
              </Text>
            )}
            {!!series?.genres?.length && (
              <Text style={{ color: theme.colors.muted }}>{series.genres.slice(0, 3).join(', ')}</Text>
            )}
          </View>
          <Text style={[theme.typography.body, { color: theme.colors.muted, marginTop: theme.spacing.sm }]}>{series?.plot}</Text>

          {/* Watchlist Button */}
          <Animated.View style={[{ marginTop: theme.spacing.lg }, animatedStyle]}>
            <TouchableOpacity onPress={handleToggle} style={{ backgroundColor: theme.colors.accent, padding: 12, borderRadius: 12, alignItems: 'center' }}>
              <Text style={{ color: '#fff', fontWeight: '700' }}>
                {isInWatchlist(series.id) ? 'Remove from Watchlist' : 'Add to Watchlist'}
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </View>

        {/* Seasons Selector */}
        {seasonsLoading ? (
          <View style={{ padding: theme.spacing.lg, alignItems: 'center' }}>
            <CustomLoader size={40} />
          </View>
        ) : seasonsError ? (
          <View style={{ padding: theme.spacing.lg }}>
            <Text style={{ color: theme.colors.muted }}>Unable to load seasons</Text>
          </View>
        ) : seasons?.seasons?.length ? (
          <View style={{ padding: theme.spacing.sm }}>
            <Text style={[theme.typography.h2, { color: theme.colors.text, marginBottom: theme.spacing.sm }]}>Seasons</Text>
            <FlatList
              data={seasons.seasons}
              keyExtractor={(item, index) => `season_${item.seasonNumber ?? 'unknown'}_${index}`}
              horizontal
              showsHorizontalScrollIndicator={false}
              renderItem={({ item, index }) => {
                console.log('📺 Rendering season:', item.seasonNumber, 'index:', index);
                return (
                  <TouchableOpacity 
                    onPress={() => {
                      console.log('📺 Selected season:', item.seasonNumber);
                      setSelectedSeason(item.seasonNumber);
                    }}
                    style={{ 
                      marginRight: theme.spacing.sm,
                      padding: theme.spacing.md,
                      backgroundColor: selectedSeason === item.seasonNumber ? theme.colors.accent : theme.colors.card,
                      borderRadius: 8
                    }}
                  >
                    <Text style={{ 
                      color: selectedSeason === item.seasonNumber ? '#fff' : theme.colors.text,
                      fontWeight: selectedSeason === item.seasonNumber ? '700' : '400'
                    }}>
                      Season {item.seasonNumber}
                    </Text>
                  </TouchableOpacity>
                );
              }}
            />
          </View>
        ) : null}

        {/* Episodes List */}
        {selectedSeason !== null && (
          <View style={{ padding: theme.spacing.sm }}>
            <Text style={[theme.typography.h2, { color: theme.colors.text, marginBottom: theme.spacing.sm }]}>
              Episodes - Season {selectedSeason}
            </Text>
            {episodesLoading ? (
              <View style={{ alignItems: 'center', padding: theme.spacing.lg }}>
                <CustomLoader size={40} />
              </View>
            ) : episodesError ? (
              <Text style={{ color: theme.colors.muted }}>Unable to load episodes</Text>
            ) : episodes?.episodes?.length ? (
              <FlatList
                data={episodes.episodes}
                keyExtractor={(item, index) => `episode_${item.id ?? 'unknown'}_${titleId}_${selectedSeason}_${index}`}
                scrollEnabled={false}
                renderItem={({ item, index }) => {
                  console.log('📺 Rendering episode:', item.primaryTitle, 'index:', index);
                  return (
                    <View 
                      style={{ 
                        marginBottom: theme.spacing.md, 
                        flexDirection: 'row',
                        backgroundColor: theme.colors.card,
                        borderRadius: 8,
                        overflow: 'hidden'
                      }}
                    >
                      <AppImage uri={item.primaryImage?.url} style={{ width: 140, height: 78 }} />
                      <View style={{ flex: 1, padding: theme.spacing.sm }}>
                        <Text style={[theme.typography.body, { color: theme.colors.text, fontWeight: '600' }]} numberOfLines={2}>
                          {index + 1}. {item.primaryTitle}
                        </Text>
                        {item.plot && (
                          <Text style={[theme.typography.small, { color: theme.colors.muted, marginTop: 4 }]} numberOfLines={3}>
                            {item.plot}
                          </Text>
                        )}
                      </View>
                    </View>
                  );
                }}
              />
            ) : (
              <Text style={{ color: theme.colors.muted }}>No episodes found for this season</Text>
            )}
          </View>
        )}
      </Animated.ScrollView>
    </SafeAreaView>
  );
};

export default SeriesDetailsScreen;
