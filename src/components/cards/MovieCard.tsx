import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import Animated, { useAnimatedStyle, withSpring, useSharedValue } from 'react-native-reanimated';
import { AppImage } from '@/components/ui/AppImage';
import { Title } from '@/api/types';
import { useTheme } from '@/theme';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import useWatchlistStore from '@/store/watchlistStore';
import { useSnackbar } from '@/components/ui/Snackbar';
import { useCallback } from 'react';

type Props = {
  title: Title;
  width?: number;
  onPress?: () => void;
};

const MovieCardComponent: React.FC<Props> = ({ title, width = 140, onPress }) => {
  const theme = useTheme();
  const navigation = useNavigation<any>();
  const checkScale = useSharedValue(1);
  const checkStyle = useAnimatedStyle(() => ({ transform: [{ scale: withSpring(checkScale.value, { damping: 12, stiffness: 500, mass: 0.9 }) }] }));

  const toggleWatchlist = useWatchlistStore((s) => s.toggleWatchlist);
  const isInWatchlist = useWatchlistStore((s) => s.isInWatchlist);
  const snackbar = useSnackbar();

  const handlePress = useCallback(() => {
    if (onPress) return onPress();
    // Match HeroSlider navigation pattern exactly
    if (title.type === 'tvSeries' || title.type === 'tvMiniSeries' || title.type === 'tvMovie') {
      navigation.navigate('Home' as any, { screen: 'SeriesDetails', params: { titleId: title.id } });
    } else {
      navigation.navigate('Home' as any, { screen: 'MovieDetails', params: { titleId: title.id } });
    }
  }, [onPress, title.type, title.id, navigation]);

  const onLongPressed = useCallback(() => {
    const was = isInWatchlist(title.id);
    toggleWatchlist(title);
    snackbar.show(was ? 'Removed from Watchlist' : 'Added to Watchlist');
    checkScale.value = 1.25;
    setTimeout(() => (checkScale.value = 1), 160);
  }, [title, toggleWatchlist, isInWatchlist, snackbar, checkScale]);

  return (
    <TouchableOpacity 
      activeOpacity={0.9} 
      onPress={handlePress} 
      onLongPress={onLongPressed}
      style={[styles.container, { width }]}
    >
      <AppImage uri={title.primaryImage?.url} style={[styles.image, { width, height: Math.round((width * 3) / 2) }] as any} />
      <View style={{ padding: theme.spacing.sm }}>
        <Text style={[styles.title, theme.typography.small]} numberOfLines={2}>
          {title.primaryTitle}
        </Text>
      </View>
      <Animated.View style={[{ position: 'absolute', top: 8, right: 8 }, checkStyle] as any}>
        <Ionicons name={isInWatchlist(title.id) ? 'bookmark' : 'bookmark-outline'} size={18} color={theme.colors.accent} />
      </Animated.View>
    </TouchableOpacity>
  );
};

// Optimize with React.memo to prevent unnecessary re-renders in VirtualizedList
export const MovieCard = React.memo(MovieCardComponent, (prev, next) => {
  return prev.title.id === next.title.id && prev.width === next.width;
});

const styles = StyleSheet.create({
  container: {
    borderRadius: 8,
    overflow: 'hidden',
  },
  image: {
    borderRadius: 8,
    backgroundColor: '#111',
  },
  title: {
    color: '#fff',
  },
});

export default MovieCard;
