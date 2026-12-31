import { NextResponse } from 'next/server';
import { fetchBackendHanoksAsArchive } from '@/features/hanok-archive/public/catalog';

// Public catalog data only. The CDN answers at once and refreshes in the background.
const CDN_CACHE = 'public, s-maxage=3600, stale-while-revalidate=86400';

export async function GET(request: Request) {
  try {
    const locale = new URL(request.url).searchParams.get('locale') ?? 'ko';
    const data = await fetchBackendHanoksAsArchive(['en','ja','zh'].includes(locale) ? locale : 'ko');
    return NextResponse.json(data, data.villages.length > 0 ? { headers: { 'Cache-Control': CDN_CACHE } } : undefined);
  } catch (error: unknown) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : '한옥 아카이브 데이터를 불러오지 못했습니다' },
      { status: 500 },
    );
  }
}
