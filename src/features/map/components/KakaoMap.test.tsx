// @vitest-environment jsdom

import React from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MapLoadError } from '../application/mapLoadError';
import { useMapStore } from '../hooks/useMapStore';
import KakaoMap from './KakaoMap';

const sdk = vi.hoisted(() => ({ init: vi.fn(), reset: vi.fn() }));

vi.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
vi.mock('next/navigation', () => ({ useSearchParams: () => new URLSearchParams() }));
vi.mock('next/script', () => ({
  default: (props: { onReady?: () => void; onError?: () => void; src: string }) => (
    <button type="button" data-testid="kakao-sdk" data-src={props.src} onClick={props.onReady} onDoubleClick={props.onError} />
  ),
}));
vi.mock('@/design-system/ThemeProvider', () => ({
  useOnmaruTheme: () => ({ mode: 'light', setMode: vi.fn() }),
}));
vi.mock('@/features/map/hooks/useKakaoMap', () => ({
  KAKAO_SDK_SRC: 'https://example.test/kakao-sdk.js',
  useKakaoMap: () => ({ initMap: sdk.init, resetMapInitialization: sdk.reset }),
}));

beforeEach(() => {
  vi.useFakeTimers();
  useMapStore.setState({ map: null, panelOpen: true, isSearchDirty: false, loading: true, placeLoadError: null });
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.clearAllMocks();
});

describe('KakaoMap SDK failure state', () => {
  it('clears marker focus and detail when the bare map is clicked', () => {
    const listeners = new Map<string, () => void>();
    const map = { relayout: vi.fn(), getLevel: vi.fn(() => 9) };
    Object.assign(window, {
      kakao: {
        maps: {
          event: {
            addListener: vi.fn((_map: unknown, event: string, listener: () => void) => {
              listeners.set(event, listener);
            }),
            removeListener: vi.fn(),
          },
        },
      },
    });
    useMapStore.setState({
      map,
      selectedId: 'selected-place',
      hoveredId: 'selected-place',
      detailId: 'selected-place',
    });

    render(<KakaoMap />);
    act(() => listeners.get('click')?.());

    expect(useMapStore.getState()).toMatchObject({
      selectedId: null,
      hoveredId: null,
      detailId: null,
    });
  });

  it('replaces the pending canvas with an error after 25 seconds', () => {
    render(<KakaoMap />);
    expect(screen.queryByText('지도를 지금 불러올 수 없어요')).toBeNull();

    act(() => { vi.advanceTimersByTime(10_000); });
    expect(screen.getByTestId('kakao-sdk').getAttribute('data-src')).toContain('omRetry=1');
    act(() => { vi.advanceTimersByTime(14_999); });
    expect(screen.queryByText('지도를 지금 불러올 수 없어요')).toBeNull();
    act(() => { vi.advanceTimersByTime(1); });
    expect(screen.getByText('지도를 지금 불러올 수 없어요')).toBeTruthy();
    expect(useMapStore.getState()).toMatchObject({
      loading: true,
      placeLoadError: null,
    });

    fireEvent.click(screen.getByTestId('kakao-sdk'));
    expect(sdk.init).not.toHaveBeenCalled();
    expect(screen.getByText('지도를 지금 불러올 수 없어요')).toBeTruthy();
  });

  it('automatically retries the first SDK network error with a cache-busting URL', () => {
    render(<KakaoMap />);
    fireEvent.doubleClick(screen.getByTestId('kakao-sdk'));

    expect(screen.queryByText('지도를 지금 불러올 수 없어요')).toBeNull();
    expect(screen.getByTestId('kakao-sdk').getAttribute('data-src')).toContain('omRetry=1');
    expect(sdk.reset).toHaveBeenCalledOnce();
  });

  it('shows the SDK error after the automatic retry also fails and supports manual retry', () => {
    render(<KakaoMap />);
    fireEvent.doubleClick(screen.getByTestId('kakao-sdk'));
    fireEvent.doubleClick(screen.getByTestId('kakao-sdk'));
    expect(screen.getByText('지도를 지금 불러올 수 없어요')).toBeTruthy();
    const retry = screen.getByRole('button', { name: '지도 다시 불러오기' });
    expect(document.activeElement).toBe(retry);
    sdk.reset.mockClear();

    fireEvent.click(screen.getByRole('button', { name: '지도 다시 불러오기' }));
    expect(screen.queryByText('지도를 지금 불러올 수 없어요')).toBeNull();
    expect(sdk.reset).toHaveBeenCalledOnce();
    expect(useMapStore.getState()).toMatchObject({ loading: true, placeLoadError: null });
  });

  it('keeps keyboard focus in an active place list when loading fails', () => {
    render(<><button type="button">Place list</button><KakaoMap /></>);
    const list = screen.getByRole('button', { name: 'Place list' });
    list.focus();
    act(() => { vi.advanceTimersByTime(10_000); });
    act(() => { vi.advanceTimersByTime(15_000); });
    expect(screen.getByRole('button', { name: '지도 다시 불러오기' })).toBeTruthy();
    expect(document.activeElement).toBe(list);
  });

  it('keeps loading non-blocking when retrying with existing places', () => {
    useMapStore.setState({
      items: [{
        id: 'stale-place', name: '이전에 불러온 한옥', category: 'spot', lat: 37.5, lng: 127,
        addr: '서울', image: null, tel: null, dist: 100,
      }],
      loading: false,
      placeLoadError: new MapLoadError('unavailable', 503),
    });
    render(<KakaoMap />);
    fireEvent.doubleClick(screen.getByTestId('kakao-sdk'));
    fireEvent.doubleClick(screen.getByTestId('kakao-sdk'));

    fireEvent.click(screen.getByRole('button', { name: '지도 다시 불러오기' }));

    expect(useMapStore.getState()).toMatchObject({
      loading: false,
      placeLoadError: { kind: 'unavailable' },
    });
  });
});

vi.mock('@/i18n/useExploreCopy', async () => {
  const { createTranslator } = await vi.importActual<typeof import('next-intl')>('next-intl');
  const messages = (await import('../../../../messages/ko.json')).default;
  return { useExploreCopy: () => createTranslator({locale:'ko', messages, namespace:'exploreCopy'}) };
});
