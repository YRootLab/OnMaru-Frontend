import { DEFAULT_CENTER } from '@/features/map/hooks/useMapStore';
import { MAP_LOAD_TIMEOUT_MS } from '@/features/map/infrastructure/fetchMapPlaces';
import type { KakaoMap } from '@/features/map/types';
import { validPosition, type Located, type Locate } from '../application/map';
import { dayColor, type Plan, type Stop } from '../domain/plan';

type Match = { x: string; y: string; place_name: string };
const normalize = (text: string) => text.replace(/\s/g, '').toLowerCase();

export const locate: Locate = (name) =>
  new Promise((resolve, reject) => {
    const services = window.kakao.maps.services;
    const search = new services.Places();
    const timer = window.setTimeout(() => reject(Error('Timeout')), MAP_LOAD_TIMEOUT_MS);
    search.keywordSearch(name, (results: Match[], status: string) => {
      window.clearTimeout(timer);
      if (status !== services.Status.OK || !Array.isArray(results)) return resolve(null);
      const matches = results.filter((item) => normalize(item.place_name || '') === normalize(name));
      const match = matches.length === 1 ? matches[0] : results.length === 1 ? results[0] : null;
      if (!match?.y || !match.x) return resolve(null);
      const point = { lat: Number(match.y), lng: Number(match.x) };
      resolve(validPosition(point) ? point : null);
    });
  });

export function initialize(container: HTMLElement, ready: (map: KakaoMap) => void, failed: () => void) {
  const maps = window.kakao?.maps;
  if (!maps?.load) return failed();
  maps.load(() => {
    if (!container.isConnected) return;
    try {
      ready(
        new maps.Map(container, {
          center: new maps.LatLng(DEFAULT_CENTER.lat, DEFAULT_CENTER.lng),
          level: 12,
        }),
      );
    } catch {
      failed();
    }
  });
}

export function drawRoute(
  map: KakaoMap,
  element: HTMLElement,
  plan: Plan,
  day: number,
  points: Located,
  pinClass: string,
  select: (stop: Stop) => void,
) {
  const maps = window.kakao.maps;
  const bounds = new maps.LatLngBounds();
  const overlays: { setMap: (map: null) => void }[] = [];
  const cleanup = () => overlays.forEach((item) => item.setMap(null));
  type Coordinate = { getLat(): number; getLng(): number };
  let first: Coordinate | undefined;
  let previous: Coordinate | null = null;
  let previousDay = -1;
  let index = 0;
  const unique = new Set<string>();
  try {
    for (const { stop, position } of points) {
      if (previousDay !== stop.day) {
        previous = null;
        index = 0;
        previousDay = stop.day;
      }
      index++;
      if (!position) {
        previous = null;
        continue;
      }
      const here = new maps.LatLng(position.lat, position.lng);
      first ??= here;
      unique.add(position.lat + ',' + position.lng);
      bounds.extend(here);
      const color = dayColor(plan, stop.day);
      const active = stop.day === day;
      if (previous)
        overlays.push(
          new maps.Polyline({
            map,
            path: [previous, here],
            strokeWeight: 4,
            strokeColor: color,
            strokeOpacity: active ? 0.9 : 0.45,
            strokeStyle: 'shortdash',
          }),
        );
      previous = here;
      const pin = document.createElement('button');
      pin.type = 'button';
      pin.className = pinClass;
      pin.style.backgroundColor = color;
      pin.style.opacity = active ? '1' : '0.65';
      pin.textContent = String(index);
      pin.setAttribute('aria-label', stop.day + 1 + '일차 ' + index + '번 ' + stop.name);
      const label = document.createElement('span');
      label.textContent = stop.name;
      pin.append(label);
      pin.onclick = () => {
        map.setCenter(here);
        select(stop);
      };
      overlays.push(
        new maps.CustomOverlay({
          map,
          position: here,
          content: pin,
          clickable: true,
          zIndex: active ? 5 : 2,
        }),
      );
    }
    const fit = () => {
      map.relayout();
      if (unique.size > 1) {
        const pad = Math.min(80, element.clientHeight / 4);
        map.setBounds(bounds, pad, 64, pad, 64);
      } else if (first) {
        map.setLevel(4);
        map.setCenter(first);
      }
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(element);
    return () => {
      observer.disconnect();
      cleanup();
    };
  } catch (error) {
    cleanup();
    throw error;
  }
}
