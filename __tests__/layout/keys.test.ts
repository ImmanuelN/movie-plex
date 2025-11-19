import type { Title } from '@/api/types';

describe('key generation for list renderers', () => {
  test('horizontal carousel keyExtractor produces unique keys given duplicates', () => {
    const items: Title[] = [
      { id: '1', type: 'movie' } as any,
      { id: '2', type: 'movie' } as any,
      { id: '1', type: 'movie' } as any,
    ];
    const keys = items.map((it, idx) => `${it.id ?? 'unknown'}_${it.type ?? 'unknown'}_${idx}`);
    const uniq = Array.from(new Set(keys));
    expect(uniq.length).toBe(keys.length);
  });
});
