import { describe, expect, it, vi } from 'vitest';
import { normalizeApiError } from '@/shared/api/errors';
import { fixtureVisitReviewRepository as legacyFixture } from './visitReviewApi';
import { fixtureVisitReviewRepository as mapFixture } from '../infrastructure/visitReviewRepository';
import { createVisitReviewRepository as createApiRepository } from './visitReviewApi';
import { createVisitReviewRepository as createInfraRepository } from '../infrastructure/visitReviewRepository';

const implementations = [
  { name: 'infrastructure/visitReviewRepository (production factory)', factory: createInfraRepository },
  { name: 'api/visitReviewApi (legacy factory)', factory: createApiRepository },
];

describe.each(implementations)('$name', ({ factory }) => {
  it('loads region aggregates before explicit region review bodies', async () => {
    const calls: Array<{ path: string; options: unknown }> = [];
    const repository = factory((async (path: string, options: unknown) => {
      calls.push({ path, options });
      return { items: [], nextCursor: null, hasMore: false };
    }) as never);

    await repository.listRegions();
    await repository.listRegions('11');
    await repository.listReviews({ scope: 'REGION', regionCode: '11110', limit: 20 });

    expect(calls).toEqual([
      { path: '/visit-review-regions', options: { method: 'GET', params: {} } },
      { path: '/visit-review-regions', options: { method: 'GET', params: { parentRegionCode: '11' } } },
      {
        path: '/visit-reviews',
        options: { method: 'GET', params: { scope: 'REGION', regionCode: '11110', limit: 20, cursor: undefined } },
      },
    ]);
  });

  it('loads reviews scoped to a single place (FE #92)', async () => {
    const calls: Array<{ path: string; options: unknown }> = [];
    const repository = factory((async (path: string, options: unknown) => {
      calls.push({ path, options });
      return { items: [], nextCursor: null, hasMore: false };
    }) as never);

    await repository.listReviewsByPlace('p-jeonju-hanok-village');

    expect(calls).toEqual([
      {
        path: '/places/p-jeonju-hanok-village/visit-reviews',
        options: { method: 'GET', params: { limit: 20, cursor: undefined } },
      },
    ]);
  });

  it('uses intended like state endpoints instead of toggle', async () => {
    const calls: Array<{ path: string; options: unknown }> = [];
    const repository = factory((async (path: string, options: unknown) => {
      calls.push({ path, options });
      return { likedByMe: true, likeCount: 1 };
    }) as never);

    await repository.setLiked('review-1', true);
    await repository.setLiked('review-1', false);

    expect(calls).toEqual([
      { path: '/visit-reviews/review-1/likes/me', options: { method: 'PUT', csrf: true } },
      { path: '/visit-reviews/review-1/likes/me', options: { method: 'DELETE', csrf: true } },
    ]);
  });

  it('adds an idempotency key when creating a review', async () => {
    const calls: Array<{ path: string; options: unknown }> = [];
    const repository = factory((async (path: string, options: unknown) => {
      calls.push({ path, options });
      return { id: 'review-1' };
    }) as never);

    await repository.createReview('p-jeonju-hanok-village', '비 오는 날 좋았어요.');

    expect(calls).toHaveLength(1);
    expect(calls[0].path).toBe('/places/p-jeonju-hanok-village/visit-reviews');
    expect(calls[0].options).toMatchObject({
      method: 'POST',
      body: { text: '비 오는 날 좋았어요.' },
      csrf: true,
      idempotencyKey: expect.stringMatching(/^[0-9a-f-]{36}$/),
    });
  });

  it('posts external place review to /visit-reviews with place payload (Issue #643)', async () => {
    const calls: Array<{ path: string; options: unknown }> = [];
    const repository = factory((async (path: string, options: unknown) => {
      calls.push({ path, options });
      return { id: 'review-ext-1', placeId: 'p-ext-18577297' };
    }) as never);

    await repository.createExternalPlaceReview(
      {
        provider: 'KAKAO',
        externalId: '18577297',
        name: '경기전 돌담길',
        lat: 35.815,
        lng: 127.15,
      },
      '돌담길 산책 코스로 최고예요.',
      { mood: '한적', score: 5, tags: [] },
    );

    expect(calls).toHaveLength(1);
    expect(calls[0].path).toBe('/visit-reviews');
    expect(calls[0].options).toMatchObject({
      method: 'POST',
      body: {
        place: {
          provider: 'KAKAO',
          externalId: '18577297',
          name: '경기전 돌담길',
          lat: 35.815,
          lng: 127.15,
        },
        text: '돌담길 산책 코스로 최고예요.',
        mood: '한적',
        score: 5,
        tags: [],
      },
      csrf: true,
      idempotencyKey: expect.stringMatching(/^[0-9a-f-]{36}$/),
    });
  });
});

it('keeps authors on the legacy fixture only', async () => {
  const input = { scope: 'ALL' } as const;
  const legacy = await legacyFixture.listReviews(input);
  const map = await mapFixture.listReviews(input);
  expect(legacy.items.map(item => item.author?.displayName)).toEqual(['고요한 마루 4821', '한옥 산책자']);
  expect(map.items.map(item => item.author)).toEqual([undefined, undefined]);
  expect((await legacyFixture.listReviewsByPlace('p-cafe-01')).items).toEqual([legacy.items[1]]);
});

it('preserves shared API errors and retries failed reads without caching the rejection', async () => {
  const error = normalizeApiError(429, { code: 'RATE_LIMITED', requestId: 'request-1' });
  const page = { items: [], nextCursor: null, hasMore: false };
  const request = vi.fn().mockRejectedValueOnce(error).mockResolvedValue(page);
  const repository = createApiRepository(request);
  const read = () => repository.listReviews({ scope: 'MY', cursor: 'next' });
  await expect(read()).rejects.toBe(error);
  await expect(read()).resolves.toBe(page);
  await expect(read()).resolves.toBe(page);
  expect(request).toHaveBeenCalledTimes(2);
});

it('invalidates feed and place reads after deletion but keeps region counts cached', async () => {
  const request = vi.fn().mockResolvedValue({ items: [] });
  const repository = createApiRepository(request);
  const read = () => Promise.all([
    repository.listRegions(),
    repository.listReviews({ scope: 'MY' }),
    repository.listReviewsByPlace('p1'),
  ]);
  await read();
  await repository.deleteReview('review-1');
  await read();
  expect(request).toHaveBeenNthCalledWith(4, '/visit-reviews/review-1', { method: 'DELETE', csrf: true });
  expect(request.mock.calls.map(([path]) => path).slice(4)).toEqual(['/visit-reviews', '/places/p1/visit-reviews']);
});
