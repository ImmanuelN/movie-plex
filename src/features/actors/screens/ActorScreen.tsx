import React from 'react';
import { View, Text, ScrollView, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import actorService from '../actorService';
import { useTheme } from '@/theme';
import { AppImage } from '@/components/ui/AppImage';

type RouteParams = {
  params: {
    nameId: string;
  };
};

export const ActorScreen: React.FC = () => {
  const route = useRoute() as any as RouteParams;
  const theme = useTheme();
  const { data: actor } = useQuery({ queryKey: ['actor', route.params.nameId], queryFn: () => actorService.fetchActorById(route.params.nameId) });
  const { data: filmography } = useQuery({ queryKey: ['actor-filmography', route.params.nameId], queryFn: () => actorService.fetchActorFilmography(route.params.nameId) });

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView>
        <AppImage uri={actor?.primaryImage?.url} style={{ width: '100%', height: 360 }} />
        <View style={{ padding: theme.spacing.lg }}>
          <Text style={[theme.typography.h1, { color: theme.colors.text }]}>{actor?.displayName}</Text>
          {actor?.biography && (
            <Text style={[theme.typography.body, { color: theme.colors.muted, marginTop: theme.spacing.sm }]}>{actor.biography}</Text>
          )}
        </View>

        <View style={{ padding: theme.spacing.sm }}>
          <Text style={[theme.typography.h2, { color: theme.colors.text }]}>Known For</Text>
          <FlatList
            data={(filmography?.filmography ?? []).slice(0, 12)}
            horizontal
            keyExtractor={(item, index) => `${item.title.id}_${item.title.type ?? 'unknown'}_${index}`}
            renderItem={({ item }) => (
              <View style={{ marginRight: 12 }}>
                <AppImage uri={item.title.primaryImage?.url} style={{ width: 140, height: 210 }} />
              </View>
            )}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default ActorScreen;
