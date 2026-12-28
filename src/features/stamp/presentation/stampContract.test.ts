import { describe, expect, it } from 'vitest';
import fixtures from '../infrastructure/__fixtures__/stampContract.json';
import type { CheckInResponse, StampBookResponse, StampCatalogResponse, StampRewardProgress } from '../domain/models';
import { mergeStampCatalog, resolveAwardStamps, resolveStampBookViewState, stampRetryAfter } from '../domain/stampRules';
import { daysUntilNextReward, newlyAvailableRewardCodes } from '../domain/rewardRules';

describe('delivered stamp contract scenarios', () => {
  const catalog = fixtures.catalog as StampCatalogResponse;
  const book = fixtures.book as StampBookResponse;
  const created = fixtures.created as CheckInResponse;
  const duplicate = fixtures.duplicate as CheckInResponse;
  const before = fixtures.before as StampRewardProgress;
  const available = fixtures.available as StampRewardProgress;
  const claimed = fixtures.claimed as StampRewardProgress;

  it('renders all twelve codes and joins personal state by code even if the arrays arrive in different orders', () => {
    const result = mergeStampCatalog(catalog, { ...book, stamps: book.stamps.toReversed() });
    expect(result.stamps.map((stamp) => stamp.id)).toEqual(catalog.stamps.map((stamp) => stamp.code));
    expect(result.stamps.filter((stamp) => stamp.collected)).toHaveLength(3);
    expect(Object.values(result.summary)).toEqual(expect.arrayContaining([3, 12, 2, 5, 25]));
    expect(mergeStampCatalog(catalog, null).stamps).toHaveLength(12);
  });

  it('uses the created and duplicate summaries and keeps every awarded code', () => {
    expect(created.summary).toEqual({
      collectedCount: 4, totalCount: 12, visitedRegionCount: 2, requiredRegionCount: 5, completionRate: 33,
    });
    expect(duplicate.summary).toEqual(created.summary);
    expect(duplicate.newAwards).toEqual([]);
    expect(resolveAwardStamps(catalog, created.newAwards).map((stamp) => stamp.id)).toEqual(['stamp_night_hanok']);
    expect(resolveAwardStamps(null, created.newAwards)[0].sealText).toBe(created.newAwards[0].sealText);
  });

  it('keeps an acquired stamp and its date when its first place is unavailable', () => {
    const acquired = book.stamps.find((stamp) => stamp.collected)!;
    const patchedBook = { ...book, stamps: book.stamps.map((stamp) => stamp.code === acquired.code
      ? { ...stamp, triggerPlaceId: null } : stamp) };
    const result = mergeStampCatalog(catalog, patchedBook).stamps.find((stamp) => stamp.id === acquired.code);
    expect(result?.collected).toMatchObject({ placeId: '', collectedAt: acquired.collectedAt });
  });

  it('uses only server activity days, offers newly available gifts, and keeps unclaimed gifts past 120 days', () => {
    expect(daysUntilNextReward(before)).toBe(1);
    expect(newlyAvailableRewardCodes(before, available)).toEqual(['smile_profile']);
    expect(newlyAvailableRewardCodes(available, available)).toEqual([]);
    expect(daysUntilNextReward(claimed)).toBe(60);
    expect(claimed.rewards[0]).toMatchObject({ state: 'CLAIMED', equipped: true });
    const later = { ...claimed, visitDays: 125, rewards: available.rewards.map((reward) => ({
      ...reward, state: 'AVAILABLE' as const,
    })) };
    expect(later.rewards).toHaveLength(3);
    expect(daysUntilNextReward(later)).toBe(0);
  });

  it('shows an authenticated book error and respects Retry-After', () => {
    expect(resolveStampBookViewState({
      authLoading: false, loggedIn: true, hasCatalog: true, hasBook: false, catalogError: false, bookError: true,
    })).toBe('book-error');
    const now = Date.parse('2026-12-28T15:00:00Z');
    expect(stampRetryAfter({ status: 429, code: 'CHECK_IN_RATE_LIMITED', requestId: null,
      headers: { 'retry-after': '30' }, details: { retryAfterSeconds: 10 } }, now)).toBe(now + 30_000);
    expect(stampRetryAfter({ status: 429, code: 'CHECK_IN_RATE_LIMITED', requestId: null,
      headers: { 'retry-after': 'Mon, 28 Dec 2026 15:01:00 GMT' } }, now)).toBe(now + 60_000);
  });
});
