import React from 'react';
import { View, Text, FlatList, Linking } from 'react-native';
import type { Image as ImageType } from '@/api/types';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { RouteProp, useRoute } from '@react-navigation/native';
import movieService from '../movieService';
import useWatchlistStore from '@/store/watchlistStore';
import { Ionicons } from '@expo/vector-icons';
import { TouchableOpacity } from 'react-native';
import { useVideoModal } from '@/components/ui/VideoModal';
import { useSnackbar } from '@/components/ui/Snackbar';
import SimilarTitles from '@/components/ui/SimilarTitles';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, useAnimatedScrollHandler, interpolate, Extrapolate, useDerivedValue, withTiming } from 'react-native-reanimated';
import { CastCard } from '@/components/cards/CastCard';
import { useTheme } from '@/theme';
import { AppImage } from '@/components/ui/AppImage';
import ImageModal from '@/components/ui/ImageModal';
import { CustomLoader } from '@/components/ui/CustomLoader';
import Confetti from '@/components/ui/Confetti';

type RouteParams = {
  params: {
    titleId: string;
  };
};

export const MovieDetailsScreen: React.FC = () => {
  const theme = useTheme();
  const route = useRoute() as RouteProp<RouteParams, 'params'>;
  const { titleId } = route.params;

  const { data: full, isLoading: fullLoading, error } = useQuery({ 
    queryKey: ['fullTitle', titleId],
    queryFn: () => movieService.getFullTitleById(titleId),
    staleTime: 0,
    enabled: !!titleId
  });

  const title = full?.title;
  const credits = full?.credits;
  
  // addToWatchlist retained for compatibility but not used; use toggleWatchlist instead
  const toggleWatchlist = useWatchlistStore((s) => s.toggleWatchlist);
  const isInWatchlist = useWatchlistStore((s) => s.isInWatchlist);
  const addRecentlyViewed = useWatchlistStore((s) => s.addRecentlyViewed);
  React.useEffect(() => {
    if (title) addRecentlyViewed(title);
  }, [title, addRecentlyViewed]);

  function uniqBy<T>(arr: T[] | undefined, fn: (i: T) => string | number) {
    if (!arr) return [] as T[];
    const map = new Map<string | number, T>();
    arr.forEach((a) => map.set(String(fn(a)), a));
    return Array.from(map.values());
  }

  // Normalize videos list for rendering (handle API inconsistencies)
  const _rawVideosSource: any = full?.videos;
  const _rawVideos: any[] = Array.isArray(_rawVideosSource?.videos)
    ? _rawVideosSource.videos
    : Array.isArray(_rawVideosSource)
    ? _rawVideosSource
    : [];
  const videosList = uniqBy(_rawVideos, (v) => (v as any).id);

  const iconScale = useSharedValue(1);
  const iconAnimatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: withSpring(iconScale.value, { damping: 10, stiffness: 1000, mass: 0.9 }) }] }));
  const [showConfetti, setShowConfetti] = React.useState(false);
  const [confettiOrigin, setConfettiOrigin] = React.useState<{ x: number; y: number } | null>(null);
  const [activeImageIndex, setActiveImageIndex] = React.useState<number | null>(null);

  // Build image gallery: hero image + all other images
  const imageUrls = React.useMemo(() => {
    const urls: string[] = [];
    if (title?.primaryImage?.url) urls.push(title.primaryImage.url);
    const otherImages = uniqBy(full?.images?.images, (i) => (i as any).url).map((i: any) => i.url).filter((u: string) => u !== title?.primaryImage?.url);
    return [...urls, ...otherImages];
  }, [title?.primaryImage?.url, full?.images]);

  const scrollY = useSharedValue(0);
  const HEADER_EXPANDED_HEIGHT = 420;
  const HEADER_COLLAPSED_HEIGHT = 120;
  const scrollHandler = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
  });

  const maxDelta = HEADER_EXPANDED_HEIGHT - HEADER_COLLAPSED_HEIGHT;
  const progress = useDerivedValue(() => {
    const p = Math.min(Math.max(scrollY.value / maxDelta, 0), 1);
    return withTiming(p, { duration: 140 }); // shorter, snappy timing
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

  const snackbar = useSnackbar();
  const videoModal = useVideoModal();
  const navigation = useNavigation<any>();

  const handleToggle = () => {
    if (!title) return;
    const was = isInWatchlist(title.id);
    toggleWatchlist(title as any);
    if (!was) {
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

  if (fullLoading) {
    return (
      <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: theme.colors.background, justifyContent: 'center', alignItems: 'center' }}>
        <CustomLoader size={80} />
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: theme.colors.background, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
        <Text style={{ color: theme.colors.text, textAlign: 'center' }}>Error loading movie details</Text>
        <Text style={{ color: theme.colors.muted, marginTop: 10, textAlign: 'center' }}>{String(error)}</Text>
      </SafeAreaView>
    );
  }

  if (!title) {
    return (
      <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: theme.colors.background, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: theme.colors.text }}>No movie data found</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <Animated.ScrollView onScroll={scrollHandler} scrollEventThrottle={16}>
        <Animated.View style={[{ width: '100%' }, headerAnimatedStyle]}>
          <TouchableOpacity onPress={() => setActiveImageIndex(0)}>
            <AppImage uri={title?.primaryImage?.url} style={{ width: '100%', height: '100%' }} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ position: 'absolute', top: 56, left: 16, zIndex: 10 }}>
            <Ionicons name="chevron-back" size={28} color={theme.colors.text} />
          </TouchableOpacity>
        </Animated.View>
        <View style={{ padding: theme.spacing.lg }}>
          <Animated.Text style={[theme.typography.h1, { color: theme.colors.text }, titleAnimatedStyle as any]}>{title?.primaryTitle}</Animated.Text>
          <View style={{ flexDirection: 'row', marginTop: theme.spacing.sm, alignItems: 'center' }}>
              {!!title?.rating?.aggregateRating && (
                <Text style={{ color: theme.colors.accent, marginRight: theme.spacing.sm }}>⭐ {title.rating.aggregateRating}</Text>
              )}
              {!!title?.runtimeSeconds && (
                <Text style={{ color: theme.colors.muted, marginRight: theme.spacing.sm }}>{Math.round((title.runtimeSeconds ?? 0) / 60)}m</Text>
              )}
              {!!title?.startYear && (
                <Text style={{ color: theme.colors.muted, marginRight: theme.spacing.sm }}>{title.startYear}</Text>
              )}
              {!!title?.genres?.length && (
                <Text style={{ color: theme.colors.muted }}>{title.genres.join(', ')}</Text>
              )}
            </View>
            <Text style={[theme.typography.body, { color: theme.colors.muted, marginTop: theme.spacing.sm }]}>{title?.plot}</Text>
            {full?.boxOffice?.gross?.amount ? (
              <View style={{ marginTop: theme.spacing.md }}>
                <Text style={[theme.typography.h2, { color: theme.colors.text }]}>Box Office</Text>
                <Text style={{ color: theme.colors.muted }}>{`${full.boxOffice.gross.amount} ${full.boxOffice.gross.currency}`}</Text>
                {!!full.boxOffice.budget?.amount && (
                  <Text style={{ color: theme.colors.muted, marginTop: theme.spacing.sm }}>{`Budget: ${full.boxOffice.budget.amount} ${full.boxOffice.budget.currency}`}</Text>
                )}
              </View>
            ) : null}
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
                <Ionicons name={isInWatchlist(title?.id ?? '') ? 'bookmark' : 'bookmark-outline'} size={16} color={'#fff'} />
              </Animated.View>
              <Text style={{ color: '#fff', fontWeight: '700' }}>{title ? (isInWatchlist(title?.id ?? '') ? 'Remove from Watchlist' : 'Add to Watchlist') : 'Add to Watchlist'}</Text>
            </TouchableOpacity>
            <Confetti visible={showConfetti} color="#fff" count={12} origin={confettiOrigin} onComplete={() => setShowConfetti(false)} />
          </Animated.View>
        </View>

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

        {videosList?.length ? (
          <View style={{ padding: theme.spacing.sm }}>
            <Text style={[theme.typography.h2, { color: theme.colors.text }]}>Trailers & Clips</Text>
            <FlatList
              horizontal
              data={videosList}
              keyExtractor={(v: any, idx: number) => `${v.id}_${idx}`}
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

        {uniqBy(credits?.credits ?? [], (c) => (c as any).name.id).length ? (
          <View style={{ padding: theme.spacing.sm }}>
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
        {title?.genres?.[0] ? (
          <View style={{ padding: theme.spacing.sm, marginTop: theme.spacing.lg }}>
            <Text style={[theme.typography.h2, { color: theme.colors.text }]}>More like this</Text>
            <SimilarTitles genre={title.genres[0]} type="movie" onItemPress={(id: string, type?: string) => {
              const t = String((type ?? '').toUpperCase());
              navigation.navigate(t === 'MOVIE' ? 'MovieDetails' : 'SeriesDetails', { titleId: id } as any);
            }} />
          </View>
        ) : null}
      </Animated.ScrollView>
      {/* Snackbar is handled globally by SnackbarProvider */}
      <ImageModal visible={activeImageIndex !== null} images={imageUrls} initialIndex={activeImageIndex ?? 0} onClose={() => setActiveImageIndex(null)} title={title?.primaryTitle ?? undefined} />
    </SafeAreaView>
  );
};

export default MovieDetailsScreen;
