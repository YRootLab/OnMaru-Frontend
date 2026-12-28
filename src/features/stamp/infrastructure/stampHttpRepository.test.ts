import { afterEach, describe, expect, it, vi } from 'vitest';
import { resetApiClientForTests, resolveBrowserApiBase } from '@/lib/api/client';
import fixtures from './__fixtures__/stampContract.json';
import { createStampHttpRepository } from './stampHttpRepository';

const key = '00000000-0000-4000-8000-000000000001';
const body = { latitude: 1, longitude: 2, accuracyMeters: 18.4 };
const checkInPath = '/api/v1/places/place%2F1/check-ins';
const apiBase = 'https://api.example.test';
const json = (payload: unknown, status = 200, headers?: HeadersInit) => Response.json(payload, { status, headers });
const csrf = (token: string) => json({ token, headerName: 'X-CSRF-TOKEN' });

afterEach(() => resetApiClientForTests());

describe('stamp HTTP transport with the delivered contract', () => {
  it('resolves local proxy bases against the active origin', () => {
    expect(resolveBrowserApiBase('http://localhost:3000/api/proxy/')).toBe('/api/proxy');
    expect(resolveBrowserApiBase('/api/proxy')).toBe('/api/proxy');
    expect(resolveBrowserApiBase(apiBase)).toBe(apiBase);
  });

  it('parses the 12 catalog codes and private book and rejects invalid responses', async () => {
    const request = vi.fn(async (path: string) => path === '/stamps' ? fixtures.catalog : fixtures.book);
    const repo = createStampHttpRepository(request);
    await expect(repo.getCatalog()).resolves.toEqual(fixtures.catalog);
    await expect(repo.getMyStampBook()).resolves.toEqual(fixtures.book);
    expect(request).toHaveBeenCalledWith('/me/stamp-book', expect.objectContaining({ cache: 'no-store', auth: false }));
    const broken = createStampHttpRepository(async () => ({ success: true }));
    await expect(broken.getCatalog()).rejects.toThrow('Invalid stamp API response');
    await expect(broken.getMyStampBook()).rejects.toThrow('Invalid stamp API response');
    await expect(broken.getRewards()).rejects.toThrow('Invalid stamp API response');
  });

  it.each([['created', 201], ['duplicate', 200]] as const)('accepts %s at HTTP %s', async (name, status) => {
    const response = fixtures[name];
    const fetcher = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(csrf('first'))
      .mockResolvedValueOnce(json(response, status));
    resetApiClientForTests({ baseUrl: apiBase, fetcher });
    await expect(createStampHttpRepository().checkIn('place/1', body, key)).resolves.toEqual(response);
    const [url, init] = fetcher.mock.calls[1];
    expect(url).toBe(apiBase + checkInPath);
    expect(init).toMatchObject({
      credentials: 'include', cache: 'no-store', method: 'POST',
      headers: { 'X-CSRF-TOKEN': 'first', 'Idempotency-Key': key }, body: JSON.stringify(body),
    });
  });

  it('rejects a success response whose body disagrees with the HTTP status', async () => {
    const fetcher = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(csrf('first')).mockResolvedValueOnce(json(fixtures.created, 200));
    resetApiClientForTests({ baseUrl: apiBase, fetcher });
    await expect(createStampHttpRepository().checkIn('place/1', body, key)).rejects.toMatchObject({ code: 'INVALID_STAMP_RESPONSE' });
  });

  it('replays a lost write with the same body and key and refreshes CSRF only once across that write', async () => {
    const fetcher = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(csrf('first'))
      .mockResolvedValueOnce(json({ code: 'CSRF_INVALID' }, 403))
      .mockResolvedValueOnce(csrf('second'))
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce(json({ code: 'CSRF_INVALID' }, 403));
    resetApiClientForTests({ baseUrl: apiBase, fetcher });
    await expect(createStampHttpRepository().checkIn('place/1', body, key)).rejects.toMatchObject({ code: 'CSRF_INVALID' });
    const writes = fetcher.mock.calls.filter(([url]) => url === apiBase + checkInPath).map(([, init]) => init);
    expect(writes).toHaveLength(3);
    expect(writes.map((init) => init?.body)).toEqual([JSON.stringify(body), JSON.stringify(body), JSON.stringify(body)]);
    expect(writes.map((init) => new Headers(init?.headers).get('Idempotency-Key'))).toEqual([key, key, key]);
    expect(writes.map((init) => new Headers(init?.headers).get('X-CSRF-TOKEN'))).toEqual(['first', 'second', 'second']);
    expect(fetcher.mock.calls.filter(([url]) => url === apiBase + '/auth/csrf')).toHaveLength(2);
  });

  it.each([
    [401, 'AUTH_REQUIRED'], [404, 'NOT_FOUND'], [409, 'IDEMPOTENCY_CONFLICT'],
    [422, 'OUTSIDE_CHECK_IN_RADIUS'], [422, 'LOCATION_ACCURACY_TOO_LOW'],
    [429, 'CHECK_IN_RATE_LIMITED'], [503, 'SERVICE_UNAVAILABLE'],
  ])('passes through %s %s without resending the write', async (status, code) => {
    const fetcher = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(csrf('first'))
      .mockResolvedValueOnce(json({ code }, status, { 'Retry-After': '30' }));
    resetApiClientForTests({ baseUrl: apiBase, fetcher });
    await expect(createStampHttpRepository().checkIn('place/1', body, key)).rejects.toMatchObject({
      status, code, headers: { 'retry-after': '30' },
    });
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it('reads eligibility publicly and replaces progress from claim and equipment responses', async () => {
    const request = vi.fn(async (path: string) => path === '/stamps/eligibility' ? { items: [] } : fixtures.claimed);
    const repo = createStampHttpRepository(request);
    await expect(repo.getEligibility(['p-one', 'p-two'])).resolves.toEqual({ items: [] });
    await expect(repo.getRewards()).resolves.toEqual(fixtures.claimed);
    await expect(repo.claimReward('smile_profile', true, key)).resolves.toEqual(fixtures.claimed);
    await expect(repo.setRewardEquipment('PROFILE', null, key)).resolves.toEqual(fixtures.claimed);
    expect(request).toHaveBeenCalledWith('/stamps/eligibility', expect.objectContaining({
      method: 'GET', params: { placeIds: 'p-one,p-two' },
    }));
    expect(request).toHaveBeenCalledWith('/me/rewards/smile_profile/claim', expect.objectContaining({
      method: 'POST', body: { equip: true }, csrf: true, idempotencyKey: key,
    }));
    expect(request).toHaveBeenCalledWith('/me/stamp-rewards/equipment/PROFILE', expect.objectContaining({
      method: 'PUT', body: { code: null }, csrf: true, idempotencyKey: key,
    }));
  });
});
