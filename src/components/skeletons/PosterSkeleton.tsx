import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Shimmer } from '@/components/ui/Shimmer';
import { useTheme } from '@/theme';

export const PosterSkeleton: React.FC<{ width?: number; height?: number }> = ({ width = 140, height = 210 }) => {
  const theme = useTheme();
  return (
    <View style={[styles.wrapper, { width, height, backgroundColor: theme.colors.surface }]}> 
      <Shimmer style={{ flex: 1 }} />
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: 8,
  },
});

export default PosterSkeleton;
