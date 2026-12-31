import { NextResponse } from 'next/server';
import { fetchBackendHanoksAsArchive } from '@/features/hanok-archive/public/catalog';

export async function GET(request: Request) {
  try {
    const data = await fetchBackendHanoksAsArchive(new URL(request.url).searchParams.get('locale') === 'en' ? 'en' : 'ko');
    return NextResponse.json(data);
  } catch (error: unknown) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : '한옥 아카이브 데이터를 불러오지 못했습니다' },
      { status: 500 },
    );
  }
}
