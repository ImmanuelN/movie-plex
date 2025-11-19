import React from 'react';
import { View, Text, ScrollView, FlatList, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRoute } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import actorService from '../actorService';
import { useTheme } from '@/theme';
import { AppImage } from '@/components/ui/AppImage';
import ImageModal from '@/components/ui/ImageModal';

type RouteParams = {
  params: {
    nameId: string;
  };
};

export const ActorScreen: React.FC = () => {
  const route = useRoute() as any as RouteParams;
  const theme = useTheme();
  const navigation = useNavigation<any>();
  const [showImageModal, setShowImageModal] = React.useState(false);
  const { data: actor, isLoading: actorLoading } = useQuery({ queryKey: ['actor', route.params.nameId], queryFn: () => actorService.fetchActorById(route.params.nameId) });
  const { data: filmography, isLoading: filmographyLoading } = useQuery({ queryKey: ['actor-filmography', route.params.nameId], queryFn: () => actorService.fetchActorFilmography(route.params.nameId) });

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView>
        <View style={{ position: 'relative' }}>
          <TouchableOpacity onPress={() => setShowImageModal(true)}>
            <AppImage uri={actor?.primaryImage?.url} style={{ width: '100%', height: 360 }} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ position: 'absolute', top: 56, left: 16, zIndex: 10 }}>
            <Ionicons name="chevron-back" size={28} color={theme.colors.text} />
          </TouchableOpacity>
        </View>
        <View style={{ padding: theme.spacing.lg }}>
          <Text style={[theme.typography.h1, { color: theme.colors.text }]}>{actor?.displayName}</Text>
          {actor?.biography && (
            <Text style={[theme.typography.body, { color: theme.colors.muted, marginTop: theme.spacing.sm }]}>{actor.biography}</Text>
          )}
        </View>

        <View style={{ padding: theme.spacing.sm }}>
          <Text style={[theme.typography.h2, { color: theme.colors.text ,marginBottom: 8}]}>Starred In</Text>
          {filmographyLoading ? (
            <Text style={{ color: theme.colors.muted, marginTop: 8 }}>Loading...</Text>
          ) : !filmography?.filmography?.length ? (
            <Text style={{ color: theme.colors.muted, marginTop: 8 }}>No filmography data available</Text>
          ) : (
            <FlatList
              data={(filmography?.filmography ?? []).slice(0, 12)}
              horizontal
              keyExtractor={(item, index) => `${item.title.id}_${item.title.type ?? 'unknown'}_${index}`}
              renderItem={({ item }) => (
                <TouchableOpacity onPress={() => navigation.navigate(String(item.title.type).toUpperCase() === 'MOVIE' ? 'MovieDetails' : 'SeriesDetails', { titleId: item.title.id } as any)} style={{ marginRight: 12, width: 140 }}>
                  <AppImage uri={item.title.primaryImage?.url} style={{ width: 140, height: 210, borderRadius: 8 }} />
                  <Text style={{ color: theme.colors.text, marginTop: 6 }} numberOfLines={2}>{item.title.primaryTitle}</Text>
                  {item.title.startYear && (
                    <Text style={{ color: theme.colors.muted, fontSize: 12 }}>{item.title.startYear}</Text>
                  )}
                </TouchableOpacity>
              )}
            />
          )}
        </View>
      </ScrollView>
      <ImageModal 
        visible={showImageModal} 
        images={actor?.primaryImage?.url ? [actor.primaryImage.url] : []} 
        initialIndex={0} 
        onClose={() => setShowImageModal(false)} 
        title={actor?.displayName ?? undefined} 
      />
    </SafeAreaView>
  );
};

export default ActorScreen;
