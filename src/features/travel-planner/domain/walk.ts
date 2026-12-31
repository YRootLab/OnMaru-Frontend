type Point = { lat: number; lng: number };
type Visit = Partial<Point> & { name: string; placeId?: string };

// Streets are longer than the straight line, and visitors walk about 4 km/h.
const DETOUR = 1.3;
const METERS_PER_MINUTE = 4000 / 60;
const FAR_MINUTES = 30;

export function distanceKm(a: Point, b: Point) {
  const y = (a.lat - b.lat) * 111.2;
  const x = (a.lng - b.lng) * 111.2 * Math.cos((a.lat * Math.PI) / 180);
  return Math.hypot(x, y);
}

const located = (visit: Visit): visit is Visit & Point =>
  Number.isFinite(visit.lat) && Number.isFinite(visit.lng) && (visit.lat !== 0 || visit.lng !== 0);

/** Rough walk between two visits. It is shown only, never saved as the travel time. */
export function walk(from: Visit, to: Visit) {
  if (!located(from) || !located(to)) return null;
  const meters = distanceKm(from, to) * 1000 * DETOUR;
  const min = Math.max(1, Math.ceil(meters / METERS_PER_MINUTE));
  const far = min > FAR_MINUTES;
  // Names typed by the member stay on this device; only catalog names go into the link.
  const end = (visit: Visit & Point, fallback: string) =>
    [encodeURIComponent(visit.placeId ? visit.name : fallback), visit.lat, visit.lng].join(',');
  return {
    min,
    far,
    distance:
      meters < 995 ? Math.max(10, Math.round(meters / 10) * 10) + 'm' : (meters / 1000).toFixed(1) + 'km',
    // Opens on foot, or by public transport when the walk is too long.
    href: `https://map.kakao.com/link/by/${far ? 'traffic' : 'walk'}/${end(from, '출발')}/${end(to, '도착')}`,
  };
}
