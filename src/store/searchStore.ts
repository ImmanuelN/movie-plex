import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

type SearchState = {
  history: string[];
  addToHistory: (query: string) => void;
  clearHistory: () => void;
};

export const useSearchStore = create<SearchState>()(
  persist(
    (set) => ({
      history: [],
      addToHistory: (query) =>
        set((state) => ({
          history: [query, ...state.history.filter((h) => h !== query)].slice(0, 20),
        })),
      clearHistory: () => set({ history: [] }),
    }),
    {
      name: 'movie-plex-search-history',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

export default useSearchStore;
