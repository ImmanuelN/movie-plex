import React from 'react';
import { FlatList, View, Text, Dimensions } from 'react-native';
import type { ViewToken } from 'react-native';
import { queryClient } from '@/utils/queryClient';
import { imdbEndpoints } from '@/api/endpoints';
import { Title } from '@/api/types';
import { PosterSkeleton } from '@/components/skeletons/PosterSkeleton';
import { MovieCard } from '@/components/cards/MovieCard';
import { useTheme } from '@/theme';

type Props = {
  title: string;
  items: Title[];
  itemWidth?: number;
  onEndReached?: () => void;
  prefetch?: boolean;
  loading?: boolean;
};

export const HorizontalCarousel: React.FC<Props> = ({ title, items, itemWidth = 140, onEndReached, loading = false, prefetch = true }) => {
  const theme = useTheme();
  const { width: windowWidth } = Dimensions.get('window');
  const computedItemWidth = React.useMemo(() => {
    // Compute a default width when a width prop isn't provided
    if (itemWidth && itemWidth > 0) return itemWidth;
    if (windowWidth > 700) return 180;
    if (windowWidth > 450) return Math.round(windowWidth * 0.32);
    return 140;
  }, [itemWidth, windowWidth]);
  const viewabilityConfigRef = React.useRef({ itemVisiblePercentThreshold: 20 });
  const onViewRef = React.useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    if (!prefetch || !viewableItems?.length) return;
    viewableItems.forEach((visible) => {
      const id = (visible.item as Title)?.id;
      if (id) {
        queryClient.prefetchQuery({ queryKey: ['title', id], queryFn: () => imdbEndpoints.getTitleById(id) });
      }
    });
  });

  return (
    <View style={{ marginBottom: theme.spacing.lg }}>
      <Text style={[{ color: theme.colors.text, marginLeft: theme.spacing.sm }, theme.typography.h2]}>{title}</Text>
      {items?.length > 0 ? (
        <FlatList
        data={items}
        horizontal
        showsHorizontalScrollIndicator={false}
        removeClippedSubviews
        decelerationRate="fast"
        windowSize={5}
        initialNumToRender={6}
        maxToRenderPerBatch={8}
        snapToInterval={(computedItemWidth + theme.spacing.sm)}
        snapToAlignment="start"
        keyExtractor={(item, index) => `${item.id ?? 'unknown'}_${item.type ?? 'unknown'}_${index}`}
        contentContainerStyle={{ paddingHorizontal: theme.spacing.sm, paddingTop: theme.spacing.sm }}
        getItemLayout={(_data, index) => ({ length: computedItemWidth + theme.spacing.sm, offset: (computedItemWidth + theme.spacing.sm) * index, index })}
        renderItem={({ item }) => (
          <View style={{ marginRight: theme.spacing.sm, width: computedItemWidth }}>
            <MovieCard title={item} width={computedItemWidth} />
          </View>
        )}
        onEndReached={onEndReached}
        onEndReachedThreshold={0.5}
        onViewableItemsChanged={onViewRef.current}
        viewabilityConfig={viewabilityConfigRef.current}
        />
      ) : (
        !loading && (
          <View style={{ padding: theme.spacing.sm }}>
            <Text style={{ color: theme.colors.muted }}>No items found</Text>
          </View>
        )
      )}
      {loading && (
        <View style={{ flexDirection: 'row', padding: theme.spacing.sm }}>
          {[1, 2, 3, 4].map((i) => (
            <View key={i} style={{ width: computedItemWidth, marginRight: theme.spacing.sm }}>
              <PosterSkeleton width={computedItemWidth} height={Math.round((computedItemWidth * 3) / 2)} />
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

export default HorizontalCarousel;
