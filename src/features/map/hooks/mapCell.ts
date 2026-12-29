import { latLngToCell } from 'h3-js';

// Finer than the server's aggregate cells so a small pan still changes results.
export function mapCell(lat: number, lng: number, level: number) {
  return latLngToCell(lat, lng, Math.max(5, Math.min(13, 14 - Math.floor(level * 0.8))));
}

export function boundsKey(bounds: string, level: number) {
  const [west, south, east, north] = bounds.split(',').map(Number);
  return [level, mapCell(south, west, level), mapCell(north, east, level)].join('/');
}
