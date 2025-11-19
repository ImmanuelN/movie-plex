import React, { createContext, useContext, useState } from 'react';
import { Modal, View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Video } from 'expo-av';
import { useTheme } from '@/theme';

type VideoContext = {
  open: (uri: string, title?: string) => void;
  close: () => void;
};

const VideoContext = createContext<VideoContext | undefined>(undefined);
export const useVideoModal = () => {
  const ctx = useContext(VideoContext);
  if (!ctx) throw new Error('useVideoModal must be used within VideoModalProvider');
  return ctx;
};

export const VideoModalProvider: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const theme = useTheme();
  const [uri, setUri] = useState<string | null>(null);
  const [title, setTitle] = useState<string | null>(null);
  const open = (u: string, t?: string) => { setUri(u); setTitle(t ?? null); };
  const close = () => { setUri(null); setTitle(null); };
  return (
    <VideoContext.Provider value={{ open, close }}>
      {children}
      <Modal visible={!!uri} animationType="slide" onRequestClose={close}>
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
          <TouchableOpacity onPress={close} style={styles.closeButton}>
            <Text style={{ color: theme.colors.text }}>Close</Text>
          </TouchableOpacity>
          {!!uri && (
            <Video source={{ uri }} useNativeControls resizeMode="contain" style={styles.video} />
          )}
          {!!title && <Text style={[{ color: theme.colors.text, padding: 12 }]}>{title}</Text>}
        </View>
      </Modal>
    </VideoContext.Provider>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  closeButton: { position: 'absolute', top: 56, right: 16, zIndex: 10 },
  video: { width: '100%', height: 320 },
});

export default VideoModalProvider;
