import React from 'react';
import { ScrollView, View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import movieService from '../movieService';
import { HorizontalCarousel } from '@/components/layout/HorizontalCarousel';
import HeroSlider from '@/components/layout/HeroSlider';
import { useTheme } from '@/theme';


export const HomeScreen: React.FC = () => {
  const theme = useTheme();
  // no local navigation required (actions handled by child components)

  const { data: trending, isLoading: trendingLoading } = useQuery({ queryKey: ['trending'], queryFn: movieService.fetchTrending });
  const { data: topMovies, isLoading: topMoviesLoading } = useQuery({ queryKey: ['top-movies'], queryFn: movieService.fetchTopMovies });
  const { data: topTV, isLoading: topTVLoading } = useQuery({ queryKey: ['top-tv'], queryFn: movieService.fetchTopTV });

  // hero is provided via HeroSlider
  const heroPool = React.useMemo(() => {
    // Combine trending, top movies and topTV, dedupe and shuffle
    const pool: any[] = [];
    (trending?.titles || []).forEach((t) => pool.push(t));
    (topMovies?.titles || []).forEach((t) => pool.push(t));
    (topTV?.titles || []).forEach((t) => pool.push(t));
    // dedupe by id+type
    const map = new Map<string, any>();
    pool.forEach((p) => map.set(`${p.id}_${p.type}`, p));
    const unique = Array.from(map.values());
    // shuffle
    for (let i = unique.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [unique[i], unique[j]] = [unique[j], unique[i]];
    }
    return unique;
  }, [trending, topMovies, topTV]);
  // Debug lengths (dev only)
  React.useEffect(() => {
    console.debug('Trending length', trending?.titles?.length ?? 0);
    console.debug('Top movies length', topMovies?.titles?.length ?? 0);
    console.debug('Top TV length', topTV?.titles?.length ?? 0);
  }, [trending, topMovies, topTV]);

  return (
    <SafeAreaView edges={["top"]} style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView>
        <HeroSlider items={heroPool} />

        <View style={{ paddingVertical: theme.spacing.lg }}>
          <HorizontalCarousel title="Trending" items={trending?.titles ?? []} loading={trendingLoading} />
          <HorizontalCarousel title="Top Movies" items={topMovies?.titles ?? []} loading={topMoviesLoading} />
          <HorizontalCarousel title="Top TV Shows" items={topTV?.titles ?? []} loading={topTVLoading} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 420,
  },
  heroTitleContainer: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 24,
  },
});

export default HomeScreen;
