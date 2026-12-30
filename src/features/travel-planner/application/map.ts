import type { Place, Stop } from '../domain/plan';

export type Position = { lat: number; lng: number };
export type Locate = (name: string) => Promise<Position | null>;

export function validPosition(place: Partial<Position>): place is Position {
  return (
    Number.isFinite(place.lat) &&
    Number.isFinite(place.lng) &&
    Math.abs(place.lat!) <= 90 &&
    Math.abs(place.lng!) <= 180 &&
    (place.lat !== 0 || place.lng !== 0)
  );
}

export async function locateStops(stops: Stop[], locate: Locate) {
  const pending = new Map<string, Promise<Position | null>>();
  function position(place: Place) {
    if (validPosition(place)) return place;
    // Unlocated private snapshots and user-entered labels must stay on this device.
    if (place.manual || !place.publicCatalog) return null;
    const name = place.name.trim();
    if (!name) return null;
    if (!pending.has(name))
      pending.set(
        name,
        locate(name).catch(() => null),
      );
    return pending.get(name)!;
  }
  return Promise.all(stops.map(async (stop) => ({ stop, position: await position(stop) })));
}

export type Located = Awaited<ReturnType<typeof locateStops>>;
