import type { NextConfig } from "next";
import path from "path";
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

function resolveKakaoMapKey(env: Record<string, string | undefined>): string | undefined {
  const key = env.NEXT_PUBLIC_KAKAO_MAP_KEY?.trim() || env.KAKAO_MAP_KEY?.trim();
  return key || undefined;
}

const kakaoMapKey = resolveKakaoMapKey(process.env);

const CSP = [
  "default-src 'self'",
  // Next.js inline scripts (nonce 방식으로 처리하므로 unsafe-inline 불필요)
  "script-src 'self' https://maps.googleapis.com https://maps.gstatic.com 'unsafe-inline' https://www.googletagmanager.com https://www.clarity.ms https://dapi.kakao.com/v2/maps/ https://t1.kakaocdn.net/mapjsapi/",
  // Emotion CSS-in-JS는 런타임에 style을 삽입하므로 unsafe-inline 필요
  "style-src 'self' https://fonts.googleapis.com 'unsafe-inline'",
  // 이미지: 한옥 API, TourAPI CDN, 카카오맵 타일
  "img-src 'self' data: blob: https:",
  // 미디어: ODII 오디오
  "media-src 'self' https:",
  // 외부 연결: 백엔드 API, GTM, Clarity, 카카오맵, Supabase
  "connect-src 'self' https://maps.googleapis.com https://maps.gstatic.com https://mapsresources-pa.googleapis.com https://api.onmaru.site wss://api.onmaru.site https://www.google-analytics.com https://www.clarity.ms https://dapi.kakao.com https://*.supabase.co wss://*.supabase.co",
  // 폰트
  "font-src 'self' https://fonts.gstatic.com",
  // 카카오맵 iframe + 클릭재킹 방지 (X-Frame-Options와 함께 이중 보호)
  "frame-src https://map.kakao.com",
  "frame-ancestors 'self'",
  // object 완전 차단
  "object-src 'none'",
  // base URI 제한
  "base-uri 'self'",
  // form 제출 제한
  "form-action 'self'",
].join('; ');

const securityHeaders = [
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(self), payment=(), usb=(), bluetooth=(), midi=(), interest-cohort=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
  { key: 'X-Permitted-Cross-Domain-Policies', value: 'none' },
  { key: 'Content-Security-Policy', value: CSP },
];

const nextConfig: NextConfig = {
  productionBrowserSourceMaps: false,
  // 로컬에서 상단 탭을 다시 열 때 페이지를 매번 재컴파일하지 않도록 유지한다.
  onDemandEntries: { maxInactiveAge: 5 * 60_000, pagesBufferLength: 8 },
  ...(process.env.NODE_ENV === 'development' && {
    experimental: { optimizePackageImports: ['@hugeicons/core-free-icons'] },
  }),
  compiler: {
    emotion: true,
    removeConsole: process.env.NODE_ENV === 'production' ? { exclude: ['error'] } : false,
  },
  turbopack: {
    root: path.resolve(process.cwd()),
  },
  async headers() {
    return [{ source: '/(.*)', headers: securityHeaders }];
  },
  async rewrites() {
    const backendUrl = process.env.API_PROXY_UPSTREAM ?? process.env.NEXT_PUBLIC_API_URL_INTERNAL ?? 'https://api.onmaru.site';
    return [
      {
        source: '/api/proxy/:path*',
        destination: `${backendUrl}/:path*`,
      },
    ];
  },
  env: {
    NEXT_PUBLIC_STAMP_REWARDS_ENABLED: process.env.NEXT_PUBLIC_STAMP_REWARDS_ENABLED === 'true' ? 'true' : 'false',
    ...(kakaoMapKey ? { NEXT_PUBLIC_KAKAO_MAP_KEY: kakaoMapKey } : {}),
    NEXT_PUBLIC_PRESENCE_ENABLED: process.env.NEXT_PUBLIC_PRESENCE_ENABLED ?? 'true',
    NEXT_PUBLIC_PRESENCE_TRANSPORT: process.env.NEXT_PUBLIC_PRESENCE_TRANSPORT ?? 'sse',
  },
};

export default withNextIntl(nextConfig);

