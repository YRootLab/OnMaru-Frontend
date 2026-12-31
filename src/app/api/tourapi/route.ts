import { NextResponse } from 'next/server';
import { fetchBackendHanoksAsArchive } from '@/features/hanok-archive/public/catalog';

export async function GET(request: Request) {
  try {
    const locale = new URL(request.url).searchParams.get('locale') ?? 'ko';
    const data = await fetchBackendHanoksAsArchive(['en','ja','zh'].includes(locale) ? locale : 'ko');
    return NextResponse.json(data);
  } catch (error: unknown) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : '한옥 아카이브 데이터를 불러오지 못했습니다' },
      { status: 500 },
    );
  }
}
