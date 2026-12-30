// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { SorimaruRoadview } from './SorimaruRoadview';

const pending: Array<(id: number | null) => void> = [];
const setPanoId = vi.fn();

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('kakao', { maps: {
    load: (ready: () => void) => ready(),
    LatLng: class {},
    Roadview: class { setPanoId = setPanoId; },
    RoadviewClient: class {
      getNearestPanoId(_position: unknown, _radius: number, done: (id: number | null) => void) {
        pending.push(done);
      }
    },
  } });
});

afterEach(() => {
  cleanup();
  pending.length = 0;
  vi.clearAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it('discards outdated coordinates and callbacks after unmount', () => {
  const view = render(<SorimaruRoadview mapX="127" mapY="37" />);
  view.rerender(<SorimaruRoadview mapX="128" mapY="36" />);
  act(() => pending[0](4));
  expect(setPanoId).not.toHaveBeenCalled();
  act(() => pending[1](5));
  expect(setPanoId).toHaveBeenCalledExactlyOnceWith(5, expect.anything());
  view.rerender(<SorimaruRoadview mapX="129" mapY="35" />);
  view.unmount();
  act(() => pending[2](6));
  expect(setPanoId).toHaveBeenCalledTimes(1);
});

it('offers retry without a fallback image and ignores late results after timeout', () => {
  render(<SorimaruRoadview mapX="127" mapY="37" />);
  act(() => vi.advanceTimersByTime(6000));
  fireEvent.click(screen.getByRole('button', { name: '현장 뷰 다시 불러오기' }));
  act(() => {
    pending[0](1);
    pending[1](2);
  });
  expect(setPanoId).toHaveBeenCalledExactlyOnceWith(2, expect.anything());
});
