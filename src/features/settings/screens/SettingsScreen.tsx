import React from 'react';
import { View, Text, Switch, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import useSettingsStore from '@/store/settingsStore';
import useWatchlistStore from '@/store/watchlistStore';
import { useTheme } from '@/theme';

export const SettingsScreen: React.FC = () => {
  const theme = useTheme();
  const darkMode = useSettingsStore((s) => s.darkMode);
  const toggleDark = useSettingsStore((s) => s.toggleDarkMode);
  const clearCache = useSettingsStore((s) => s.clearCache);
  const clearWatchlist = useWatchlistStore((s) => s.clearWatchlist);

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <View style={{ padding: theme.spacing.sm }}>
        <Text style={[theme.typography.h2, { color: theme.colors.text }]}>Settings</Text>
      </View>

      <View style={{ padding: theme.spacing.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ color: theme.colors.text }}>Dark Mode</Text>
          <Switch value={darkMode} onValueChange={toggleDark} />
        </View>
      </View>

      <View style={{ padding: theme.spacing.sm }}>
        <TouchableOpacity onPress={() => clearCache()} style={{ padding: 12, backgroundColor: theme.colors.surface, borderRadius: 8, marginBottom: theme.spacing.sm }}>
          <Text style={{ color: theme.colors.text }}>Clear API Cache</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => clearWatchlist()} style={{ padding: 12, backgroundColor: theme.colors.surface, borderRadius: 8 }}>
          <Text style={{ color: theme.colors.text }}>Clear Watchlist</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default SettingsScreen;
