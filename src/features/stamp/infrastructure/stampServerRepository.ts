import 'server-only';
import type { ApiRequestOptions } from '@/lib/api/client';
import { createStampHttpRepository } from './stampHttpRepository';
import { normalizeStampApiBase, selectStampServerApiBase } from './stampServerBase';

export function createStampServerRepository(base: string) {
  const normalizedBase = normalizeStampApiBase(base);
  const requester = async (path: string, options: ApiRequestOptions = {}): Promise<unknown> => {
    const response = await fetch(`${normalizedBase}/api/v1/${path.replace(/^\/+/, '')}`, {
      method: options.method ?? 'GET',
      headers: { Accept: 'application/json' },
      cache: options.cache,
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok) throw payload ?? new Error(`Stamp API failed: ${response.status}`);
    return payload;
  };
  return createStampHttpRepository(requester);
}

export function getStampServerRepository() {
  const base = selectStampServerApiBase({
    internal: process.env.NEXT_PUBLIC_API_URL_INTERNAL,
    public: process.env.NEXT_PUBLIC_API_URL,
  });
  return createStampServerRepository(base);
}
