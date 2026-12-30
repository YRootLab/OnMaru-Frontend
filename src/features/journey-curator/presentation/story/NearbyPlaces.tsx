import styled from '@emotion/styled';
import { nearbyLabels, useNearbyPlaces, type NearbyCategory } from '../../hooks/useNearbyPlaces';
import type { GeoPoint, PlaceResource } from '../../types/exploration.types';

const Panel = styled.section`
  margin: 12px 0; font-size: 14px; line-height: 1.6; overflow-wrap: anywhere;
  button { margin: 4px 0 4px 6px; padding: 7px 12px; border-radius: 18px;
    border: 1px solid #d1d5db; color: inherit; background: transparent; cursor: pointer; }
  button[aria-pressed=true] { color: white; background: #244e43; }
  ul { padding: 0; list-style: none; }
  li { padding: 8px 0; border-bottom: 1px solid #e5e7eb; }
  small { display: block; font-size: 13px; }
`;

export function NearbyPlaces({ place, point, english = false }: { place: PlaceResource; point: GeoPoint; english?: boolean }) {
  const { category, result, select } = useNearbyPlaces(point, place.ref.id);
  return (
    <Panel aria-label={english ? `Places near ${place.title}` : place.title + ' 주변 검색'}>
      {english ? "Nearby" : "주변"}
      {(Object.keys(nearbyLabels) as NearbyCategory[]).map(key => (
        <button key={key} type="button" aria-pressed={category === key} onClick={() => select(key)}>
          {english ? ({FOOD:"Food",CAFE:"Cafés",STAY:"Stays"}[key]) : nearbyLabels[key]}
        </button>
      ))}
      <div role="status">
        {category && (!result ? (english ? 'Finding nearby places…' : '주변 장소를 찾고 있어요.') :
          result === 'error' ? (english ? 'Search failed. Please try again.' : '검색에 실패했어요. 잠시 후 다시 선택해 주세요.') :
          !result.items.length ? (english ? 'No places found within 1 km.' : '1km 안에서 찾은 장소가 없어요.') :
          <>
            <small>{english ? `Straight-line distance from ${place.title} · Radius ${result.radiusM}m` : `${place.title} 기준 직선거리 · 반경 ${result.radiusM === 500 ? "500m" : "1km"}`}</small>
            <ul>{result.items.map(item => (
              <li key={item.placeId}>
                <strong>{item.name}</strong> · {item.distanceM}m
                <small>{item.address} · {item.provider === 'SEMAS' ? (english ? 'SEMAS' : '소상공인시장진흥공단') : (english ? 'OnMaru' : '온마루')}</small>
              </li>
            ))}</ul>
          </>)}
      </div>
    </Panel>
  );
}
