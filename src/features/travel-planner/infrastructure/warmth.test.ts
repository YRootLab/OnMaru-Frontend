import { beforeEach, describe, expect, it, vi } from 'vitest';

const listReviews = vi.hoisted(() => vi.fn());
vi.mock('@/features/visit-review', () => ({ defaultVisitReviewRepository: { listReviews } }));

import { loadWarmth, type warmthView } from './warmth';

const page = (...items: object[]) => ({ items, hasMore: false, nextCursor: null });
const view = (wide: boolean) =>
  ({ sw: { lat: 35, lng: 127 }, ne: { lat: 36, lng: 128 }, wide }) as ReturnType<typeof warmthView>;

describe('loadWarmth', () => {
  beforeEach(() => {
    listReviews.mockReset();
    vi.stubGlobal('kakao', {
      maps: {
        services: {
          Status: { OK: 'OK', ERROR: 'ERROR' },
          Geocoder: class {
            coord2RegionCode(_lng: number, _lat: number, done: (results: object[], status: string) => void) {
              done([{ region_type: 'B', code: '5211100000' }], 'OK');
            }
          },
        },
      },
    });
    vi.stubGlobal('window', globalThis);
  });
  const nearby = (all: () => Promise<object>) =>
    listReviews.mockImplementation(({ scope }) => (scope === 'ALL' ? all() : Promise.resolve(page())));

  it('says there are none when the whole country is empty', async () => {
    listReviews.mockResolvedValue(page());
    expect(await loadWarmth(view(true), () => {})).toEqual({ reviews: [], none: true });
    expect(await loadWarmth(view(false), () => {})).toEqual({ reviews: [], none: true });
  });

  it('does not say so when only this area is empty or the check fails', async () => {
    nearby(() => Promise.resolve(page({ id: 'elsewhere' })));
    expect(await loadWarmth(view(false), () => {})).toEqual({ reviews: [], none: false });
    nearby(() => Promise.reject(Error('offline')));
    expect(await loadWarmth(view(false), () => {})).toEqual({ reviews: [], none: false });
  });

  it('hands over the first page before the next one arrives', async () => {
    const onPage = vi.fn();
    listReviews
      .mockResolvedValueOnce({ items: [{ id: 'a' }], hasMore: true, nextCursor: 'next' })
      .mockReturnValueOnce(new Promise(() => {}));
    void loadWarmth(view(true), onPage);
    await vi.waitFor(() => expect(listReviews).toHaveBeenCalledTimes(2));
    expect(onPage).toHaveBeenCalledExactlyOnceWith([{ id: 'a' }]);
  });
});
