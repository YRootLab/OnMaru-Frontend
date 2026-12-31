import type { ManualVisit } from '@/features/planner/application/planner';
import { validPosition } from './map';

export type SavedPlace = { id: string; name: string; category?: string; address?: string };
export type SavedVisit = ManualVisit & { address: string };

export function savedCategory(category = ''): ManualVisit['category'] {
  if (category.includes('CAFE')) return 'CAFE';
  if (category.includes('FOOD')) return 'FOOD';
  if (/STAY|HOTEL/.test(category)) return 'STAY';
  return category.startsWith('HANOK') ? 'HANOK' : 'SIGHT';
}

/**
 * Saved places go in by name and position, not by ID: the planner catalog has no sights,
 * and the server rejects an ID that is missing from it.
 */
export function savedVisit(place: SavedPlace, position?: { lat: number; lng: number } | null): SavedVisit {
  return {
    source: 'MANUAL',
    name: place.name.trim().slice(0, 80),
    category: savedCategory(place.category),
    address: place.address ?? '',
    ...(position && validPosition(position) ? { point: { lat: position.lat, lng: position.lng } } : {}),
  };
}
