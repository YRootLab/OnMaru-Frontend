// @vitest-environment jsdom

import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { useMapStore } from '../hooks/useMapStore';
import PlaceMarkers from './PlaceMarkers';

const mockLocale = vi.hoisted(() => ({ value: 'ko' }));
vi.mock('next-intl', () => ({
  useLocale: () => mockLocale.value,
  useTranslations: () => (key: string, params?: { min?: number }) => {
    if (key === 'walkMin') return mockLocale.value === 'en' ? `${params?.min} min walk` : `도보 ${params?.min}분`;
    if (key === 'driveMin') return mockLocale.value === 'en' ? `${params?.min} min drive` : `차량 ${params?.min}분`;
    if (key === 'fromYou') return mockLocale.value === 'en' ? 'From you' : '내 위치에서';
    if (key === 'fromMapCenter') return mockLocale.value === 'en' ? 'From map center' : '지도 중심에서';
    return key;
  },
}));
vi.mock('../presentation/mapPlaceFocus', () => ({ focusMapOnPlace: vi.fn() }));
vi.mock('gsap', () => ({ gsap: { set: vi.fn(), fromTo: vi.fn() } }));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  mockLocale.value = 'ko';
  useMapStore.setState(useMapStore.getInitialState());
});

it('reuses a touch marker across selection patches and detaches it on unmount', () => {
  const setMap = vi.fn();
  const setZIndex = vi.fn();
  const elements: HTMLElement[] = [];
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  vi.stubGlobal('kakao', {
    maps: {
      LatLng: class {},
      CustomOverlay: class {
        setMap = setMap;
        setZIndex = setZIndex;
        constructor(options: { content: HTMLElement }) {
          elements.push(options.content.querySelector('.om-pin')!);
        }
      },
    },
  });
  useMapStore.setState({
    mode: 'info', map: {}, viewportRenderMode: 'PLACE', isWarmthWriteOpen: true,
    viewportItems: [{ type: 'PLACE', placeId: 'place', name: 'Hanok', center: { lat: 35, lng: 127 } }],
  });
  const view = render(<PlaceMarkers />);
  const marker = elements[0];
  fireEvent.click(marker);
  expect(marker.dataset.hovered).toBe('true');
  expect(marker.dataset.detail).toBe('false');
  expect(marker.querySelectorAll('.om-pin-hover-card')).toHaveLength(1);
  fireEvent.click(marker);
  expect(marker.dataset.detail).toBe('true');
  expect(useMapStore.getState().sheetSnap).toBe('full');
  expect(elements).toHaveLength(1);
  view.unmount();
  expect(setMap).toHaveBeenLastCalledWith(null);
  setZIndex.mockClear();
  fireEvent.blur(marker);
  expect(setZIndex).not.toHaveBeenCalled();
});

it('updates marker name and travel estimate when locale changes', () => {
  const elements: HTMLElement[] = [];
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  vi.stubGlobal('kakao', {
    maps: {
      LatLng: class {},
      CustomOverlay: class {
        setMap = vi.fn();
        setZIndex = vi.fn();
        constructor(options: { content: HTMLElement }) {
          elements.push(options.content.querySelector('.om-pin')!);
        }
      },
    },
  });
  useMapStore.setState({
    mode: 'info',
    map: {},
    viewportRenderMode: 'PLACE',
    searchCenter: { lat: 35.0, lng: 127.0 },
    viewportItems: [{ type: 'PLACE', placeId: 'p1', name: '북촌 한옥', center: { lat: 35.005, lng: 127.0 } }],
  });
  const view = render(<PlaceMarkers />);
  expect(elements[0].querySelector('.om-pin-name')?.textContent).toBe('북촌 한옥');
  expect(elements[0].querySelector('.om-pin-dist')?.textContent).toContain('도보');

  mockLocale.value = 'en';
  view.rerender(<PlaceMarkers />);
  expect(elements).toHaveLength(2);
  expect(elements[1].querySelector('.om-pin-name')?.textContent).toBe('Bukchon Hanok');
  expect(elements[1].querySelector('.om-pin-dist')?.textContent).toContain('min walk');
});
