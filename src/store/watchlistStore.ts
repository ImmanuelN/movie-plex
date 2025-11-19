import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Title } from '@/api/types';

type WatchlistState = {
  watchlist: Title[];
  recentlyViewed: Title[];
  addToWatchlist: (item: Title) => void;
  removeFromWatchlist: (id: string) => void;
  toggleWatchlist: (item: Title) => void;
  isInWatchlist: (id: string) => boolean;
  addRecentlyViewed: (item: Title) => void;
  clearWatchlist: () => void;
};

const MAX_RECENT = 20;

export const useWatchlistStore = create<WatchlistState>()(
  persist(
    (set, get) => ({
      watchlist: [],
      recentlyViewed: [],
      addToWatchlist: (item) =>
        set((state) => ({ watchlist: [item, ...state.watchlist.filter((i) => i.id !== item.id)] })),
      toggleWatchlist: (item) =>
        set((state) => {
          const exists = state.watchlist.some((i) => i.id === item.id);
          if (exists) return { watchlist: state.watchlist.filter((i) => i.id !== item.id) } as any;
          return { watchlist: [item, ...state.watchlist] } as any;
        }),
      isInWatchlist: (id) => {
        const state = get() as WatchlistState;
        return state.watchlist.some((i) => i.id === id);
      },
      removeFromWatchlist: (id) => set((state) => ({ watchlist: state.watchlist.filter((i) => i.id !== id) })),
      addRecentlyViewed: (item) =>
        set((state) => {
          const list = [item, ...state.recentlyViewed.filter((i) => i.id !== item.id)];
          if (list.length > MAX_RECENT) list.pop();
          return { recentlyViewed: list } as any;
        }),
      clearWatchlist: () => set({ watchlist: [] }),
    }),
    {
      name: 'movie-plex-watchlist',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

export default useWatchlistStore;
