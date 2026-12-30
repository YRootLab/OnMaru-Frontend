// @vitest-environment jsdom

import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { useMapStore } from '../hooks/useMapStore';
import PlaceMarkers from './PlaceMarkers';

vi.mock('../presentation/mapPlaceFocus', () => ({ focusMapOnPlace: vi.fn() }));
vi.mock('gsap', () => ({ gsap: { set: vi.fn(), fromTo: vi.fn() } }));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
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
