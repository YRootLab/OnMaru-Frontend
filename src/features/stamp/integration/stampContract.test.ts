import { stampBookModel } from '../presentation/stampBookModel';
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

  it('keeps gift actions ahead of region and night prompts without changing catalog order', () => {
    const collection = mergeStampCatalog(catalog, book);
    const original = collection.stamps.map(stamp => stamp.id);
    const locked = stampBookModel(collection, before);
    expect(locked.giftLead).toBe('함께한 날 29일 · 첫 선물까지 하루 ›');
    expect(locked.giftRatio).toBeCloseTo(29 / 30);
    expect(locked.goal.description).toContain('북촌과 은평');
    expect(locked.condition.target).toBe('night');
    expect(stampBookModel(collection, available).condition).toEqual({ target: 'gifts', label: '30일 선물 받기' });
    const equipped = stampBookModel(collection, claimed);
    expect(equipped.showApplied).toBe(true);
    expect(equipped.condition.target).toBe('gifts');
    expect(equipped.giftLead).toBe('함께한 날 30일 · 다음 선물까지 60일 ›');
    expect(collection.stamps.map(stamp => stamp.id)).toEqual(original);
  });

  it('uses the night award to offer other areas and keeps the guest tracker empty', () => {
    const collection = mergeStampCatalog(catalog, book);
    const guest = stampBookModel(mergeStampCatalog(catalog, null), null);
    expect(guest.giftRatio).toBe(0);
    expect(guest.showApplied).toBeUndefined();
    const collected = collection.stamps.find(stamp => stamp.collected)!.collected;
    const complete = stampBookModel({
      ...collection,
      stamps: collection.stamps.map(stamp => stamp.id === 'stamp_night_hanok' ? { ...stamp, collected } : stamp),
    }, { ...claimed, rewards: [] });
    expect(complete.condition.target).toBe('areas');
    expect(complete.giftRatio).toBe(1);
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
