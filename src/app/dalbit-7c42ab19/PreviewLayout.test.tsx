// @vitest-environment jsdom

import { cleanup, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { apiRequest } from '@/shared/api';
import IconsLayout from './icons/layout';
import JourneyLayout from './journey-rail/layout';

vi.mock('@/shared/api', () => ({ apiRequest: vi.fn() }));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

it.each([IconsLayout, JourneyLayout])('gates preview %# through the QA session', async Layout => {
  vi.mocked(apiRequest).mockResolvedValueOnce({ state: 'qa', id: 'preview' });
  const view = render(<Layout>Preview</Layout>);
  expect(view.queryByText('Preview')).toBeNull();
  expect(apiRequest).toHaveBeenCalledWith('/atelier/session', {
    auth: false, cache: 'no-store', retry: false, signal: expect.any(AbortSignal),
  });
  await view.findByText('Preview');
  view.unmount();
  expect(vi.mocked(apiRequest).mock.calls[0][1]?.signal?.aborted).toBe(true);
});
