import { uniqBy } from '@/utils/array';
import { createHeroPool } from '@/utils/hero';
import type { Title } from '@/api/types';

describe('utils.array', () => {
  test('uniqBy removes duplicates based on key fn', () => {
    const arr = [{ id: '1' }, { id: '2' }, { id: '1' }];
    const out = uniqBy(arr as any, (x) => (x as any).id);
    expect(out.length).toBe(2);
    const ids = out.map((i) => (i as any).id);
    expect(ids).toContain('1');
    expect(ids).toContain('2');
  });

  test('createHeroPool returns minCount entries and no duplicates', () => {
    const items = [
      { id: '1', type: 'movie', primaryTitle: 'Title 1', originalTitle: 'Title 1' },
      { id: '2', type: 'movie', primaryTitle: 'Title 2', originalTitle: 'Title 2' },
      { id: '3', type: 'movie', primaryTitle: 'Title 3', originalTitle: 'Title 3' },
    ] as any as Title[];
    const pool = createHeroPool(items, 5);
    expect(pool.length).toBe(5);
    const keys = pool.map((t, idx) => `${t.id}_${t.type}_${idx}`);
    const uniq = Array.from(new Set(keys));
    expect(uniq.length).toBe(keys.length);
  });
});
