// @vitest-environment jsdom
import React from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { SavedPlaces } from './SavedPlaces';

const mocks = vi.hoisted(() => ({
  request: vi.fn(),
  state: { bookmarks: [] as object[], placeStatus: 'ready', retryPlaces: vi.fn() },
}));
vi.mock('@/features/auth', () => ({ useAuth: () => ({ isLoggedIn: true }) }));
vi.mock('@/features/map/public/stores', () => ({
  useBookmarkSync: () => {},
  useBookmarkStore: (select: (state: typeof mocks.state) => unknown) => select(mocks.state),
}));
vi.mock('@/shared/api', () => ({ apiRequest: mocks.request }));
vi.mock('./VisitPanel', () => ({ Thumb: () => null }));

beforeEach(() => {
  vi.stubGlobal('React', React);
  mocks.request.mockReset();
  mocks.state.bookmarks = [1, 2, 3, 4].map((n) => ({
    id: 'p-' + n, name: '장소' + n, category: 'HISTORIC_SITE', addr: '전주', savedAt: n,
  }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('opens a saved place with its position, and can be retried after a failure', async () => {
  mocks.request.mockRejectedValueOnce(new Error('offline'));
  const choose = vi.fn();
  render(<SavedPlaces choose={choose} />);
  expect(screen.queryByText('장소4')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: '4곳 모두 보기' }));
  fireEvent.click(screen.getByRole('button', { name: /장소4/ }));
  await screen.findByRole('alert');
  expect(choose).not.toHaveBeenCalled();
  mocks.request.mockResolvedValue({ address: '전주시', coordinates: { lat: 35.8, lng: 127.1 } });
  fireEvent.click(screen.getByRole('button', { name: /장소4/ }));
  await waitFor(() =>
    expect(choose).toHaveBeenCalledWith({
      source: 'MANUAL', name: '장소4', category: 'SIGHT', address: '전주시', point: { lat: 35.8, lng: 127.1 },
    }),
  );
});

it('does not open a place after the panel is closed, or while read only', async () => {
  let finish!: (value: object) => void;
  mocks.request.mockReturnValue(new Promise((resolve) => { finish = resolve; }));
  const choose = vi.fn();
  const view = render(<SavedPlaces choose={choose} readOnly />);
  fireEvent.click(screen.getByRole('button', { name: /장소1/ }));
  expect(mocks.request).not.toHaveBeenCalled();
  view.rerender(<SavedPlaces choose={choose} />);
  fireEvent.click(screen.getByRole('button', { name: /장소1/ }));
  view.unmount();
  finish({ coordinates: null });
  await Promise.resolve();
  await Promise.resolve();
  expect(choose).not.toHaveBeenCalled();
});
