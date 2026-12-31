import { DEFAULT_CENTER } from '@/features/map/public/stores';
import { MAP_LOAD_TIMEOUT_MS } from '@/features/map/public/places';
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

export function initialize(container: HTMLElement, ready: (map: KakaoMap) => void, failed: () => void, view = container) {
  const maps = window.kakao?.maps;
  if (!maps?.load) return failed();
  maps.load(() => {
    if (!container.isConnected) return;
    try {
      const map = new maps.Map(container, {
        center: new maps.LatLng(DEFAULT_CENTER.lat, DEFAULT_CENTER.lng),
        level: 12,
      });
      center(map, container, view);
      ready(map);
    } catch {
      failed();
    }
  });
}

/** Middle of the part of the map that the floating panel and menus leave visible. */
const middle = (view: HTMLElement) => ({
  x: view.offsetLeft + view.clientWidth / 2,
  y: view.offsetTop + view.clientHeight / 2,
});
/** Moves whatever is at the centre of the whole map to the middle of its visible part. */
function center(map: KakaoMap, element: HTMLElement, view: HTMLElement) {
  const { x, y } = middle(view);
  map.panBy(element.clientWidth / 2 - x, element.clientHeight / 2 - y);
}

export function drawRoute(
  map: KakaoMap,
  element: HTMLElement,
  view: HTMLElement,
  plan: Plan,
  day: number,
  points: Located,
  pinClass: string,
  select: (stop: Stop) => void,
  hover?: (stopId?: string) => void,
  // Stops already on the map. Only new ones animate, so an edit does not replay the whole route.
  seen = new Set<string>(),
) {
  const maps = window.kakao.maps;
  const bounds = new maps.LatLngBounds();
  const overlays: { setMap: (map: null) => void }[] = [];
  const timers: ReturnType<typeof setTimeout>[] = [];
  let ended = false;
  const cleanup = () => {
    ended = true;
    timers.forEach(clearTimeout);
    overlays.forEach((item) => item.setMap(null));
  };
  const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let entering = 0;
  function grow(line: { setPath(path: unknown[]): void }, from: Coordinate, to: Coordinate, delay: number) {
    timers.push(
      setTimeout(() => {
        const began = performance.now();
        const step = (now: number) => {
          if (ended) return;
          const t = Math.min(1, Math.max(0, (now - began) / 260));
          line.setPath([
            from,
            new maps.LatLng(
              from.getLat() + (to.getLat() - from.getLat()) * t,
              from.getLng() + (to.getLng() - from.getLng()) * t,
            ),
          ]);
          if (t < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }, delay),
    );
  }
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
      const key = stop.day + ':' + stop.id;
      const fresh = !still && !seen.has(key);
      seen.add(key);
      const delay = fresh ? entering++ * 140 : 0;
      if (previous) {
        const line = new maps.Polyline({
          map,
          path: [previous, fresh ? previous : here],
          strokeWeight: 4,
          strokeColor: color,
          strokeOpacity: active ? 0.9 : 0.45,
          strokeStyle: 'shortdash',
        });
        overlays.push(line);
        if (fresh) grow(line, previous, here, delay);
      }
      previous = here;
      const pin = document.createElement('button');
      pin.type = 'button';
      pin.className = pinClass;
      pin.dataset.stop = stop.id;
      if (fresh) {
        pin.dataset.enter = '';
        pin.style.animationDelay = delay + 'ms';
      }
      pin.style.setProperty('--pin', color);
      pin.style.backgroundColor = color;
      pin.style.opacity = active ? '1' : '0.65';
      pin.textContent = String(index);
      pin.setAttribute('aria-label', stop.day + 1 + '일차 ' + index + '번 ' + stop.name);
      const label = document.createElement('span');
      label.textContent = stop.name;
      pin.append(label);
      pin.onclick = () => {
        const at = map.getProjection().containerPointFromCoords(here);
        const { x, y } = middle(view);
        map.panBy(at.x - x, at.y - y);
        select(stop);
      };
      pin.onmouseenter = () => hover?.(stop.id);
      pin.onmouseleave = () => hover?.();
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
      const { offsetLeft: left, offsetTop: top, clientWidth: width, clientHeight: height } = view;
      // The floating panel covers the bottom left, where the Kakao logo sits by default.
      map.setCopyrightPosition(maps.CopyrightPosition[left ? 'BOTTOMRIGHT' : 'BOTTOMLEFT'], !!left);
      if (unique.size > 1) {
        const pad = Math.min(80, height / 4);
        map.setBounds(
          bounds,
          top + pad,
          element.clientWidth - left - width + 64,
          element.clientHeight - top - height + pad,
          left + 64,
        );
      } else if (first) {
        map.setLevel(4);
        map.setCenter(first);
        center(map, element, view);
      }
    };
    fit();
    // Wait for the panel to stop moving, so the map does not jump while it is dragged.
    let settle: ReturnType<typeof setTimeout> | undefined;
    const observer = new ResizeObserver(() => {
      clearTimeout(settle);
      settle = setTimeout(fit, 150);
    });
    observer.observe(element);
    observer.observe(view);
    return () => {
      clearTimeout(settle);
      observer.disconnect();
      cleanup();
    };
  } catch (error) {
    cleanup();
    throw error;
  }
}
