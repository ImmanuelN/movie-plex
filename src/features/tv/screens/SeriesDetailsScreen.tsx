import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity } from 'react-native';
import type { Image as ImageType } from '@/api/types';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import Confetti from '@/components/ui/Confetti';
import { useQuery } from '@tanstack/react-query';
import { RouteProp, useRoute } from '@react-navigation/native';
import tvService from '../tvService';
import movieService from '@/features/movies/movieService';
import SimilarTitles from '@/components/ui/SimilarTitles';
import ImageModal from '@/components/ui/ImageModal';
import { useTheme } from '@/theme';
import { AppImage } from '@/components/ui/AppImage';
import { CustomLoader } from '@/components/ui/CustomLoader';
import { CastCard } from '@/components/cards/CastCard';
import useWatchlistStore from '@/store/watchlistStore';
import { useSnackbar } from '@/components/ui/Snackbar';
import { useVideoModal } from '@/components/ui/VideoModal';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, useAnimatedScrollHandler, interpolate, Extrapolate, useDerivedValue, withTiming } from 'react-native-reanimated';

type RouteParams = {
  params: { titleId: string };
};

// Memoized Season Button Component
const SeasonButton: React.FC<{
  seasonNum: number;
  episodeCount?: number;
  isSelected: boolean;
  onPress: (num: number) => void;
  theme: any;
}> = React.memo(({ seasonNum, episodeCount, isSelected, onPress, theme }) => {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  React.useEffect(() => {
    scale.value = withSpring(isSelected ? 1.03 : 1, { damping: 12, stiffness: 450, mass: 0.9 });
  }, [isSelected]);

  return (
    <Animated.View style={[{ marginRight: theme.spacing.sm }, animatedStyle] as any}>
      <TouchableOpacity 
        onPress={() => onPress(seasonNum)}
        onPressIn={() => { scale.value = withSpring(0.98, { damping: 14, stiffness: 700 }); }}
        onPressOut={() => { scale.value = withSpring(isSelected ? 1.03 : 1, { damping: 12, stiffness: 450, mass: 0.9 }); }}
        style={{ 
          padding: theme.spacing.md,
          backgroundColor: isSelected ? theme.colors.accent : theme.colors.card,
          borderRadius: 8
        }}
      >
        <Text style={{ 
          color: isSelected ? '#fff' : theme.colors.text,
          fontWeight: isSelected ? '700' : '400'
        }}>
          Season {seasonNum}
        </Text>
        {episodeCount && (
          <Text style={{ 
            color: isSelected ? '#fff' : theme.colors.muted,
            fontSize: 12,
            marginTop: 4
          }}>
            {episodeCount} episodes
          </Text>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}, (prev, next) => 
  prev.seasonNum === next.seasonNum && 
  prev.isSelected === next.isSelected &&
  prev.episodeCount === next.episodeCount
);

// Memoized Episode Card Component
const EpisodeCard: React.FC<{
  item: any;
  index: number;
  theme: any;
  onImagePress?: (uri: string) => void;
}> = React.memo(({ item, index, theme, onImagePress }) => {
  const episodeNum = item?.episodeNumber ?? index + 1;
  const episodeTitle = item?.primaryTitle || `Episode ${episodeNum}`;
  const episodeSeason = parseInt(String((item as any)?.season ?? item?.seasonNumber ?? ''), 10);
  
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
      {item?.primaryImage?.url && (
        <TouchableOpacity onPress={() => onImagePress?.(item.primaryImage.url)}>
          <AppImage uri={item.primaryImage.url} style={{ width: 140, height: 78 }} />
        </TouchableOpacity>
      )}
      <View style={{ flex: 1, padding: theme.spacing.sm }}>
        {(!isNaN(episodeSeason)) && (
          <Text style={{ color: theme.colors.muted, fontSize: 12, marginBottom: 4 }}>Season {episodeSeason}</Text>
        )}
        <Text style={[theme.typography.body, { color: theme.colors.text, fontWeight: '600' }]} numberOfLines={2}>
          {episodeNum}. {episodeTitle}
        </Text>
        {item?.plot && (
          <Text style={[theme.typography.small, { color: theme.colors.muted, marginTop: 4 }]} numberOfLines={3}>
            {item.plot}
          </Text>
        )}
        {item?.runtimeSeconds && (
          <Text style={{ color: theme.colors.muted, fontSize: 11, marginTop: 4 }}>
            {Math.round(item.runtimeSeconds / 60)} min
          </Text>
        )}
        {item?.rating?.aggregateRating && (
          <Text style={{ color: theme.colors.accent, fontSize: 11, marginTop: 2 }}>
            ⭐ {item.rating.aggregateRating}
          </Text>
        )}
      </View>
    </View>
  );
}, (prev, next) => 
  prev.item?.id === next.item?.id && 
  prev.index === next.index
);

export const SeriesDetailsScreen: React.FC = () => {
  const route = useRoute() as RouteProp<RouteParams, 'params'>;
  const theme = useTheme();
  const { titleId } = route.params;
  
  // SeriesDetailsScreen mounted; debug logs removed

  const [selectedSeason, setSelectedSeason] = useState<number | null>(null);
  
  // Fetch full series details
  const { data: full, isLoading: fullLoading, error: fullError } = useQuery({ 
    queryKey: ['fullTitle', titleId],
    queryFn: () => {
      // Fetching series data for titleId
      return movieService.getFullTitleById(titleId);
    },
    staleTime: 0,
    enabled: !!titleId
  });

  const series = full?.title;
  const credits = full?.credits;
  
  // Series data received; logging removed

  function uniqBy<T>(arr: T[] | undefined, fn: (i: T) => string | number) {
    if (!arr) return [] as T[];
    const map = new Map<string | number, T>();
    arr.forEach((a) => map.set(String(fn(a)), a));
    return Array.from(map.values());
  }

  // Fetch seasons
  const { data: seasons, isLoading: seasonsLoading, error: seasonsError } = useQuery({ 
    queryKey: ['seasons', titleId], 
    queryFn: () => {
      // Fetching seasons
      return tvService.getSeasons(titleId);
    },
    enabled: !!titleId
  });

  // Seasons data received; logging removed

  // Fetch episodes for selected season
  const { data: episodes, isLoading: episodesLoading, error: episodesError } = useQuery({
    queryKey: ['episodes', titleId, selectedSeason],
    queryFn: () => {
      // Fetching episodes for selected season
      return tvService.getEpisodes(titleId, selectedSeason ?? undefined);
    },
    enabled: selectedSeason !== null && !!titleId,
    staleTime: 0 // Always fetch fresh data when season changes
  });

  const displayEpisodes = (episodes?.episodes ?? []).filter((e) => {
    const parsedSeason = parseInt(String((e as any)?.season ?? e?.seasonNumber ?? ''), 10);
    return selectedSeason === null || (!isNaN(parsedSeason) ? parsedSeason === selectedSeason : false);
  });

  // Normalize videos list for rendering (handle API inconsistencies)
  const _rawVideosSource: any = full?.videos;
  const _rawVideos: any[] = Array.isArray(_rawVideosSource?.videos) ? _rawVideosSource.videos : Array.isArray(_rawVideosSource) ? _rawVideosSource : [];
  const videosList = uniqBy(_rawVideos, (v) => (v as any).id);

  // Episodes data received; logging removed

  const toggleWatchlist = useWatchlistStore((s) => s.toggleWatchlist);
  const isInWatchlist = useWatchlistStore((s) => s.isInWatchlist);
  const addRecentlyViewed = useWatchlistStore((s) => s.addRecentlyViewed);
  const snackbar = useSnackbar();
  const videoModal = useVideoModal();
  const navigation = useNavigation<any>();
  const [activeImageIndex, setActiveImageIndex] = React.useState<number | null>(null);

  // Build image gallery: hero image + episode images + gallery images
  const imageUrls = React.useMemo(() => {
    const urls: string[] = [];
    if (series?.primaryImage?.url) urls.push(series.primaryImage.url);
    const episodeImages = displayEpisodes.map((e: any) => e?.primaryImage?.url).filter(Boolean);
    const galleryImages = uniqBy(full?.images?.images, (i) => (i as any).url).map((i: any) => i.url).filter((u: string) => u !== series?.primaryImage?.url && !episodeImages.includes(u));
    return [...urls, ...episodeImages, ...galleryImages];
  }, [series?.primaryImage?.url, displayEpisodes, full?.images]);

  React.useEffect(() => {
    if (series) {
      addRecentlyViewed(series);
    }
  }, [series, addRecentlyViewed]);

  const iconScale = useSharedValue(1);
  const iconAnimatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: withSpring(iconScale.value, { damping: 10, stiffness: 1000, mass: 0.9 }) }] }));
  const [showConfetti, setShowConfetti] = React.useState(false);
  const [confettiOrigin, setConfettiOrigin] = React.useState<{ x: number; y: number } | null>(null);

  const handleSeasonPress = React.useCallback((seasonNum: number) => {
    if (selectedSeason === seasonNum) {
      setSelectedSeason(null);
    } else {
      setSelectedSeason(seasonNum);
    }
  }, [selectedSeason]);

  const scrollY = useSharedValue(0);
  const HEADER_EXPANDED_HEIGHT = 420;
  const HEADER_COLLAPSED_HEIGHT = 120;
  const scrollHandler = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
  });

  const maxDelta = HEADER_EXPANDED_HEIGHT - HEADER_COLLAPSED_HEIGHT;
  const progress = useDerivedValue(() => {
    const p = Math.min(Math.max(scrollY.value / maxDelta, 0), 1);
    return withTiming(p, { duration: 140 });
  });

  const headerAnimatedStyle = useAnimatedStyle(() => {
    const height = HEADER_EXPANDED_HEIGHT - progress.value * maxDelta;
    const opacity = 1 - progress.value * 1;
    return { height, opacity };
  });

  const titleAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: -progress.value * 8 },
      { scale: 1 - progress.value * 0.06 }
    ],
    opacity: 1 - progress.value * 0.2
  }));

  const handleToggle = () => {
    if (!series) return;
    const was = isInWatchlist(series.id);
    toggleWatchlist(series as any);
    if (!was) {
      // add to watchlist -> do confetti
      iconScale.value = 1.25;
      setShowConfetti(true);
      setTimeout(() => (iconScale.value = 1), 200);
      setTimeout(() => setShowConfetti(false), 800);
    } else {
      iconScale.value = 1.1;
      setTimeout(() => (iconScale.value = 1), 100);
    }
    snackbar.show(was ? 'Removed from Watchlist' : 'Added to Watchlist');
  };

  // Show loader while loading initial data
  if (fullLoading) {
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
    // No series data available
    return (
      <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: theme.colors.background, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: theme.colors.text }}>No series data found</Text>
      </SafeAreaView>
    );
  }

  // Rendering series details

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <Animated.ScrollView onScroll={scrollHandler} scrollEventThrottle={16}>
        {/* Hero Image */}
        <Animated.View style={[{ width: '100%' }, headerAnimatedStyle]}>
          <TouchableOpacity onPress={() => setActiveImageIndex(0)}>
            <AppImage uri={series?.primaryImage?.url} style={{ width: '100%', height: '100%' }} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ position: 'absolute', top: 56, left: 16, zIndex: 10 }}>
            <Ionicons name="chevron-back" size={28} color={theme.colors.text} />
          </TouchableOpacity>
        </Animated.View>

        {/* Title and Metadata */}
        <View style={{ padding: theme.spacing.lg }}>
          <Animated.Text style={[theme.typography.h1, { color: theme.colors.text }, titleAnimatedStyle as any]}>{series?.primaryTitle}</Animated.Text>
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

          {/* Watchlist Button - compact */}
          <Animated.View style={[{ marginTop: theme.spacing.lg }]}> 
            <TouchableOpacity
              onPress={handleToggle}
              style={{
                backgroundColor: theme.colors.accent,
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 12,
                alignItems: 'center',
                flexDirection: 'row',
                alignSelf: 'flex-start'
              }}
              onLayout={(e) => {
                const { x, y, width, height } = e.nativeEvent.layout;
                setConfettiOrigin({ x: x + width / 2, y: y + height / 2 });
              }}
            >
              <Animated.View style={[iconAnimatedStyle as any, { marginRight: 8 }] as any}>
                <Ionicons name={isInWatchlist(series.id) ? 'bookmark' : 'bookmark-outline'} size={16} color={'#fff'} />
              </Animated.View>
              <Text style={{ color: '#fff', fontWeight: '700' }}>{isInWatchlist(series.id) ? 'Remove from Watchlist' : 'Add to Watchlist'}</Text>
            </TouchableOpacity>
            <Confetti visible={showConfetti} color="#fff" count={16} origin={confettiOrigin} onComplete={() => setShowConfetti(false)} />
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
              keyExtractor={(item, index) => `season_${item?.seasonNumber ?? index}_${index}`}
              horizontal
              showsHorizontalScrollIndicator={false}
              renderItem={({ item, index }) => {
                // Parse season number - API returns "season" field (string), not "seasonNumber" (number)
                // Sometimes API returns "unknown" or other non-numeric values, fallback to index+1
                const seasonString = (item as any)?.season || item?.seasonNumber;
                const parsedSeason = parseInt(String(seasonString ?? ''), 10);
                const seasonNum = !isNaN(parsedSeason) ? parsedSeason : index + 1;
                // Rendering season: seasonNum
                return (
                  <SeasonButton
                    seasonNum={seasonNum}
                    episodeCount={item?.episodeCount}
                    isSelected={selectedSeason === seasonNum}
                    onPress={handleSeasonPress}
                    theme={theme}
                  />
                );
              }}
            />
          </View>
        ) : null}

        {/* Episodes List */}
        {selectedSeason !== null && (
          <View style={{ padding: theme.spacing.sm }}>
            <Text style={[theme.typography.h2, { color: theme.colors.text, marginBottom: theme.spacing.sm }]}
            >
              Episodes - Season {selectedSeason} ({displayEpisodes.length})
            </Text>
            {episodesLoading ? (
              <View style={{ alignItems: 'center', padding: theme.spacing.lg }}>
                <CustomLoader size={40} />
              </View>
            ) : episodesError ? (
              <Text style={{ color: theme.colors.muted }}>Unable to load episodes</Text>
            ) : episodes?.episodes?.length ? (
              // Ensure we only show episodes matching the selected season - API may return episodes across seasons
              <FlatList
                data={displayEpisodes}
                keyExtractor={(item, index) => `episode_${item?.id ?? 'ep'}_${titleId}_${selectedSeason}_${index}`}
                scrollEnabled={false}
                renderItem={({ item, index }) => {
                  const episodeNum = item?.episodeNumber ?? index + 1;
                  const episodeTitle = item?.primaryTitle || `Episode ${episodeNum}`;
                  const parsedSeason = parseInt(String((item as any)?.season ?? item?.seasonNumber ?? ''), 10);
                  const seasonLabel = !isNaN(parsedSeason) ? parsedSeason : undefined;
                  // Rendering episode: episodeTitle, seasonNum: seasonLabel, episodeNum: episodeNum
                  return <EpisodeCard item={item} index={index} theme={theme} onImagePress={(u) => {
                    const imgIndex = imageUrls.findIndex(url => url === u);
                    setActiveImageIndex(imgIndex >= 0 ? imgIndex : 0);
                  }} />;
                }}
                removeClippedSubviews={true}
                maxToRenderPerBatch={10}
                windowSize={5}
                initialNumToRender={10}
              />
            ) : (
              <Text style={{ color: theme.colors.muted }}>No episodes found for this season</Text>
            )}
          </View>
        )}

        {/* Images Section */}
        {uniqBy(full?.images?.images, (i) => (i as any).url)?.length ? (
          <View style={{ padding: theme.spacing.sm }}>
            <Text style={[theme.typography.h2, { color: theme.colors.text }]}>Images</Text>
            <FlatList
              horizontal
              data={uniqBy(full?.images?.images, (i) => (i as any).url)}
              keyExtractor={(img: ImageType, idx: number) => `${img.url}_${idx}`}
              renderItem={({ item, index }) => {
                const galleryIndex = imageUrls.findIndex(url => url === item.url);
                return (
                  <View style={{ marginRight: theme.spacing.sm }}>
                    <TouchableOpacity onPress={() => setActiveImageIndex(galleryIndex >= 0 ? galleryIndex : 0)}>
                      <AppImage uri={item.url} style={{ width: 140, height: 90, borderRadius: 8 }} />
                    </TouchableOpacity>
                  </View>
                );
              }}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingTop: theme.spacing.sm }}
            />
          </View>
        ) : null}

        {/* Videos Section */}
        {videosList?.length ? (
          <View style={{ padding: theme.spacing.sm }}>
            <Text style={[theme.typography.h2, { color: theme.colors.text }]}>Trailers & Clips</Text>
            <FlatList
              horizontal
              data={videosList}
              keyExtractor={(v: any, idx: number) => `${v.id || idx}_${idx}`}
              renderItem={({ item }) => (
                <TouchableOpacity onPress={() => videoModal.open(`https://www.imdb.com/video/${item.id}`, item.name)} style={{ marginRight: theme.spacing.sm, width: 220 }}>
                  <AppImage uri={item.primaryImage?.url} style={{ width: 220, height: 124, borderRadius: 8 }} />
                  <Text style={{ color: theme.colors.text, marginTop: 4 }} numberOfLines={2}>{item.name}</Text>
                </TouchableOpacity>
              )}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingTop: theme.spacing.sm }}
            />
          </View>
        ) : null}

        {/* Cast Section */}
        {uniqBy(credits?.credits ?? [], (c) => (c as any).name.id).length ? (
          <View style={{ padding: theme.spacing.sm, marginBottom: theme.spacing.xl }}>
            <Text style={[theme.typography.h2, { color: theme.colors.text }]}>Cast</Text>
            <Animated.FlatList
              data={uniqBy(credits?.credits ?? [], (c) => (c as any).name.id)}
              horizontal
              keyExtractor={(i, index) => `${i.name.id}_${index}`}
              renderItem={({ item }) => <CastCard credit={item} />}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingTop: theme.spacing.sm }}
            />
          </View>
        ) : null}

        {/* More like this */}
        {series?.genres?.[0] ? (
          <View style={{ padding: theme.spacing.sm, marginTop: theme.spacing.lg }}>
            <Text style={[theme.typography.h2, { color: theme.colors.text }]}>More like this</Text>
            <SimilarTitles genre={series.genres[0]} type="tvSeries" onItemPress={(id: string, type?: string) => navigation.navigate(type === 'MOVIE' ? 'MovieDetails' : 'SeriesDetails', { titleId: id } as any)} />
          </View>
        ) : null}

        {/* Image Modal */}
        <ImageModal visible={activeImageIndex !== null} images={imageUrls} initialIndex={activeImageIndex ?? 0} onClose={() => setActiveImageIndex(null)} title={series?.primaryTitle ?? undefined} />
      </Animated.ScrollView>
    </SafeAreaView>
  );
};

export default SeriesDetailsScreen;
