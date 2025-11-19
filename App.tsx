import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import BottomTabs from '@/navigation/BottomTabs';
import { ThemeProvider, useTheme } from '@/theme';
import SnackbarProvider from '@/components/ui/Snackbar';
import VideoModalProvider from '@/components/ui/VideoModal';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/utils/queryClient';

// Native stack navigator not required at root; BottomTabs hosts nested stacks

const InnerNavigator: React.FC = () => {
  const appTheme = useTheme();
  const navTheme = {
    dark: true,
    colors: {
      primary: appTheme.colors.accent,
      background: appTheme.colors.background,
      card: appTheme.colors.surface,
      text: appTheme.colors.text,
      border: appTheme.colors.surface,
      notification: appTheme.colors.accent,
    },
    fonts: {
      regular: {
        fontFamily: Platform.select({ ios: 'System', default: 'sans-serif' }),
        fontWeight: Platform.select({ ios: '400', default: 'normal' }),
      },
      medium: {
        fontFamily: Platform.select({ ios: 'System', default: 'sans-serif-medium' }),
        fontWeight: Platform.select({ ios: '500', default: 'normal' }),
      },
      bold: {
        fontFamily: Platform.select({ ios: 'System', default: 'sans-serif' }),
        fontWeight: '600',
      },
      heavy: {
        fontFamily: Platform.select({ ios: 'System', default: 'sans-serif' }),
        fontWeight: '700',
      },
    },
  };
  return (
    <NavigationContainer theme={navTheme as any}>
      <BottomTabs />
    </NavigationContainer>
  );
};

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <SnackbarProvider>
            <VideoModalProvider>
              <InnerNavigator />
            </VideoModalProvider>
          </SnackbarProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
