import type { Invitation } from '../application/contracts';

// Only revocation IDs are retained in this tab. Link tokens stay in memory.
type Issued = Pick<Invitation, 'id' | 'expiresAt'>;
const key = (room: string) => 'onmaru.planner.issued.' + room;
export function issued(room: string): Issued[] {
  try {
    const list: unknown = JSON.parse(sessionStorage.getItem(key(room)) ?? '[]');
    return Array.isArray(list)
      ? list.filter((item) => typeof item?.id === 'string' && Date.parse(item.expiresAt) > Date.now())
      : [];
  } catch {
    return [];
  }
}
export function remember(room: string, entries: Issued[]) {
  try {
    sessionStorage.setItem(
      key(room),
      JSON.stringify(entries.map(({ id, expiresAt }) => ({ id, expiresAt }))),
    );
  } catch {
    // Revocation remains possible in the current panel without storage.
  }
}
