// Owned by a mounted map. Never persist bounds, location or member data.
export function mapBrowseCache<T>() {
  const entries = new Map<string, { expires: number; value: T }>();
  return {
    get(key: string) {
      const hit = entries.get(key);
      if (!hit) return;
      if (hit.expires <= Date.now()) {
        entries.delete(key);
        return;
      }
      entries.delete(key);
      entries.set(key, hit);
      return hit.value;
    },
    put(key: string, value: T) {
      entries.delete(key);
      entries.set(key, { value, expires: Date.now() + 90_000 });
      if (entries.size > 12) entries.delete(entries.keys().next().value!);
    },
    clear() { entries.clear(); },
  };
}
