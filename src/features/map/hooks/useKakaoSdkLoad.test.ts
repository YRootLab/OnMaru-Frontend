// @vitest-environment jsdom

import { act, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { useKakaoSdkLoad } from './useKakaoSdkLoad';

it('ignores failed attempts and SDK callbacks from an unmounted canvas', () => {
  const initMap = vi.fn();
  const resetMapInitialization = vi.fn();
  const view = renderHook(() => useKakaoSdkLoad({ map: null, initMap, resetMapInitialization }));
  const first = view.result.current;
  act(() => first.handleSdkError());
  const second = view.result.current;
  act(() => {
    first.handleSdkError();
    first.handleSdkLoad();
  });
  expect(resetMapInitialization).toHaveBeenCalledTimes(1);
  expect(initMap).not.toHaveBeenCalled();
  expect(second.sdkAttempt).toBe(1);
  view.unmount();
  second.handleSdkLoad();
  second.handleSdkError();
  expect(initMap).not.toHaveBeenCalled();
  expect(resetMapInitialization).toHaveBeenCalledTimes(1);
});
