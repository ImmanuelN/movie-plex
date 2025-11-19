import React from 'react';
import { ScrollView, View, StyleSheet, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import movieService from '../movieService';
import { imdbEndpoints } from '@/api/endpoints';
import { HorizontalCarousel } from '@/components/layout/HorizontalCarousel';
import HeroSlider from '@/components/layout/HeroSlider';
import { AppImage } from '@/components/ui/AppImage';
import { useTheme } from '@/theme';
import { Ionicons } from '@expo/vector-icons';


export const HomeScreen: React.FC = () => {
  const theme = useTheme();
  const navigation = useNavigation<any>();

  const { data: trending, isLoading: trendingLoading } = useQuery({ queryKey: ['trending'], queryFn: movieService.fetchTrending });
  const { data: topMovies, isLoading: topMoviesLoading } = useQuery({ queryKey: ['top-movies'], queryFn: movieService.fetchTopMovies });
  const { data: topTV, isLoading: topTVLoading } = useQuery({ queryKey: ['top-tv'], queryFn: movieService.fetchTopTV });

  // Fetch credits for trending titles to extract popular actors
  const { data: popularActors, isLoading: actorsLoading } = useQuery({
    queryKey: ['popular-actors', trending?.titles],
    queryFn: async () => {
      if (!trending?.titles?.length) return [];
      
      // Get credits for first 10 trending titles
      const titleIds = trending.titles.slice(0, 10).map(t => t.id);
      const creditsPromises = titleIds.map(id => 
        imdbEndpoints.getTitleCredits(id).catch(() => null)
      );
      
      const creditsResults = await Promise.all(creditsPromises);
      
      // Count actor appearances and collect actor data
      const actorMap = new Map<string, { count: number; name: string; image?: string; id: string }>();
      
      creditsResults.forEach(credits => {
        if (!credits?.credits) return;
        
        // Get top 5 actors from each title (cast members)
        const actors = credits.credits
          .filter(c => c.category === 'actor' || c.category === 'actress')
          .slice(0, 5);
        
        actors.forEach(credit => {
          const actorId = credit.name.id;
          const existing = actorMap.get(actorId);
          
          if (existing) {
            existing.count++;
          } else {
            actorMap.set(actorId, {
              count: 1,
              name: credit.name.displayName,
              image: credit.name.primaryImage?.url,
              id: actorId
            });
          }
        });
      });
      
      // Sort by appearance count and return top 8
      return Array.from(actorMap.values())
        .sort((a, b) => b.count - a.count)
        .slice(0, 8)
        .filter(actor => actor.image); // Only show actors with images
    },
    enabled: !!trending?.titles?.length,
    staleTime: 1000 * 60 * 30, // 30 minutes
  });

  // Popular categories with icons
  const popularGenres = [
    { name: 'Action', icon: 'flash' as const },
    { name: 'Comedy', icon: 'happy' as const },
    { name: 'Drama', icon: 'film' as const },
    { name: 'Horror', icon: 'skull' as const },
    { name: 'Science Fiction', icon: 'planet' as const },
    { name: 'Romance', icon: 'heart' as const },
  ];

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
          <HorizontalCarousel title="Trending Now" items={trending?.titles ?? []} loading={trendingLoading} />
          <HorizontalCarousel title="Top Rated Movies" items={topMovies?.titles ?? []} loading={topMoviesLoading} />
          <HorizontalCarousel title="Top Rated TV Shows" items={topTV?.titles ?? []} loading={topTVLoading} />

          {/* Popular Categories */}
          <View style={{ paddingHorizontal: theme.spacing.md, marginBottom: theme.spacing.lg }}>
            <Text style={[theme.typography.h2, { color: theme.colors.text, marginBottom: theme.spacing.sm }]}>Browse by Genre</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {popularGenres.map((genre, idx) => (
                <TouchableOpacity
                  key={idx}
                  onPress={() => navigation.navigate('Categories', { selectedGenre: genre.name })}
                  style={{
                    backgroundColor: theme.colors.card,
                    paddingVertical: 16,
                    paddingHorizontal: 20,
                    borderRadius: 12,
                    marginRight: theme.spacing.sm,
                    alignItems: 'center',
                    minWidth: 100,
                  }}
                >
                  <Ionicons name={genre.icon} size={28} color={theme.colors.accent} />
                  <Text style={{ color: theme.colors.text, marginTop: 8, fontWeight: '600' }}>{genre.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Popular Actors */}
          <View style={{ paddingHorizontal: theme.spacing.md, marginBottom: theme.spacing.lg }}>
            <Text style={[theme.typography.h2, { color: theme.colors.text, marginBottom: theme.spacing.sm }]}>Popular in Trending</Text>
            {actorsLoading ? (
              <View style={{ paddingVertical: 40, alignItems: 'center' }}>
                <ActivityIndicator size="small" color={theme.colors.accent} />
              </View>
            ) : popularActors && popularActors.length > 0 ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {popularActors.map((actor) => (
                  <TouchableOpacity
                    key={actor.id}
                    onPress={() => navigation.navigate('Home', { screen: 'Actor', params: { nameId: actor.id } })}
                    style={{ marginRight: theme.spacing.sm, alignItems: 'center', width: 100 }}
                  >
                    <AppImage uri={actor.image} style={{ width: 100, height: 100, borderRadius: 50 }} />
                    <Text style={{ color: theme.colors.text, marginTop: 8, fontSize: 12, textAlign: 'center' }} numberOfLines={2}>
                      {actor.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            ) : null}
          </View>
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
