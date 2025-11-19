import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { imdbClient } from '@/api/imdbClient';

type SettingsState = {
  darkMode: boolean;
  toggleDarkMode: () => void;
  clearCache: () => void;
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      darkMode: true,
      toggleDarkMode: () => set((s) => ({ darkMode: !s.darkMode })),
      clearCache: () => imdbClient.clearCache(),
    }),
    { name: 'movie-plex-settings', storage: createJSONStorage(() => AsyncStorage) }
  )
);

export default useSettingsStore;
