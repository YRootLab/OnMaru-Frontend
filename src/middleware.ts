import { NextRequest, NextResponse } from 'next/server';

const LOCALES = ['ko', 'en', 'ja', 'zh'];
const DEFAULT_LOCALE = 'ko';

function getLocale(request: NextRequest): string {
  const cookieLocale = request.cookies.get('NEXT_LOCALE')?.value;
  if (cookieLocale && LOCALES.includes(cookieLocale)) {
    return cookieLocale;
  }
  const acceptLang = request.headers.get('accept-language');
  if (acceptLang) {
    const preferred = acceptLang.split(',')[0].trim().substring(0, 2).toLowerCase();
    if (LOCALES.includes(preferred)) {
      return preferred;
    }
  }
  return DEFAULT_LOCALE;
}

export function middleware(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64');
  const usesStagingApi = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, '') === 'https://staging-api.onmaru.site';

  const csp = [
    "default-src 'self'",
    // strict-dynamic: nonce'd script이 로드한 하위 스크립트도 신뢰. URL 화이트리스트는 CSP1 폴백용.
    // unsafe-eval: React 개발 모드 전용 (callstack 재구성 등). 프로덕션에선 포함 안 됨.
    `script-src 'nonce-${nonce}' 'strict-dynamic' https: 'unsafe-inline'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline' https://spoqa.github.io https://cdn.jsdelivr.net",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data: https://spoqa.github.io https://cdn.jsdelivr.net",
    "connect-src 'self' blob: https: wss:",
    `media-src 'self' blob: https://sfj608538-sfj608538.ktcdn.co.kr${usesStagingApi ? ' https://samplelib.com' : ''}`,
    "worker-src 'self' blob: https:",
    "frame-src https://www.googletagmanager.com",
    "frame-ancestors 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "upgrade-insecure-requests",
  ].join('; ');

  const { pathname } = request.nextUrl;
  const pathnameLocale = pathname.split('/')[1];
  const requestLocale = LOCALES.includes(pathnameLocale) ? pathnameLocale : getLocale(request);

  // /api/proxy path traversal 방지: /../ 또는 %2f..%2f 패턴 차단
  if (pathname.startsWith('/api/proxy/') || pathname === '/api/proxy') {
    let decoded: string;
    try {
      decoded = decodeURIComponent(pathname);
    } catch {
      return NextResponse.json({ error: 'Bad Request' }, { status: 400 });
    }
    if (decoded.includes('..')) {
      return NextResponse.json({ error: 'Bad Request' }, { status: 400 });
    }
  }

  // Public assets (for example `/anchae.glb`) must retain their root URL;
  // locale-rewriting them turns model and media requests into 404s.
  if (/^\/(?:[a-z]{2}\/)?(?:admin|dev)(?:\/|$)/.test(pathname) && !(pathname === '/dev/particle-bench' && process.env.NODE_ENV === 'development')) {
    return new NextResponse(null, {status: 404, headers: {'X-Robots-Tag': 'noindex'}});
  }
  const isPublicAsset = /\/[^/]+\.[^/]+$/.test(pathname);
  const isExcluded = pathname.startsWith('/api') || pathname.startsWith('/dalbit-7c42ab19') || pathname === '/dev/particle-bench' || pathname.startsWith('/_next') || isPublicAsset;

  const reqHeaders = new Headers(request.headers);
  reqHeaders.set('x-nonce', nonce);
  reqHeaders.set('x-locale', requestLocale);
  reqHeaders.set('X-NEXT-INTL-LOCALE', requestLocale);
  reqHeaders.set('Content-Security-Policy', csp);

  let response: NextResponse;

  if (isExcluded) {
    response = NextResponse.next({ request: { headers: reqHeaders } });
  } else {
    const pathnameHasLocale = LOCALES.some(
      (loc) => pathname === `/${loc}` || pathname.startsWith(`/${loc}/`),
    );

    if (pathnameHasLocale) {
      response = NextResponse.next({ request: { headers: reqHeaders } });
    } else {
      const locale = getLocale(request);
      const url = request.nextUrl.clone();
      url.pathname = `/${locale}${pathname === '/' ? '' : pathname}`;
      response = NextResponse.redirect(url);
    }
  }

  response.headers.set('Content-Security-Policy', csp);
  response.headers.set('x-nonce', nonce);
  if (
    pathname.startsWith('/dalbit-7c42ab19') ||
    pathname.includes('/auth/') || pathname.includes('/mypage') ||
    pathname.includes('/sorimaru/be-ver')
  ) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
  }

  return response;
}

export const config = {
  matcher: [
    '/api/proxy/:path*',
    {
      source: '/((?!_next/static|_next/image|favicon.ico).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },
  ],
};

