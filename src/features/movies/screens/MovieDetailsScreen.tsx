import React from 'react';
import { View, Text, FlatList } from 'react-native';
import type { Image as ImageType } from '@/api/types';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { RouteProp, useRoute } from '@react-navigation/native';
import movieService from '../movieService';
import useWatchlistStore from '@/store/watchlistStore';
import { TouchableOpacity } from 'react-native';
import { useVideoModal } from '@/components/ui/VideoModal';
import { useSnackbar } from '@/components/ui/Snackbar';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, useAnimatedScrollHandler, interpolate, Extrapolate } from 'react-native-reanimated';
import { CastCard } from '@/components/cards/CastCard';
import { useTheme } from '@/theme';
import { AppImage } from '@/components/ui/AppImage';
import { CustomLoader } from '@/components/ui/CustomLoader';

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

  const snackbar = useSnackbar();
  const videoModal = useVideoModal();

  const handleToggle = () => {
    if (!title) return;
    scale.value = 1.15;
    setTimeout(() => (scale.value = 1), 120);
    const was = isInWatchlist(title.id);
    toggleWatchlist(title as any);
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
          <AppImage uri={title?.primaryImage?.url} style={{ width: '100%', height: '100%' }} />
        </Animated.View>
        <View style={{ padding: theme.spacing.lg }}>
          <Text style={[theme.typography.h1, { color: theme.colors.text }]}>{title?.primaryTitle}</Text>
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
          <Animated.View style={[{ marginTop: theme.spacing.lg }, animatedStyle]}>
            <TouchableOpacity onPress={handleToggle} style={{ backgroundColor: theme.colors.accent, padding: 12, borderRadius: 12, alignItems: 'center' }}>
              <Text style={{ color: '#fff', fontWeight: '700' }}>{title ? (isInWatchlist(title.id) ? 'Remove from Watchlist' : 'Add to Watchlist') : 'Add to Watchlist'}</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>

        {uniqBy(full?.images?.images, (i) => (i as any).url)?.length ? (
          <View style={{ padding: theme.spacing.sm }}>
            <Text style={[theme.typography.h2, { color: theme.colors.text }]}>Images</Text>
            <FlatList
              horizontal
              data={uniqBy(full?.images?.images, (i) => (i as any).url)}
              keyExtractor={(img: ImageType, idx: number) => `${img.url}_${idx}`}
              renderItem={({ item }) => (
                <View style={{ marginRight: theme.spacing.sm }}>
                  <AppImage uri={item.url} style={{ width: 140, height: 90, borderRadius: 8 }} />
                </View>
              )}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingTop: theme.spacing.sm }}
            />
          </View>
        ) : null}

        {uniqBy(full?.videos?.videos, (v) => (v as any).id)?.length ? (
          <View style={{ padding: theme.spacing.sm }}>
            <Text style={[theme.typography.h2, { color: theme.colors.text }]}>Trailers & Clips</Text>
            <FlatList
              horizontal
              data={uniqBy(full?.videos?.videos, (v) => (v as any).id)}
              keyExtractor={(v: any, idx: number) => `${v.id}_${idx}`}
              renderItem={({ item }) => (
                <TouchableOpacity onPress={() => videoModal.open(item.url, item.primaryTitle)} style={{ marginRight: theme.spacing.sm, width: 220 }}>
                  <AppImage uri={item.thumbnailUrl} style={{ width: 220, height: 124, borderRadius: 8 }} />
                  <Text style={{ color: theme.colors.text }}>{item.primaryTitle}</Text>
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
      </Animated.ScrollView>
      {/* Snackbar is handled globally by SnackbarProvider */}
    </SafeAreaView>
  );
};

export default MovieDetailsScreen;
