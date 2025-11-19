import React from 'react';
import { View, ViewStyle, ImageStyle } from 'react-native';
import { Image as ExpoImage } from 'expo-image';
import type { ImageContentFit } from 'expo-image';
import { useTheme } from '@/theme';

type Props = {
  uri?: string;
  style?: ImageStyle | ViewStyle;
  alt?: string;
  contentFit?: ImageContentFit;
};

export const AppImage: React.FC<Props> = ({ uri, style, alt, contentFit = 'cover' }) => {
  const theme = useTheme();

  if (!uri) {
    return <View style={[{ backgroundColor: theme.colors.card }, style]} />;
  }

  // Expo Image handles caching and is optimized
  return (
    <ExpoImage
      source={{ uri }}
      style={style as any}
      contentFit={contentFit}
      transition={200}
      accessibilityLabel={alt}
    />
  );
};

export default AppImage;
