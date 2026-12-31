// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { createElement } from 'react';
import { render } from '@testing-library/react';
import { PlannerMap } from '../presentation/PlannerMap';
import { locateStops } from '../application/map';
import { drawRoute, locate } from '../infrastructure/map';
import { example } from '../__fixtures__/example';

it('renders and switches days without duplicate React keys', () => {
  vi.stubEnv('NEXT_PUBLIC_KAKAO_MAP_KEY', 'test');
  const errors = vi.spyOn(console, 'error');
  try {
    const view = render(createElement(PlannerMap, { plan: example, day: 0 }));
    view.rerender(createElement(PlannerMap, { plan: example, day: 1 }));
    view.unmount();
    expect(errors.mock.calls.filter(([message]) => String(message).includes('same key'))).toEqual([]);
  } finally {
    errors.mockRestore();
    vi.unstubAllEnvs();
  }
});

afterEach(() => {
  vi.unstubAllGlobals();
});
it('does not send a manual place name to the geocoder', async () => {
  const search = vi.fn();
  const manual = { ...example.stops[0], manual: true, lat: undefined, lng: undefined };
  const points = await locateStops(
    [manual, { ...manual, lat: 35, lng: 126 }, { ...manual, manual: false, publicCatalog: false }],
    search,
  );
  expect(search).not.toHaveBeenCalled();
  expect(points.map((p) => p.position?.lat)).toEqual([undefined, 35, undefined]);
});
it('uses coordinates, deduplicates lookups and leaves failed stops unplaced', async () => {
  const [a, b, c] = example.stops;
  const search = vi.fn(async (name: string) => {
    if (name === b.name) throw Error();
    return { lat: 36, lng: 127 };
  });
  const points = await locateStops(
    [
      { ...a, lat: 35, lng: 126 },
      { ...b, publicCatalog: true, lat: undefined },
      { ...c, publicCatalog: true, lat: undefined },
      { ...c, publicCatalog: true, lat: undefined },
    ],
    search,
  );
  expect(search).toHaveBeenCalledTimes(2);
  expect(points.map((p) => p.position?.lat)).toEqual([35, undefined, 36, 36]);
});
it('matches the exact name and does not draw a route through an unknown location', async () => {
  const [a, b, c] = example.stops;
  const pins: HTMLButtonElement[] = [];
  const removed = vi.fn(),
    line = vi.fn(),
    hover = vi.fn(),
    select = vi.fn();
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal('kakao', {
    maps: {
      services: {
        Status: { OK: 'OK' },
        Places: class {
          keywordSearch(name: string, cb: (items: unknown[], status: string) => void) {
            cb(
              [
                { place_name: 'other', y: '36', x: '127' },
                { place_name: name, y: '35', x: '126' },
              ],
              'OK',
            );
          }
        },
      },
      CopyrightPosition: {},
      LatLng: class {},
      LatLngBounds: class {
        extend() {}
      },
      Polyline: line,
      CustomOverlay: class {
        constructor({ content }: { content: HTMLButtonElement }) {
          pins.push(content);
        }
        setMap = removed;
      },
    },
  });
  const position = await locate(a.name);
  expect(position).toEqual({ lat: 35, lng: 126 });
  const element = document.createElement('div');
  document.body.append(element);
  const view = document.createElement('div');
  const map = {
    relayout: vi.fn(), setCopyrightPosition: vi.fn(), setLevel: vi.fn(), setCenter: vi.fn(), panBy: vi.fn(),
    getProjection: () => ({ containerPointFromCoords: () => ({ x: 200, y: 0 }) }),
  };
  const clear = drawRoute(
    map,
    element,
    view,
    example,
    0,
    [
      { stop: a, position },
      { stop: b, position: null },
      { stop: c, position },
    ],
    'pin',
    select,
    hover,
    new Set([a.day + ':' + a.id]),
  );
  expect(line).not.toHaveBeenCalled();
  expect(pins).toHaveLength(2);
  expect(pins.map((pin) => 'enter' in pin.dataset)).toEqual([false, true]);
  pins[1].dispatchEvent(new Event('mouseenter'));
  expect(hover).toHaveBeenCalledWith(c.id);
  pins[1].click();
  expect(select).toHaveBeenCalledWith(c);
  // A floating panel covers the left 500px, so the pin moves to the middle of what is still visible.
  Object.defineProperty(view, 'offsetLeft', { value: 500 });
  pins[1].click();
  expect(map.panBy).toHaveBeenLastCalledWith(-300, 0);
  clear();
  expect(removed).toHaveBeenCalledTimes(2);
  element.remove();
});
