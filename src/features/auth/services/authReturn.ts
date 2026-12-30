/*
  카카오 로그인 복귀 흐름의 순수 로직 (가이드 §1-1, §1-2).

  훅(useAuth, useAuthReturn)은 이 모듈의 함수로 네비게이션만 수행한다 —
  BE/FE 원인 판별 테스트가 여기서 계약 전체를 커버한다.
*/

export type AuthReturnResult = 'success' | 'failed' | null;

/**
 * `{returnTo}?auth=success|failed` 복귀 쿼리를 판별한다. 성공·실패 외 값은 null.
 */
export function parseAuthReturnParam(search: string): AuthReturnResult {
  const raw = search.startsWith('?') ? search.slice(1) : search;
  const value = new URLSearchParams(raw).get('auth');
  return value === 'success' || value === 'failed' ? value : null;
}

const LOCALE_PREFIX_RE = /^\/(ko|en|ja|zh)(?=\/|$)/;

/**
 * open redirect 및 /auth/* 리다이렉트 루프를 방지하며 안전한 내부 경로만 허용한다.
 * `stripLocale: true`는 next-intl `useRouter`에 전달할 때 로케일 이중 프리픽스(`/ko/ko/...`)를 막는다.
 */
export function sanitizeInternalNextPath(
  raw: string | null | undefined,
  options?: { stripLocale?: boolean; fallback?: string }
): string {
  const fallback = options?.fallback ?? '/';
  if (!raw || !raw.startsWith('/') || raw.startsWith('//') || raw.startsWith('/\\')) {
    return fallback;
  }
  try {
    const base = typeof window !== 'undefined' ? window.location.origin : 'https://www.onmaru.site';
    const u = new URL(raw, base);
    if (u.origin !== base) return fallback;
    let pathname = u.pathname;
    if (options?.stripLocale) {
      pathname = pathname.replace(LOCALE_PREFIX_RE, '') || '/';
    }
    const withoutLocale = pathname.replace(LOCALE_PREFIX_RE, '');
    if (withoutLocale === '/auth' || withoutLocale.startsWith('/auth/')) {
      return fallback;
    }
    const out = pathname + u.search + u.hash;
    if (!out.startsWith('/') || out.startsWith('//') || out.startsWith('/\\')) {
      return fallback;
    }
    return out;
  } catch {
    return fallback;
  }
}

/**
 * 로그인 시작 시 돌아갈 내부 경로를 정한다 (open redirect 방지를 위해 경로만 넘긴다).
 * - 여정 저장 intent가 대기 중이면 `/`로 돌아와 저장을 마저 끝낸다.
 * - 로그인 화면(`auth/*`)에서 시작했으면 안전한 `next` 쿼리가 있을 때 해당 경로를 쓰고, 없으면 `/`를 쓴다.
 * - 그 외엔 로그인을 시작한 페이지·쿼리를 그대로 유지한다.
 */
export function resolveKakaoLoginReturnTo(options: {
  pathname: string;
  search: string;
  hasPendingSave: boolean;
}): string {
  if (options.hasPendingSave) return '/';
  const localeMatch = options.pathname.match(LOCALE_PREFIX_RE);
  const localePrefix = localeMatch?.[0] ?? '';
  const pathnameWithoutLocale = options.pathname.replace(LOCALE_PREFIX_RE, '');
  if (pathnameWithoutLocale !== '/auth' && !pathnameWithoutLocale.startsWith('/auth/')) {
    return `${options.pathname}${options.search}`;
  }
  const rawSearch = options.search.startsWith('?') ? options.search.slice(1) : options.search;
  const rawNext = new URLSearchParams(rawSearch).get('next');
  const safeNext = sanitizeInternalNextPath(rawNext, { fallback: '' });
  if (!safeNext) return '/';
  if (localePrefix && !LOCALE_PREFIX_RE.test(safeNext)) {
    return safeNext === '/' ? localePrefix : `${localePrefix}${safeNext}`;
  }
  return safeNext;
}

/**
 * 복귀 처리 후 `auth` 파라미터만 제거한 URL을 만든다 — 뒤로 가기·새로고침 재처리 방지.
 */
export function buildAuthReturnCleanup(pathname: string, search: string): string {
  const raw = search.startsWith('?') ? search.slice(1) : search;
  const params = new URLSearchParams(raw);
  params.delete('auth');
  const remaining = params.toString();
  return remaining ? `${pathname}?${remaining}` : pathname;
}
