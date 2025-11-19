import { act } from 'react-test-renderer';
import useWatchlistStore from '@/store/watchlistStore';
import { Title } from '@/api/types';

describe('watchlistStore', () => {
  const sample: Title = { id: 'tt123', type: 'movie', primaryTitle: 'Sample', originalTitle: 'Sample' } as any;

  beforeEach(() => {
    const { clearWatchlist } = useWatchlistStore.getState();
    act(() => {
      clearWatchlist();
    });
  });

  it('adds and removes items', () => {
    const { addToWatchlist, removeFromWatchlist } = useWatchlistStore.getState();
    act(() => addToWatchlist(sample));
    expect(useWatchlistStore.getState().watchlist.length).toBe(1);
    act(() => removeFromWatchlist('tt123'));
    expect(useWatchlistStore.getState().watchlist.length).toBe(0);
  });
});
