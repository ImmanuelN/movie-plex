import type { Title } from '@/api/types';
import { dedupeTitles } from './array';

export function createHeroPool(items: Title[] | undefined, minCount = 5) {
  if (!items || items.length === 0) return [] as Title[];
  const unique = dedupeTitles(items);
  // debug
  // console.debug('createHeroPool', unique.length, minCount);
  if (unique.length >= minCount) return unique;
  const out: Title[] = [...unique];
  if (unique.length === 0) return out;
  while (out.length < minCount) out.push(...unique);
  return out.slice(0, minCount);
}
