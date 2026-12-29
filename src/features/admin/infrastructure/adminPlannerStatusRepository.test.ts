import { beforeEach, describe, expect, it, vi } from 'vitest';
import { normalizeApiError } from '@/lib/api/errors';
import examples from './adminPlannerStatus.fixture.json';
import { decodePlannerStatus, readAdminPlannerStatus } from './adminPlannerStatusRepository';

const { request, base } = vi.hoisted(() => ({ request: vi.fn(), base: vi.fn() }));
vi.mock('@/lib/api/client', () => ({ apiRequest: request, getApiRootBaseUrl: base }));

beforeEach(() => {
  request.mockReset();
  base.mockReset();
});

describe('admin planner contract', () => {
  it.each([examples.OK, examples.WARNING, examples.CRITICAL, examples.UNKNOWN])(
    'decodes the $state fixture without converting zero or null',
    (fixture) => expect(decodePlannerStatus(fixture)).toEqual(fixture),
  );

  it('rejects envelopes and malformed counters', () => {
    expect(() => decodePlannerStatus({ data: examples.OK })).toThrow();
    expect(() => decodePlannerStatus({ ...examples.OK, pending: -1 })).toThrow();
  });

  it.each([
    ['https://example.invalid', '/api/v1/admin/dashboard/planner'],
    ['https://example.invalid/api/v1', '/admin/dashboard/planner'],
  ])('uses a single API version with base %s', async (url, path) => {
    base.mockReturnValue(url);
    request.mockResolvedValue(examples.OK);
    const { signal } = new AbortController();
    expect(await readAdminPlannerStatus(signal)).toEqual({ kind: 'success', data: examples.OK });
    expect(request).toHaveBeenCalledWith(path, expect.objectContaining({ signal, cache: 'no-store', retry: false }));
  });

  it.each([[401, 'unauthorized'], [403, 'forbidden'], [503, 'failed']])(
    'maps HTTP %i to %s',
    async (status, kind) => {
      base.mockReturnValue('https://example.invalid');
      request.mockRejectedValue(normalizeApiError(status, status === 401 ? examples[401] : null));
      expect(await readAdminPlannerStatus(new AbortController().signal)).toEqual({ kind });
    },
  );
});
