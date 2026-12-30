// @vitest-environment jsdom

import { describe, expect, it, vi } from 'vitest';
import { normalizeApiError } from './errors';
import { shouldLoadNextPage } from './cursor';
import { createCsrfTokenProvider } from './csrf';
import { apiRequest, resetApiClientForTests, setAccessToken } from './client';

describe('api contract foundation', () => {
  it('normalizes backend error bodies by code and request id', () => {
    const error = normalizeApiError(409, {
      schemaVersion: '1.2',
      code: 'ACTIVE_RUN',
      message: 'run is active',
      requestId: 'req-1',
      details: { retryAfterMs: 500 },
    });

    expect(error).toMatchObject({
      status: 409,
      code: 'ACTIVE_RUN',
      message: 'run is active',
      requestId: 'req-1',
      details: { retryAfterMs: 500 },
    });
  });

  it('does not load another cursor page when hasMore is false', () => {
    expect(shouldLoadNextPage({ items: [{ id: 'a' }], nextCursor: null, hasMore: false })).toBe(false);
  });

  it('caches csrf token in memory and resets on demand', async () => {
    const fetcher = vi.fn(async () => new Response(JSON.stringify({ token: 'csrf-1', headerName: 'X-CSRF-TOKEN' })));
    const provider = createCsrfTokenProvider(fetcher as unknown as typeof fetch, 'https://api.onmaru.test/api/v1');

    await expect(provider.getToken()).resolves.toEqual({ token: 'csrf-1', headerName: 'X-CSRF-TOKEN' });
    await provider.getToken();
    expect(fetcher).toHaveBeenCalledTimes(1);

    provider.reset();
    await provider.getToken();
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it('sends credentials, csrf, and idempotency key on unsafe api v1 requests', async () => {
    const fetcher = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/auth/csrf')) {
        return new Response(JSON.stringify({ token: 'csrf-1', headerName: 'X-CSRF-TOKEN' }));
      }
      return new Response(JSON.stringify({ ok: true }));
    });

    resetApiClientForTests({ baseUrl: 'https://api.onmaru.test', fetcher: fetcher as unknown as typeof fetch });

    await apiRequest('/explorations', {
      method: 'POST',
      body: { query: '전주 한옥 여행' },
      idempotencyKey: '00000000-0000-4000-8000-000000000001',
      csrf: true,
    });

    expect(fetcher).toHaveBeenLastCalledWith(
      'https://api.onmaru.test/api/v1/explorations',
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
        headers: expect.objectContaining({
          'Content-Type': 'application/json',
          'Idempotency-Key': '00000000-0000-4000-8000-000000000001',
          'X-CSRF-TOKEN': 'csrf-1',
        }),
      }),
    );
  });

  it('keeps compatibility paths at the backend root', async () => {
    const fetcher = vi.fn(async () => new Response(JSON.stringify({ ok: true })));
    resetApiClientForTests({ baseUrl: 'https://api.onmaru.test', fetcher: fetcher as unknown as typeof fetch });

    await apiRequest('/api/journey-curator/explore', {
      method: 'POST',
      body: { query: '경주 한옥' },
      rootPath: true,
    });

    expect(fetcher).toHaveBeenCalledWith(
      'https://api.onmaru.test/api/journey-curator/explore',
      expect.objectContaining({ credentials: 'include' }),
    );
  });

  it('times out a request even when the caller provides a cancellation signal', async () => {
    const fetcher = vi.fn((_input: RequestInfo | URL, init?: RequestInit) => new Promise<Response>((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')));
    }));
    resetApiClientForTests({ baseUrl: 'https://api.onmaru.test', fetcher: fetcher as unknown as typeof fetch });

    await expect(apiRequest('/map/info/places', {
      signal: new AbortController().signal,
      timeoutMs: 10,
      retry: false,
    })).rejects.toMatchObject({ status: 408, code: 'REQUEST_TIMEOUT' });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('caps the full retry window at the configured timeout', async () => {
    const fetcher = vi.fn(async () => new Response(JSON.stringify({ code: 'SERVICE_UNAVAILABLE' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' },
    }));
    resetApiClientForTests({ baseUrl: 'https://api.onmaru.test', fetcher: fetcher as unknown as typeof fetch });

    await expect(apiRequest('/map/info/places', { timeoutMs: 20, retry: true }))
      .rejects.toMatchObject({ status: 408, code: 'REQUEST_TIMEOUT' });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });





  it('fetches the csrf token from the backend root, not under /api/v1 (FE #89)', async () => {
    const fetcher = vi.fn(async (_input: RequestInfo | URL) => new Response(JSON.stringify({ token: 'csrf-1', headerName: 'X-CSRF-TOKEN' })));
    resetApiClientForTests({ baseUrl: 'https://api.onmaru.test', fetcher: fetcher as unknown as typeof fetch });

    await apiRequest('/explorations', {
      method: 'POST',
      body: { query: '전주 한옥 여행' },
      csrf: true,
    });

    const csrfCall = fetcher.mock.calls.find(([input]) => String(input).includes('/auth/csrf'));
    expect(csrfCall?.[0]).toBe('https://api.onmaru.test/auth/csrf');
  });

  it('includes the csrf header when a 401 triggers the admin refresh request', async () => {
    let resourceAttempts = 0;
    const fetcher = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.endsWith('/auth/csrf')) {
        return new Response(JSON.stringify({ token: 'refresh-csrf', headerName: 'X-ADMIN-CSRF' }));
      }
      if (url.endsWith('/auth/admin/refresh')) {
        return new Response(JSON.stringify({ accessToken: 'renewed-access' }));
      }
      resourceAttempts += 1;
      if (resourceAttempts === 1) {
        return new Response(JSON.stringify({ code: 'AUTH_REQUIRED' }), { status: 401 });
      }
      return new Response(JSON.stringify({ ok: true }));
    });

    resetApiClientForTests({ baseUrl: 'https://api.onmaru.test', fetcher: fetcher as unknown as typeof fetch });
    setAccessToken('expired-access');

    await expect(apiRequest('/admin/resource', { retry: false })).resolves.toEqual({ ok: true });

    const refreshCall = fetcher.mock.calls.find(([input]) => String(input).endsWith('/auth/admin/refresh'));
    expect(refreshCall?.[1]).toEqual(expect.objectContaining({
      method: 'POST',
      credentials: 'include',
      headers: expect.objectContaining({ 'X-ADMIN-CSRF': 'refresh-csrf' }),
    }));
  });

  it('resets a rejected csrf token and retries the unauthorized refresh only once', async () => {
    let csrfRequests = 0;
    let refreshRequests = 0;
    let resourceAttempts = 0;
    const fetcher = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/auth/csrf')) {
        csrfRequests += 1;
        return new Response(JSON.stringify({ token: `csrf-${csrfRequests}`, headerName: 'X-CSRF-TOKEN' }));
      }
      if (url.endsWith('/auth/admin/refresh')) {
        refreshRequests += 1;
        if (refreshRequests === 1) {
          return new Response(JSON.stringify({ code: 'CSRF_INVALID' }), { status: 403 });
        }
        return new Response(JSON.stringify({ accessToken: 'renewed-access' }));
      }
      resourceAttempts += 1;
      return resourceAttempts === 1
        ? new Response(JSON.stringify({ code: 'AUTH_REQUIRED' }), { status: 401 })
        : new Response(JSON.stringify({ ok: true }));
    });

    resetApiClientForTests({ baseUrl: 'https://api.onmaru.test', fetcher: fetcher as unknown as typeof fetch });
    setAccessToken('expired-access');

    await expect(apiRequest('/admin/resource', { retry: false })).resolves.toEqual({ ok: true });
    expect(csrfRequests).toBe(2);
    expect(refreshRequests).toBe(2);
  });

  describe('API Outage Policy (API 장애 상태 정책)', () => {
    it('classifies 503 with x-render-routing: hibernate-wake-error header as SERVER_WAKING', () => {
      const error = normalizeApiError(
        503,
        undefined,
        { 'x-render-routing': 'hibernate-wake-error' },
        ''
      );
      expect(error.classification).toBe('SERVER_WAKING');
      expect(error.code).toBe('SERVER_WAKING');
      expect(error.message).toBe('서비스를 준비하고 있어요. 첫 요청은 최대 30초 정도 걸릴 수 있습니다.');
      expect(error.isWaking).toBe(true);
    });

    it('classifies 503 with empty body fallback as SERVER_WAKING', () => {
      const error = normalizeApiError(503, undefined, {}, '');
      expect(error.classification).toBe('SERVER_WAKING');
      expect(error.code).toBe('SERVER_WAKING');
      expect(error.message).toBe('서비스를 준비하고 있어요. 첫 요청은 최대 30초 정도 걸릴 수 있습니다.');
      expect(error.isWaking).toBe(true);
    });

    it('classifies 503 with valid JSON and no wake header as SERVICE_UNAVAILABLE', () => {
      const error = normalizeApiError(
        503,
        { code: 'SERVICE_UNAVAILABLE', message: '서비스를 일시적으로 사용할 수 없습니다.' },
        {},
        '{"code":"SERVICE_UNAVAILABLE"}'
      );
      expect(error.classification).toBe('SERVICE_UNAVAILABLE');
      expect(error.code).toBe('SERVICE_UNAVAILABLE');
      expect(error.message).toBe('서비스를 일시적으로 사용할 수 없습니다.');
      expect(error.isWaking).toBe(false);
    });

    it('classifies 500 as SERVER_ERROR with default user message when body has no message', () => {
      const error = normalizeApiError(500, { requestId: 'req-err-500' }, {}, '{"requestId":"req-err-500"}');
      expect(error.classification).toBe('SERVER_ERROR');
      expect(error.message).toBe('데이터를 불러오는 중 문제가 발생했어요.');
      expect(error.requestId).toBe('req-err-500');
    });

    it('classifies 429 as RATE_LIMITED', () => {
      const error = normalizeApiError(429, { message: 'Too many requests' });
      expect(error.classification).toBe('RATE_LIMITED');
      expect(error.code).toBe('RATE_LIMITED');
    });

    it('retries SERVICE_UNAVAILABLE up to 2 times (3 total attempts) before throwing', async () => {
      let attempts = 0;
      const fetcher = vi.fn(async () => {
        attempts++;
        return new Response(JSON.stringify({ code: 'SERVICE_UNAVAILABLE', message: '서비스 연결이 원활하지 않아요.' }), {
          status: 503,
          headers: { 'Content-Type': 'application/json' },
        });
      });

      resetApiClientForTests({ baseUrl: 'https://api.onmaru.test', fetcher: fetcher as unknown as typeof fetch });

      await expect(apiRequest('/stories', { retry: { maxRetries: 2 } })).rejects.toMatchObject({
        classification: 'SERVICE_UNAVAILABLE',
        status: 503,
      });

      expect(fetcher).toHaveBeenCalledTimes(3);
    });

    it('retries SERVER_ERROR up to 1 time (2 total attempts) before throwing', async () => {
      const fetcher = vi.fn(async () => {
        return new Response(JSON.stringify({ requestId: 'req-500' }), {
          status: 500,
          headers: { 'Content-Type': 'application/json' },
        });
      });

      resetApiClientForTests({ baseUrl: 'https://api.onmaru.test', fetcher: fetcher as unknown as typeof fetch });

      await expect(apiRequest('/stories', { retry: { maxRetries: 1 } })).rejects.toMatchObject({
        classification: 'SERVER_ERROR',
        status: 500,
        requestId: 'req-500',
      });

      expect(fetcher).toHaveBeenCalledTimes(2);
    });
  });
});

