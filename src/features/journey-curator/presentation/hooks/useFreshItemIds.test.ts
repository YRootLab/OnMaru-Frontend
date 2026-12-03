// @vitest-environment jsdom
import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useFreshItemIds } from './useFreshItemIds';

beforeEach(() => localStorage.clear());

describe('useFreshItemIds', () => {
  it('marks nothing fresh on the first visit (seeds the bucket)', async () => {
    const { result } = renderHook(() => useFreshItemIds('b', ['a', 'b', 'c']));
    await waitFor(() => expect(localStorage.getItem('onmaru-seen-b')).not.toBeNull());
    expect([...result.current]).toEqual([]);
  });

  it('flags only items unseen since the previous visit', async () => {
    // 1차 방문: a,b 시드
    const first = renderHook(() => useFreshItemIds('b', ['a', 'b']));
    await waitFor(() => expect(localStorage.getItem('onmaru-seen-b')).not.toBeNull());
    first.unmount();

    // 2차 방문: c,d 새로 등장 → 둘만 NEW
    const { result } = renderHook(() => useFreshItemIds('b', ['a', 'c', 'd']));
    await waitFor(() => expect(result.current.size).toBe(2));
    expect(result.current.has('c')).toBe(true);
    expect(result.current.has('d')).toBe(true);
    expect(result.current.has('a')).toBe(false);
  });

  it('stops flagging an item once it has been seen', async () => {
    renderHook(() => useFreshItemIds('b', ['a'])).unmount();
    renderHook(() => useFreshItemIds('b', ['a', 'x'])).unmount(); // x가 seen에 합쳐짐
    const { result } = renderHook(() => useFreshItemIds('b', ['a', 'x']));
    await waitFor(() => expect(localStorage.getItem('onmaru-seen-b')).not.toBeNull());
    expect([...result.current]).toEqual([]);
  });
});
