import React from 'react';
import { View, Text, StyleSheet, Dimensions, FlatList, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSharedValue, withTiming } from 'react-native-reanimated';
import { Title } from '@/api/types';
import { createHeroPool } from '@/utils/hero';
import { useTheme } from '@/theme';
import { AppImage } from '@/components/ui/AppImage';
import { useNavigation } from '@react-navigation/native';

type Props = {
  items: Title[];
  minCount?: number;
};

const { width } = Dimensions.get('window');

export const HeroSlider: React.FC<Props> = ({ items, minCount = 5 }) => {
  const theme = useTheme();
  const nav = useNavigation<any>();
  const flatRef = React.useRef<FlatList<Title> | null>(null);
  const progress = useSharedValue(0);
  const [selectedIndex, setSelectedIndex] = React.useState(0);

  const data = React.useMemo(() => createHeroPool(items, minCount), [items, minCount]);

  const goToDetails = (title: Title) => {
    if (!title) return;
    if (title.type === 'tvSeries' || title.type === 'tvMiniSeries' || title.type === 'tvMovie') {
      nav.navigate('Home' as any, { screen: 'SeriesDetails', params: { titleId: title.id } });
    } else {
      nav.navigate('Home' as any, { screen: 'MovieDetails', params: { titleId: title.id } });
    }
  };

  React.useEffect(() => {
    // Auto-play: scroll every 4s
    const id = setInterval(() => {
      const next = (selectedIndex + 1) % data.length || 0;
      setSelectedIndex(next);
      if (flatRef.current) flatRef.current.scrollToIndex({ index: next, animated: true });
      progress.value = withTiming(next, { duration: 450 });
    }, 4000);
    return () => clearInterval(id);
  }, [selectedIndex, data.length, progress]);

  if (!data.length) return null;

  return (
    <View style={{ height: 420 }}>
      <FlatList
        ref={flatRef}
        data={data}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item, idx) => `${item.id}_${item.type}_${idx}`}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => goToDetails(item)} activeOpacity={0.9} style={{ width: width }}>
            <AppImage uri={item.primaryImage?.url} style={{ width: width, height: 420 }} />
            <LinearGradient colors={[ 'rgba(0,0,0,0.9)', 'rgba(0,0,0,0.55)', 'transparent']} style={styles.overlay} start={[0,1]} end={[0,0]} pointerEvents="none">
              <View style={styles.info}>
                <Text style={[theme.typography.h1, { color: theme.colors.text }]} numberOfLines={1}>{item.primaryTitle}</Text>
                {!!item.plot && <Text style={[theme.typography.body, { color: theme.colors.text, marginTop: theme.spacing.sm }]} numberOfLines={2}>{item.plot}</Text>}
                {!!item.rating?.aggregateRating && (
                  <View style={[styles.chips, { marginTop: theme.spacing.sm }]}> 
                    <Text style={{ color: theme.colors.text }}>{item.startYear ?? ''}</Text>
                    <Text style={{ color: theme.colors.text, marginLeft: theme.spacing.md }}>⭐ {item.rating.aggregateRating}</Text>
                  </View>
                )}
              </View>
            </LinearGradient>
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    top: 0,
    justifyContent: 'flex-end',
    padding: 16,
    backgroundColor: 'rgba(0,0,0,0.18)'
  },
  info: {
    paddingHorizontal: 12,
  },
  chips: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 6,
  }
});

export default HeroSlider;
