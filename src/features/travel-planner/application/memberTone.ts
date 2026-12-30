// The same person keeps one color in the avatar list and on the map.
export function memberTone(id: string): 'blue' | 'purple' {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return hash % 2 ? 'purple' : 'blue';
}
