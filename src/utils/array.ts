export function uniqBy<T>(arr: T[] | undefined, fn: (i: T) => string | number) {
  if (!arr) return [] as T[];
  const map = new Map<string | number, T>();
  arr.forEach((a) => map.set(String(fn(a)), a));
  return Array.from(map.values());
}
export const dedupeTitles = <T extends { id: string; type?: string }>(titles: Array<T> | undefined) => {
  if (!titles) return [] as T[];
  const map = new Map<string, T>();
  titles.forEach((t) => map.set(`${t.id}_${t.type ?? 'unknown'}`, t));
  return Array.from(map.values());
};
