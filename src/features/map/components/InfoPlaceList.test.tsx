// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { InfoPlaceItem } from '../types';
import { useMapStore } from '../hooks/useMapStore';

const { listInfoPlaces, loadMapViewport, useFestivals } = vi.hoisted(() => ({
  listInfoPlaces: vi.fn(),
  loadMapViewport: vi.fn(),
  useFestivals: vi.fn(),
}));

vi.mock('../services/infoMap.service', () => ({ listInfoPlaces, loadMapViewport }));

vi.mock('next-intl', () => ({
  useLocale: () => 'ko',
  useTranslations: () => (key: string) => key,
}));

vi.mock('./PlaceListItem', () => ({
  PlaceListItem: ({ item }: { item: { name: string } }) => <li>{item.name}</li>,
}));

vi.mock('./feed/LiveNoticeBanner', () => ({ default: () => <div>실시간 한옥 소식</div> }));
vi.mock('./feed/FestivalExhibitionCarousel', () => ({ default: () => <div>축제·기획전</div> }));
vi.mock('@/features/journey-curator/hooks/useHomeData', () => ({ useFestivals }));
vi.mock('./feed/SorimaruSpotlightBanner', () => ({ default: () => <div>이번 주 소리마루</div> }));
vi.mock('./feed/TodayHanokHero', () => ({ default: () => <div>오늘의 한옥</div> }));
vi.mock('./feed/SmartAroundFeed', () => ({ default: () => <div>추천 한옥 명소</div> }));

let observerCallback: IntersectionObserverCallback | null = null;

class IntersectionObserverStub {
  constructor(callback: IntersectionObserverCallback) {
    observerCallback = callback;
  }
  observe() {}
  disconnect() {}
}

import InfoPlaceList from './InfoPlaceList';

const item: InfoPlaceItem = {
  placeId: 'canonical-1',
  name: '유지되는 한옥',
  category: 'HANOK',
  coordinates: { lat: 37.5, lng: 127 },
  region: { regionCode: '11', name: '서울' },
  thumbnailUrl: null,
  summary: '',
};

