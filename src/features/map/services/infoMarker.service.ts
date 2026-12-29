import type {
  InfoPlaceItem,
  Item,
  PlaceCategory,
  ViewportItem,
  ViewportRenderMode,
} from '../types';

export function mapInfoCategoryToPlaceCategory(category?: string): PlaceCategory {
  const normalized = category?.toUpperCase() ?? '';
  if (normalized.includes('STAY')) return 'stay';
  if (normalized.includes('CAFE') || normalized === 'TEA_HOUSE' || normalized === 'COFFEE_SHOP') return 'cafe';
  if (normalized.includes('EXPERIENCE')) return 'experience';
  if (normalized.includes('FOOD') || normalized.endsWith('RESTAURANT')) return 'food';
  if (normalized.includes('MARKET')) return 'market';
  if (normalized.includes('FESTIVAL')) return 'festival';
  if (normalized.includes('CULTURE') || normalized.includes('HISTORIC')) return 'culture';
  return 'spot';
}

function cuisineLabel(category?: string): Item['cuisineLabel'] {
  if (category === 'TEA_HOUSE') return '찻집';
  if (category === 'KOREAN_RESTAURANT') return '한식';
}

function isHanokInfoCategory(category: string | undefined, name: string): boolean {
  const normalized = category?.toUpperCase() ?? '';
  // Legacy revisions used HANOK_CAFE for bakeries and tea houses as well (#888).
  if (normalized === 'HANOK_CAFE') return name.includes('한옥');
  return (normalized.startsWith('HANOK') && normalized !== 'HANOK_EXPERIENCE') || category?.includes('한옥') === true;
}

export function mapInfoPlaceToItem(place: InfoPlaceItem): Item {
  return {
    id: place.placeId,
    name: place.name,
    category: mapInfoCategoryToPlaceCategory(place.category),
    cuisineLabel: cuisineLabel(place.category),
    lat: place.coordinates.lat,
    lng: place.coordinates.lng,
    addr: place.region?.name ?? '',
    image: place.thumbnailUrl,
    tel: null,
    dist: null,
    isTraditional: isHanokInfoCategory(place.category, place.name),
    savedByMe: place.savedByMe,
  };
}

export function selectInfoMarkerItems(
  renderMode: ViewportRenderMode | null,
  viewportItems: ViewportItem[],
): Item[] {
  if (getInfoPlaceMarkerPresentation(renderMode) !== 'full') return [];

  return viewportItems.flatMap((item) => {
    if (item.type !== 'PLACE' || !item.placeId) return [];
    return [{
      id: item.placeId,
      name: item.name,
      category: mapInfoCategoryToPlaceCategory(item.category),
      cuisineLabel: cuisineLabel(item.category),
      lat: item.center.lat,
      lng: item.center.lng,
      addr: '',
      image: item.thumbnailUrl ?? null,
      tel: null,
      dist: null,
      isTraditional: isHanokInfoCategory(item.category, item.name ?? ''),
    }];
  });
}

export function getInfoPlaceMarkerPresentation(
  renderMode: ViewportRenderMode | null,
): 'full' | 'hidden' {
  return renderMode === 'PLACE' || renderMode === 'CLUSTER' ? 'full' : 'hidden';
}
