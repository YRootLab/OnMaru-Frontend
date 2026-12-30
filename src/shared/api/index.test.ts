import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiRequest as legacyRequest, resetApiClientForTests } from '@/lib/api/client';
import { apiRequest, isOnmaruApiError, normalizeApiError } from '@/shared/api';
import { normalizeApiError as normalizeForUi } from '@/shared/api/errors';

describe('shared API entry', () => {
  afterEach(() => resetApiClientForTests());

  it('shares the existing client and normalizer across entry points', () => {
    expect(apiRequest).toBe(legacyRequest);
    expect(normalizeApiError).toBe(normalizeForUi);
  });

  it('preserves error metadata and skips retries when disabled', async () => {
    const fetcher = vi.fn(async () => Response.json(
      { code: 'LIMIT', details: { retryAfterSeconds: 2 }, requestId: 'req-limit' },
      { status: 429 },
    ));
    resetApiClientForTests({ baseUrl: 'https://example.test', fetcher });

    const result = await apiRequest<never>('/places', { retry: false }).catch((error: unknown) => error);
    expect(isOnmaruApiError(result)).toBe(true);
    expect(result).toMatchObject({
      status: 429,
      classification: 'RATE_LIMITED',
      code: 'LIMIT',
      details: { retryAfterSeconds: 2 },
      requestId: 'req-limit',
    });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('propagates caller cancellation without making a request', async () => {
    const fetcher = vi.fn();
    resetApiClientForTests({ baseUrl: 'https://example.test', fetcher });
    const controller = new AbortController();
    controller.abort();

    await expect(apiRequest('/places', { signal: controller.signal })).rejects.toBe(controller.signal.reason);
    expect(fetcher).not.toHaveBeenCalled();
  });
});