describe('InfoPlaceList', () => {
  beforeEach(() => {
    listInfoPlaces.mockReset();
    useFestivals.mockReturnValue({ data: [], loading: false, failed: false, retry: vi.fn() });
    observerCallback = null;
    vi.stubGlobal('IntersectionObserver', IntersectionObserverStub);
    useMapStore.setState({
      ...useMapStore.getInitialState(),
      infoCategory: 'hanok',
      listItems: [item],
      listTotalCount: 23_675,
      listNextCursor: null,
      listSnapshotId: 'snap-1',
      listError: null,
    }, true);
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('offers a retry when festivals fail to load', () => {
    const retry = vi.fn();
    useFestivals.mockReturnValue({ data: [], loading: false, failed: true, retry });
    render(<InfoPlaceList />);
    fireEvent.click(screen.getByRole('button', { name: '축제·기획전 다시 시도' }));
    expect(retry).toHaveBeenCalledTimes(1);
  });

  it('shows the daily hanok and audio tour only on the discovery home', () => {
    const view = render(<InfoPlaceList />);
    expect(screen.getByText('오늘의 한옥')).toBeTruthy();
    expect(screen.getByText('이번 주 소리마루')).toBeTruthy();
    view.unmount();
    useMapStore.setState({ infoCategory: 'market' });
    render(<InfoPlaceList />);
    expect(screen.queryByText('오늘의 한옥')).toBeNull();
    expect(screen.queryByText('이번 주 소리마루')).toBeNull();
  });

  it('keeps sparse stay results until the visitor expands the map', () => {
    const setLevel = vi.fn();
    useMapStore.setState({
      infoCategory: 'stay', listTotalCount: 1, level: 7,
      map: { getLevel: () => 7, setLevel },
    });
    render(<InfoPlaceList />);
    expect(setLevel).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: '지도 넓혀서 숙소 더 찾기' }));
    expect(setLevel).toHaveBeenCalledWith(9, { animate: true });
    expect(useMapStore.getState().infoCategory).toBe('stay');
  });

  it('shares area counts and only recommends verified hanok stays for empty results', async () => {
    useMapStore.setState({
      infoCategory: 'stay', listTotalCount: 0, listItems: [], map: {},
      committedViewport: { ...useMapStore.getState().committedViewport, center: { lat: 36.322, lng: 127.38 } },
    });
    loadMapViewport.mockResolvedValue({
      snapshotId: 'snap-1', totalCountInViewport: 20,
      items: [{ count: 20, categoryCounts: { HANOK_STAY: 7, STAY: 13 } }],
    });
    render(<><InfoPlaceList /><InfoPlaceList /></>);
    await waitFor(() => expect(screen.getAllByText('7곳')).toHaveLength(6), { timeout: 4000 });
    expect(loadMapViewport).toHaveBeenCalledTimes(3);
    expect(screen.queryByText('20곳')).toBeNull();
  });

  it('shows the server totalCount instead of the loaded item count', () => {
    useMapStore.setState({ infoCategory: 'stay' });
    render(<InfoPlaceList />);

    expect(screen.getByText('한옥 숙소 23,675곳')).toBeTruthy();
    expect(screen.getAllByText('유지되는 한옥')).toHaveLength(1);
  });

  it('shows the cultural discovery panel above the canonical HANOK list', () => {
    render(<InfoPlaceList />);

    expect(screen.queryByRole('heading', { name: '어디부터 걸어볼까요?' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: '테마' }));
    expect(screen.getByRole('button', { name: '한옥스테이' })).toBeTruthy();
    fireEvent.keyDown(screen.getByRole('button', { name: '향토음식' }), { key: 'Escape' });
    expect(screen.queryByRole('button', { name: '향토음식' })).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: '테마' }));
    fireEvent.click(screen.getByRole('button', { name: '테마' }));
    expect(screen.queryByText('HANOK CULTURE WALK')).toBeNull();
    expect(screen.getByText('지도에서 찾은 곳')).toBeTruthy();
    expect(screen.getAllByText('유지되는 한옥')).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: '향토음식' }));
    expect(useMapStore.getState()).toMatchObject({ infoCategory: 'food', searchQuery: '향토음식' });
  });

  it('places the count heading immediately before the actual place list', () => {
    render(<InfoPlaceList />);

    const editorial = screen.getByRole('button', { name: '지역 이동' });
    const countHeading = screen.getByText('지도에서 찾은 곳');
    expect(countHeading.parentElement?.textContent).toBe('지도에서 찾은 곳');
    const firstPlace = screen.getByText('유지되는 한옥');

    expect(editorial.compareDocumentPosition(countHeading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(countHeading.compareDocumentPosition(firstPlace) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('shows one map-home action for category and region subviews', () => {
    useMapStore.setState({ infoCategory: 'market' });
    const view = render(<InfoPlaceList />);

    expect(screen.getByRole('button', { name: '지도 홈으로 가기' })).toBeTruthy();
    expect(screen.queryByText('전국')).toBeNull();

    view.unmount();
    useMapStore.setState({ infoCategory: 'hanok', infoRegionCode: '11', infoRegionName: '서울' });
    render(<InfoPlaceList />);
    expect(screen.getByRole('button', { name: '지도 홈으로 가기' })).toBeTruthy();
    expect(screen.queryByText('서울')).toBeNull();
  });

  it('returns a category result to the nationwide Hanok home', () => {
    useMapStore.setState({ infoCategory: 'market', infoRegionCode: '11' });
    render(<InfoPlaceList />);

    fireEvent.click(screen.getByRole('button', { name: '지도 홈으로 가기' }));

    expect(useMapStore.getState()).toMatchObject({
      infoCategory: 'hanok',
      infoRegionCode: null,
    });
  });

  it('does not show the map-home action on the nationwide Hanok home', () => {
    render(<InfoPlaceList />);
    expect(screen.queryByRole('button', { name: '지도 홈으로 가기' })).toBeNull();
  });

  it('keeps existing items visible when a later request fails', () => {
    useMapStore.setState({ listError: '목록 서비스 연결이 원활하지 않아요. 다시 시도해 주세요' });

    render(<InfoPlaceList />);

    expect(screen.getAllByText('유지되는 한옥')).toHaveLength(1);
    expect(screen.getByRole('button', { name: '다시 시도' })).toBeTruthy();
  });

  it('does not append a cursor response from an expired request scope', async () => {
    let resolvePage!: (value: ReturnType<typeof pageResponse>) => void;
    listInfoPlaces.mockReturnValue(new Promise((resolve) => { resolvePage = resolve; }));
    useMapStore.setState({ listNextCursor: 'cursor-1' });
    render(<InfoPlaceList />);

    act(() => {
      observerCallback?.(
        [{ isIntersecting: true } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      );
    });

    act(() => {
      useMapStore.getState().setInfoCategory('stay');
      useMapStore.getState().setInfoCategory('hanok');
      useMapStore.getState().setListItems(
        [{ ...item, placeId: 'current-2', name: '현재 snapshot 장소' }],
        1,
        'cursor-current',
        'snap-2',
      );
    });

    await act(async () => {
      resolvePage(pageResponse());
      await Promise.resolve();
    });

    expect(useMapStore.getState().listItems.map((value) => value.placeId)).toEqual(['current-2']);
  });

  it('aborts an in-flight cursor request when the list unmounts', () => {
    listInfoPlaces.mockReturnValue(new Promise(() => {}));
    useMapStore.setState({ listNextCursor: 'cursor-1' });
    const view = render(<InfoPlaceList />);

    act(() => {
      observerCallback?.(
        [{ isIntersecting: true } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      );
    });
    const signal = listInfoPlaces.mock.calls[0][0].signal as AbortSignal;

    view.unmount();

    expect(signal.aborted).toBe(true);
  });

  it('limits automatic cursor snapshot recovery to one restart', async () => {
    listInfoPlaces.mockRejectedValue({
      status: 409,
      code: 'SNAPSHOT_EXPIRED',
      message: 'expired',
    });
    useMapStore.setState({ listNextCursor: 'cursor-1' });
    render(<InfoPlaceList />);

    await act(async () => {
      observerCallback?.(
        [{ isIntersecting: true } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      );
      await Promise.resolve();
      await Promise.resolve();
    });
    await waitFor(() => expect(useMapStore.getState().isListLoading).toBe(false));
    const firstRecoveryNonce = useMapStore.getState().infoListReloadNonce;

    await act(async () => {
      useMapStore.getState().setListItems([item], 1, 'cursor-2', 'snap-2');
      await Promise.resolve();
    });
    await waitFor(() => expect(observerCallback).not.toBeNull());
    await act(async () => {
      observerCallback?.(
        [{ isIntersecting: true } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      );
      await Promise.resolve();
      await Promise.resolve();
    });
    await waitFor(() => expect(listInfoPlaces).toHaveBeenCalledTimes(2));

    expect(firstRecoveryNonce).toBe(1);
    expect(useMapStore.getState().infoListReloadNonce).toBe(1);
    expect(useMapStore.getState().listError).toBe('목록 기준이 만료됐어요. 다시 시도해 주세요');
  });
});

function pageResponse() {
  return {
    query: { category: 'HANOK' },
    snapshot: { id: 'snap-1', publishedAt: '2026-10-03T00:00:00Z' },
    totalCount: 2,
    items: [{ ...item, placeId: 'stale-2', name: '이전 snapshot 장소' }],
    nextCursor: 'cursor-2',
    appliedCategories: ['HANOK', 'HANOK_STAY', 'HANOK_CAFE', 'HANOK_EXPERIENCE'],
    coverage: 'COMPLETE',
  };
}

vi.mock('@/i18n/useExploreCopy', async () => {
  const { createTranslator } = await vi.importActual<typeof import('next-intl')>('next-intl');
  const messages = (await import('../../../../messages/ko.json')).default;
  return {useExploreCopy: () => createTranslator({locale:'ko', messages, namespace:'exploreCopy'})};
});
