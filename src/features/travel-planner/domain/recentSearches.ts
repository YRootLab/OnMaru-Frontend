export function recentSearches(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  return value.flatMap((item) => {
    if (typeof item !== 'string') return [];
    const query = item.trim().replace(/\s+/g, ' ');
    const key = query.toLocaleLowerCase();
    if (!query || query.length > 80 || seen.has(key)) return [];
    seen.add(key);
    return [query];
  }).slice(0, 10);
}
