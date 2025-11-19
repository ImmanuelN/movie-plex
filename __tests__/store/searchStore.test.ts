import useSearchStore from '@/store/searchStore';

describe('searchStore', () => {
  beforeEach(() => {
    useSearchStore.setState({ history: [] });
  });

  it('adds to history and caps at 20', () => {
    for (let i = 0; i < 25; i++) {
      useSearchStore.getState().addToHistory(`q${i}`);
    }
    expect(useSearchStore.getState().history.length).toBe(20);
    expect(useSearchStore.getState().history[0]).toBe('q24');
  });
});