it('renews stale CSRF once for concurrent callers after a long idle tab', async () => {
  const now = vi.spyOn(Date, 'now').mockReturnValue(0);
  try {
    const fetcher = vi.fn(async () => Response.json({ token: 't', headerName: 'X-CSRF-TOKEN' }));
    const provider = createCsrfTokenProvider(fetcher, '/api/v1');
    await provider.getToken();
    now.mockReturnValue(24 * 60000);
    await provider.getToken();
    expect(fetcher).toHaveBeenCalledTimes(1);
    now.mockReturnValue(31 * 60000);
    await Promise.all([provider.getToken(), provider.getToken()]);
    expect(fetcher).toHaveBeenCalledTimes(2);
  } finally {
    now.mockRestore();
  }
});

it('replays an exploration with a fresh CSRF header after CSRF_INVALID', async () => {
  let issued = 0;
  const headers: (string | null)[] = [];
  const fetcher = async (url: RequestInfo | URL, init?: RequestInit) => {
    if (String(url).endsWith('/auth/csrf')) {
      return Response.json({ token: 't' + ++issued, headerName: 'X-CSRF-TOKEN' });
    }
    headers.push(new Headers(init?.headers).get('X-CSRF-TOKEN'));
    return headers.length === 1
      ? Response.json({ code: 'CSRF_INVALID' }, { status: 403 })
      : Response.json({ runId: 'r' });
  };
  resetApiClientForTests({ baseUrl: 'https://api.onmaru.test', fetcher });
  await expect(apiRequest('/explorations', { method: 'POST', csrf: true, retry: false }))
    .resolves.toEqual({ runId: 'r' });
  expect(headers).toEqual(['t1', 't2']);
});

it('ignores delayed rejections of a superseded token during and after renewal', async () => {
  const fetcher = vi.fn(async () => Response.json({ token: 't', headerName: 'X-CSRF-TOKEN' }));
  const provider = createCsrfTokenProvider(fetcher, '/api/v1');
  const stale = await provider.getToken();
  provider.reset(stale);
  const pending = provider.getToken();
  provider.reset(stale);
  expect(await provider.getToken()).toBe(await pending);
  provider.reset(stale);
  expect(await provider.getToken()).toBe(await pending);
  expect(fetcher).toHaveBeenCalledTimes(2);
});
