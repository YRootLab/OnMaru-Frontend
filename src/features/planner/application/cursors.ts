export type Position = { lat: number; lng: number };
export type PeerCursor = { memberId: string; displayName: string; position: Position | null };
export interface CursorChannel {
  send(position: Position | null): void;
  listen(update: (change: PeerCursor | null) => void): () => void;
}

export function validPoint(lat: unknown, lng: unknown): Position | null {
  return typeof lat === 'number' && Math.abs(lat) <= 90 &&
    typeof lng === 'number' && Math.abs(lng) <= 180 ? { lat, lng } : null;
}

export function peerUpdates(rows: unknown, self: string): PeerCursor[] {
  const changes = new Map<string, PeerCursor>();
  if (!Array.isArray(rows) || rows.length > 20) return [];
  for (const row of rows) {
    if (!row || typeof row !== 'object') continue;
    const { memberId, displayName, lat, lng } = row;
    if (typeof memberId !== 'string' || !memberId || memberId === self ||
        typeof displayName !== 'string' || !displayName || [...displayName].length > 30) continue;
    const position = validPoint(lat, lng);
    if (position || (lat === null && lng === null)) {
      changes.set(memberId, { memberId, displayName, position });
    }
  }
  return [...changes.values()];
}
