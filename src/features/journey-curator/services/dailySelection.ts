export function koreaDay(now: number) {
  return Math.floor((now + 9 * 3600000) / 86400000);
}

// Day-stable selection without modifying the API response or its timestamps.
export function dailySelection<T>(items: T[], key: (item: T) => string, day: number, limit = 3) {
  const seen = new Set<string>();
  const pool = items.filter(item => {
    const id = key(item).trim();
    if (!id || seen.has(id)) return false;
    seen.add(id);
    return true;
  });
  let seed = day;
  for (let i = pool.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, limit);
}
