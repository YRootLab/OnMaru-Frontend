// @vitest-environment jsdom

import { NextIntlClientProvider } from 'next-intl';
import ko from '../../../../messages/ko.json';
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const { apiRequest } = vi.hoisted(() => ({ apiRequest: vi.fn() }));

vi.mock('@/shared/api', () => ({ apiRequest }));

import { usePlaceDetail } from './usePlaceDetail';

function LocaleProvider({ children }: { children: React.ReactNode }) {
  return <NextIntlClientProvider locale="ko" messages={ko}>{children}</NextIntlClientProvider>;
}

describe('usePlaceDetail information-mode boundary', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('loads a canonical place without calling the legacy TourAPI route', async () => {
    apiRequest.mockResolvedValue({
      placeId: 'p-canonical-1',
      name: '정식 장소',
      address: '서울',
      coordinates: { lat: 37.5, lng: 127 },
      images: [],
      description: '설명',
      contentTags: [],
    });
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    renderHook(() => usePlaceDetail('p-canonical-1', undefined, 'canonical'), { wrapper: LocaleProvider });
    await act(async () => Promise.resolve());

    expect(apiRequest).toHaveBeenCalledWith('/places/p-canonical-1', expect.objectContaining({
      method: 'GET',
    }));
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('shares a pending request across panels and ignores a late result after switching places', async () => {
    apiRequest.mockClear();
    let finish!: (value: unknown) => void;
    apiRequest.mockReturnValueOnce(new Promise(resolve => { finish = resolve; }))
      .mockResolvedValueOnce({ placeId: 'new', name: '새 장소', images: [] });
    const first = renderHook(id => usePlaceDetail(id, undefined, 'canonical'), { initialProps: 'old', wrapper: LocaleProvider });
    const second = renderHook(() => usePlaceDetail('old', undefined, 'canonical'), { wrapper: LocaleProvider });
    expect(apiRequest).toHaveBeenCalledTimes(1);
    first.rerender('new');
    await act(async () => { finish({ placeId: 'old', name: '이전 장소', images: [] }); });
    expect(first.result.current.data?.title).toBe('새 장소');
    expect(second.result.current.data?.title).toBe('이전 장소');
  });
});
