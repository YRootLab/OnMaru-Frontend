import { NextResponse } from 'next/server';
import { PlaceService, PLACE_CATEGORIES } from '@/features/map/services/place.service';
import { getCuratedPlace } from '@/features/map/data/curatedPlaces';
import { seedWarmth } from '@/features/map/warmth/seed';
import { distanceInMeters } from '@/features/map/utils/geo';
import type { Item, PlaceCategory } from '@/features/map/types';








function fallbackPlaces(lat: number, lng: number): Item[] {

  const seen = new Set<string>();

  return seedWarmth()
    .filter((s) => {
      const key = s.placeId || s.id;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .map((s) => {
      const curated = getCuratedPlace(s.placeId || s.id, s.placeName);

      return {
        id: s.placeId || s.id,
        name: s.placeName,
        category: 'spot' as PlaceCategory,
        lat: s.lat,
        lng: s.lng,
        addr: curated?.addr1 ?? '',
        image: curated?.images?.[0] ?? null,
        tel: null,
        dist: Math.round(distanceInMeters({ lat, lng }, { lat: s.lat, lng: s.lng })),
        isTraditional: true,
      };
    })







    .sort((a, b) => a.dist - b.dist)
    .slice(0, 60);
}





export async function GET(request: Request) {
  const q = new URL(request.url).searchParams;
  const lat = Number(q.get('lat'));
  const lng = Number(q.get('lng'));
  const radius = Number(q.get('radius')) || 3000;
  const raw = q.get('category');
  const category = PLACE_CATEGORIES.includes(raw as PlaceCategory)
    ? (raw as PlaceCategory)
    : null;

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return NextResponse.json(
      {
        items: [],
        degraded: false,
        error: {
          code: 'INVALID_COORDINATES',
          message: '지도 좌표를 확인해 주세요.',
        },
      },
      { status: 400 },
    );
  }

  try {
    const items = await PlaceService.getNearbyPlaces({ lat, lng, radius, category });
    return NextResponse.json({ items });
  } catch (error) {

    // 대체 목록은 모두 일반 장소라서 축제 요청에는 섞지 않는다.
    const fallback = category === 'festival' ? [] : fallbackPlaces(lat, lng);
    const message = error instanceof Error ? error.message : '장소 목록을 불러오지 못했습니다';

    return NextResponse.json({
      items: fallback,
      degraded: true,
      error: {
        code: 'MAP_PLACES_UNAVAILABLE',
        message,
      },
    }, { status: fallback.length > 0 ? 200 : 503 });
  }
}
