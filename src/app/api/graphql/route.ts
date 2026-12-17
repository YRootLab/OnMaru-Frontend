import { startServerAndCreateNextHandler } from '@as-integrations/next';
import { getApolloServer } from '@/lib/graphql/server';
import { NextRequest, NextResponse } from 'next/server';

// IP당 분당 60회 제한 (인메모리, 단일 인스턴스 기준)
// ponytail: 단일 Map 카운터, 멀티 인스턴스 환경에선 Redis로 교체
const rateMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 60;
const WINDOW_MS = 60_000;

function getIp(req: NextRequest): string {
  return (
    req.headers.get('x-forwarded-for')?.split(',')[0].trim() ??
    req.headers.get('x-real-ip') ??
    'unknown'
  );
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateMap.get(ip);
  if (!entry || now >= entry.resetAt) {
    rateMap.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_LIMIT;
}

const apolloHandler = startServerAndCreateNextHandler<NextRequest>(getApolloServer(), {
  context: async (req) => ({ req }),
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
