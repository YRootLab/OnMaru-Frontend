// @vitest-environment jsdom
import { renderHook } from '@testing-library/react';
import { expect, it } from 'vitest';
import type { Roster } from '@/features/planner';
import type { Page } from '@/features/planner/application/planner';
import { useChangedStops, useRosterNews } from './useLiveNews';

const roster = (friend: boolean): Roster => ({
  roomId: 'room',
  self: 'me',
  members: [
    { memberId: 'me', displayName: '나', role: 'OWNER', online: true },
    { memberId: 'friend', displayName: '서연', role: 'MEMBER', online: friend },
  ],
});
const page = (planRevision: number, versions: Record<string, number>) =>
  ({
    meta: { planId: 'plan', planRevision },
    days: [{ stops: Object.entries(versions).map(([stopId, stopVersion]) => ({ stopId, stopVersion })) }],
  }) as unknown as Page;

it('announces joins and leaves but not the first roster after connecting', () => {
  const view = renderHook(({ value }) => useRosterNews(value), {
    initialProps: { value: undefined as Roster | undefined },
  });
  view.rerender({ value: roster(true) });
  expect(view.result.current).toBeUndefined();
  view.rerender({ value: roster(false) });
  expect(view.result.current?.text).toBe('서연님이 나갔어요');
  view.rerender({ value: roster(true) });
  expect(view.result.current).toEqual({ id: 2, text: '서연님이 들어왔어요' });
});

it('marks only stops added or changed by the latest revision', () => {
  const view = renderHook(({ value }) => useChangedStops(value), {
    initialProps: { value: undefined as Page | undefined },
  });
  view.rerender({ value: page(1, { a: 1, b: 1 }) });
  expect([...view.result.current]).toEqual([]);
  view.rerender({ value: page(2, { a: 1, b: 2, c: 1 }) });
  expect([...view.result.current]).toEqual(['b', 'c']);
});
