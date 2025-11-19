import React, { useState, useRef } from 'react';
import { Modal, View, TouchableOpacity, StyleSheet, Text, FlatList, useWindowDimensions, ViewToken } from 'react-native';
import { useTheme } from '@/theme';
import { AppImage } from '@/components/ui/AppImage';
import { Ionicons } from '@expo/vector-icons';

type Props = {
  visible: boolean;
  images: string[];
  initialIndex?: number;
  onClose: () => void;
  title?: string | null;
};

export const ImageModal: React.FC<Props> = ({ visible, images, initialIndex = 0, onClose, title }) => {
  const theme = useTheme();
  const { width, height } = useWindowDimensions();
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const flatListRef = useRef<FlatList>(null);

  React.useEffect(() => {
    if (visible && images.length > 0) {
      setCurrentIndex(initialIndex);
      // Small delay to ensure FlatList is mounted before scrolling
      setTimeout(() => {
        flatListRef.current?.scrollToIndex({ index: initialIndex, animated: false });
      }, 100);
    }
  }, [visible, initialIndex, images.length]);

  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    if (viewableItems.length > 0 && viewableItems[0].index !== null) {
      setCurrentIndex(viewableItems[0].index);
    }
  }).current;

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 50,
  }).current;

  if (!visible || images.length === 0) return null;

  // Responsive image size: 90% of screen width/height with max constraints
  const imageWidth = Math.min(width * 0.9, 800);
  const imageHeight = Math.min(height * 0.7, 600);

  return (
    <Modal visible={visible} animationType="fade" transparent={false} onRequestClose={onClose}>
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Ionicons name="close" size={28} color={theme.colors.text} />
        </TouchableOpacity>
        
        <FlatList
          ref={flatListRef}
          data={images}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item, index) => `${item}_${index}`}
          renderItem={({ item }) => (
            <View style={[styles.imageContainer, { width, height }]}>
              <AppImage uri={item} style={{ width: imageWidth, height: imageHeight, borderRadius: 8 }} contentFit="contain" />
            </View>
          )}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
          initialScrollIndex={initialIndex}
          getItemLayout={(data, index) => ({
            length: width,
            offset: width * index,
            index,
          })}
          onScrollToIndexFailed={(info) => {
            // Fallback if initial scroll fails
            setTimeout(() => {
              flatListRef.current?.scrollToIndex({ index: info.index, animated: false });
            }, 100);
          }}
        />

        {/* Dot indicators */}
        {images.length > 1 && (
          <View style={styles.dotsContainer}>
            {images.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.dot,
                  {
                    backgroundColor: currentIndex === index ? theme.colors.accent : theme.colors.muted,
                    opacity: currentIndex === index ? 1 : 0.5,
                  },
                ]}
              />
            ))}
          </View>
        )}

        {!!title && (
          <Text style={[styles.titleText, { color: theme.colors.text }]}>{title}</Text>
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  closeButton: { position: 'absolute', top: 56, right: 16, zIndex: 10 },
  imageContainer: { justifyContent: 'center', alignItems: 'center' },
  dotsContainer: {
    position: 'absolute',
    bottom: 80,
    flexDirection: 'row',
    alignSelf: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  titleText: {
    position: 'absolute',
    bottom: 40,
    padding: 12,
    textAlign: 'center',
  },
});

export default ImageModal;
