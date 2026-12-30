import { apiRequest, USE_MOCK } from '@/lib/api/client';
import type { Discovery, Cell, Source, Results, External } from '../application/visitSearch';
import { validPosition } from '../application/map';

async function read<T>(
  path: string,
  signal: AbortSignal,
  params?: Record<string, string | number>,
  body?: object,
) {
  if (USE_MOCK) throw Error();
  return apiRequest<T>('/planner/places/' + path, {
    signal,
    cache: 'no-store',
    retry: false,
    params,
    ...(body ? { method: 'POST', csrf: true, body } : {}),
  });
}
function source(s: Source) {
  return typeof s.category === 'string' && typeof s.provider === 'string' && typeof s.dataAsOf === 'string';
}
export const discovery: Discovery = {
  async catalog(body, signal) {
    const page = await read<Results & { source: string }>('catalog/search', signal, undefined, body);
    if (
      page.source !== 'ONMARU' ||
      !page.items.every(
        (p) =>
          source(p) &&
          validPosition(p) &&
          typeof p.name === 'string' &&
          typeof p.address === 'string' &&
          typeof p.placeId === 'string' &&
          typeof p.regionCode === 'string' &&
          (p.distanceM === null || Number.isFinite(p.distanceM)) &&
          (p.provider !== 'SEMAS' || typeof p.catalogRevisionId === 'string'),
      )
    )
      throw Error();
    return page;
  },
  async coverage(regionCode, signal) {
    const result = await read<{ regionCode: string; items: Source[] }>('coverage', signal, { regionCode });
    if (result.regionCode !== regionCode || !result.items.every(source)) throw Error();
    return result.items;
  },
  async overview(level, signal) {
    const result = await read<{ level: number; cells: Cell[] }>('overview', signal, {
      level,
      category: 'ALL',
    });
    if (
      result.level !== level ||
      !result.cells.every(
        (c) => validPosition(c) && Number.isSafeInteger(c.count) && typeof c.id === 'string',
      )
    )
      throw Error();
    return result.cells;
  },
  async external(query, page, signal) {
    const result = await read<{ source: string; items: External[]; hasMore: boolean }>(
      'kakao/search',
      signal,
      undefined,
      { query, page },
    );
    if (
      result.source !== 'KAKAO_LIVE' ||
      !result.items.every(
        (p) =>
          typeof p.name === 'string' &&
          typeof p.address === 'string' &&
          typeof p.category === 'string' &&
          /^https:\/\/place\.map\.kakao\.com\/\d+$/.test(p.placeUrl),
      )
    )
      throw Error();
    return result;
  },
};
