import { describe, expect, it } from 'vitest';
import { getInfoPlaceMarkerPresentation, mapInfoPlaceToItem, selectInfoMarkerItems } from './infoMarker.service';
import type { ViewportItem } from '../types';

const placeItem: ViewportItem = {
  type: 'PLACE',
  placeId: 'canonical-1',
  name: '한옥 장소',
  category: 'HANOK',
  center: { lat: 37.5, lng: 127 },
  thumbnailUrl: null,
};

describe('selectInfoMarkerItems', () => {
  it.each(['REGION', 'DISTRICT'] as const)(
    'does not turn the national list into markers in %s mode',
    (renderMode) => {
      expect(selectInfoMarkerItems(renderMode, [placeItem])).toEqual([]);
    },
  );

  it.each([
    ['TEA_HOUSE', 'cafe', '찻집'],
    ['KOREAN_RESTAURANT', 'food', '한식'],
    ['TRADITIONAL_MARKET', 'market', undefined],
  ])('maps %s to the correct pin', (category, expected, cuisineLabel) => {
    expect(selectInfoMarkerItems('CLUSTER', [{ ...placeItem, category }]))
      .toMatchObject([{ category: expected, cuisineLabel, isTraditional: false }]);
  });

  it('opens individual places in mixed H3 results', () => {
    expect(selectInfoMarkerItems('CLUSTER', [placeItem])).toMatchObject([{ id: 'canonical-1' }]);
  });

  it('maps only canonical PLACE viewport items at the PLACE render bucket', () => {
    const aggregate: ViewportItem = {
      type: 'CLUSTER',
      name: '서울',
      count: 20,
      center: { lat: 37.5, lng: 127 },
    };

    expect(selectInfoMarkerItems('PLACE', [aggregate, placeItem])).toEqual([
      expect.objectContaining({ id: 'canonical-1', name: '한옥 장소', lat: 37.5, lng: 127 }),
    ]);
  });
});

describe('mapInfoPlaceToItem', () => {
  it('preserves the Hanok category as the traditional-place signal', () => {
    const place = {
      placeId: 'hanok-1',
      name: 'Hanok place',
      category: 'HANOK',
      coordinates: { lat: 37.5, lng: 127 },
      region: { regionCode: '11', name: 'Seoul' },
      thumbnailUrl: null,
      summary: '',
    };

    expect(mapInfoPlaceToItem(place).isTraditional).toBe(true);
  });
});

describe('getInfoPlaceMarkerPresentation', () => {
  it('keeps PLACE responses as complete markers without a compact icon-only state', () => {
    expect(getInfoPlaceMarkerPresentation('PLACE')).toBe('full');
  });

  it.each(['DISTRICT', 'REGION', null] as const)(
    'hides place markers after the %s response replaces them',
    (renderMode) => {
      expect(getInfoPlaceMarkerPresentation(renderMode)).toBe('hidden');
    },
  );
});
