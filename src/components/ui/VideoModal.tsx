import React, { createContext, useContext, useState } from 'react';
import { Modal, View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';
import { Video, ResizeMode } from 'expo-av';
import { useTheme } from '@/theme';
import { Ionicons } from '@expo/vector-icons';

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
  
  const open = (u: string, t?: string) => {
    setUri(u);
    setTitle(t ?? null);
  };
  
  const close = () => { setUri(null); setTitle(null); };
  
  const isWebUrl = uri?.includes('http://') || uri?.includes('https://');
  
  return (
    <VideoContext.Provider value={{ open, close }}>
      {children}
      <Modal visible={!!uri} animationType="slide" onRequestClose={close}>
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
          <View style={[styles.header, { backgroundColor: theme.colors.surface }]}>
            {!!title && <Text style={[styles.title, { color: theme.colors.text }]} numberOfLines={1}>{title}</Text>}
            <TouchableOpacity onPress={close} style={styles.closeButton}>
              <Ionicons name="close" size={28} color={theme.colors.text} />
            </TouchableOpacity>
          </View>
          
          {!!uri && isWebUrl ? (
            <WebView 
              source={{ uri }} 
              style={styles.webview}
              allowsFullscreenVideo
              mediaPlaybackRequiresUserAction={false}
              javaScriptEnabled
              domStorageEnabled
            />
          ) : !!uri ? (
            <Video source={{ uri }} useNativeControls resizeMode={ResizeMode.CONTAIN} style={styles.video} />
          ) : null}
        </View>
      </Modal>
    </VideoContext.Provider>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingTop: 56,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
    marginRight: 12,
  },
  closeButton: {
    padding: 8,
  },
  webview: { flex: 1 },
  video: { width: '100%', height: 320 },
});

export default VideoModalProvider;
