// @vitest-environment jsdom
import React from 'react';
import { act, cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useRecentPlaceSearches } from './useRecentPlaceSearches';
import { RecentPlaceSearches } from './RecentPlaceSearches';

const auth = vi.hoisted(() => ({ user: { id: 'A' }, isLoggedIn: true, isLoading: false }));
vi.mock('@/features/auth', () => ({ useAuth: () => auth }));
beforeEach(() => {
  vi.stubGlobal('React', React);
  sessionStorage.clear();
  auth.user = { id: 'A' }; auth.isLoggedIn = true; auth.isLoading = false;
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it('keeps newest queries across sheet remount and hides history when the member changes', () => {
  const first = renderHook(() => useRecentPlaceSearches());
  act(() => first.result.current.remember('경복궁'));
  act(() => first.result.current.remember('서울숲'));
  act(() => first.result.current.remember('경복궁'));
  first.unmount();
  const next = renderHook(() => useRecentPlaceSearches());
  expect(next.result.current.queries).toEqual(['경복궁', '서울숲']);
  auth.user = { id: 'B' };
  next.rerender();
  expect(next.result.current.queries).toEqual([]);
  act(() => window.dispatchEvent(new Event('onmaru:session-changed')));
  auth.user = { id: 'A' };
  next.rerender();
  expect(next.result.current.queries).toEqual([]);
});
it('allows reusing a query and removing one or all entries', () => {
  const select = vi.fn();
  function Harness() {
    const history = useRecentPlaceSearches();
    return <><button onClick={() => { history.remember('서울숲'); history.remember('경복궁'); }}>검색</button>
      <RecentPlaceSearches history={history} select={select} /></>;
  }
  render(<Harness />);
  fireEvent.click(screen.getByRole('button', { name: '검색' }));
  fireEvent.click(screen.getByRole('button', { name: '경복궁' }));
  expect(select).toHaveBeenCalledWith('경복궁');
  fireEvent.click(screen.getByRole('button', { name: '경복궁 검색 기록 삭제' }));
  expect(screen.queryByRole('button', { name: '경복궁' })).toBeNull();
  expect(screen.getByRole('button', { name: '서울숲' })).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: '전체 삭제' }));
  expect(screen.getByText('최근 검색어가 없어요.')).toBeTruthy();
});
