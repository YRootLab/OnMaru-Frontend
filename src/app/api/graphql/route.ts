import { startServerAndCreateNextHandler } from '@as-integrations/next';
import { getApolloServer } from '@/lib/graphql/server';
import { NextRequest, NextResponse } from 'next/server';

// IP당 분당 60회 제한 (인메모리, 단일 인스턴스 기준)
// ponytail: 단일 Map 카운터, 멀티 인스턴스 환경에선 Redis로 교체
const rateMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 60;
const WINDOW_MS = 60_000;
const MAP_MAX = 10_000; // 메모리 상한: 약 1MB 미만

// x-vercel-forwarded-for는 Vercel 인프라가 설정 — 클라이언트 조작 불가
// 로컬/비Vercel 환경에서는 'unknown' 으로 폴백 (rate limit 적용 안 됨)
function getIp(req: NextRequest): string {
  return req.headers.get('x-vercel-forwarded-for') ?? 'unknown';
}

function isRateLimited(ip: string): boolean {
  if (ip === 'unknown') return false;
  const now = Date.now();

  // 만료된 항목이 쌓이면 정리
  if (rateMap.size >= MAP_MAX) {
    for (const [key, val] of rateMap) {
      if (now >= val.resetAt) rateMap.delete(key);
      if (rateMap.size < MAP_MAX) break;
    }
  }

  const entry = rateMap.get(ip);
  if (!entry || now >= entry.resetAt) {
    if (!entry && rateMap.size >= MAP_MAX) return true;
    rateMap.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_LIMIT;
}

const apolloHandler = startServerAndCreateNextHandler<NextRequest>(getApolloServer(), {
  context: async (req) => {
    const requested=req.headers.get('Accept-Language')?.split(',')[0].split('-')[0].toLowerCase();
    return {req,locale: requested && ['ko','en','ja','zh'].includes(requested) ? requested : 'ko'};
  },
});

async function handler(req: NextRequest) {
  const ip = getIp(req);
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { errors: [{ message: 'Too many requests' }] },
      { status: 429, headers: { 'Retry-After': '60' } },
    );
  }
  return apolloHandler(req);
}

export { handler as GET, handler as POST };
