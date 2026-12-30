// @vitest-environment jsdom

import { renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { getSorimaruFallbackImage, useSorimaruImage } from './useSorimaruImage';
import type { SorimaruStorySummary } from '../domain/sorimaruStory';

afterEach(() => { vi.unstubAllGlobals(); });

it('avoids repeat keyword searches and cancels work on navigation', () => {
  const request = vi.fn((_url: string, _options: RequestInit) => new Promise<Response>(() => {}));
  vi.stubGlobal('fetch', request);
  const story = { title: 'A', storyId: 'one', imageUrl: null } as SorimaruStorySummary;
  const view = renderHook(input => useSorimaruImage(input), { initialProps: story });
  view.rerender({ ...story });
  expect(request).toHaveBeenCalledTimes(1);
  view.rerender({ ...story, imageUrl: '/given.jpg' });
  expect(request.mock.calls[0][1].signal?.aborted).toBe(true);
  expect(view.result.current).toBe('/given.jpg');
  const other = { ...story, title: 'B' };
  view.rerender(other);
  expect(view.result.current).toBe(getSorimaruFallbackImage(other));
  view.unmount();
  expect(request.mock.calls[1][1].signal?.aborted).toBe(true);
});
