import React, { createContext, useContext, useCallback, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { useTheme } from '@/theme';

type SnackbarContextValue = { show: (message: string) => void };
const SnackbarContext = createContext<SnackbarContextValue | undefined>(undefined);

export const useSnackbar = () => {
  const ctx = useContext(SnackbarContext);
  if (!ctx) throw new Error('useSnackbar must be used inside SnackbarProvider');
  return ctx;
};

export const SnackbarProvider: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const [msg, setMsg] = useState<string | null>(null);
  const progress = useSharedValue(0);
  const show = useCallback((message: string) => {
    setMsg(message);
    progress.value = withTiming(1, { duration: 250 });
    setTimeout(() => {
      progress.value = withTiming(0, { duration: 300 });
      setTimeout(() => setMsg(null), 300);
    }, 1400);
  }, [progress]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: withTiming((1 - progress.value) * 80) }],
    opacity: progress.value,
  }));
  const theme = useTheme();

  return (
    <SnackbarContext.Provider value={{ show }}>
      {children}
      {msg && (
        <Animated.View style={[styles.wrapper, style] as any} pointerEvents="none">
          <View style={[styles.snack, { backgroundColor: theme.colors.surface }] as any}>
            <Text style={{ color: theme.colors.text }}>{msg}</Text>
          </View>
        </Animated.View>
      )}
    </SnackbarContext.Provider>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 24,
    zIndex: 9999,
  },
  snack: {
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
});

export default SnackbarProvider;
