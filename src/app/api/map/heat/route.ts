import { NextResponse } from 'next/server';
import {
  defaultMapInsightsRepository,
  toHeatSpot,
} from '@/features/map/services/mapInsights.service';

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const date = params.get('date') || undefined;
  const regionCode = params.get('regionCode') || undefined;
  const metric = params.get('metric') || 'CONGESTION_SCORE';

  try {
    const result = await defaultMapInsightsRepository.getHeatmap({ date, regionCode, metric });
    const spots = result.spots.map((spot) => toHeatSpot(spot, result.generatedAt));
    return NextResponse.json({
      spots,
      days: [{ ymd: result.observedDate, weekday: '' }],
      count: spots.length,
      coverageStatus: result.coverageStatus,
      updatedAt: result.generatedAt,
    });
  } catch (error) {
    console.error('백엔드 권역 히트맵 API 호출 실패:', error);
    return NextResponse.json(
      {
        spots: [],
        count: 0,
        coverageStatus: 'MISSING',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 502 },
    );
  }
}
