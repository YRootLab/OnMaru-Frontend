export type CsrfToken = {
  token: string;
  headerName: string;
};

function trimTrailingSlash(value: string): string {
  return value.replace(/\/+$/, '');
}

function isCsrfToken(value: unknown): value is CsrfToken {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as { token?: unknown }).token === 'string' &&
    typeof (value as { headerName?: unknown }).headerName === 'string'
  );
}

export function createCsrfTokenProvider(fetcher: typeof fetch, baseUrl: string) {
  // 서버 쿠키 수명 30분보다 일찍 갱신한다.
  const ttlMs = 25 * 60_000;
  let expiresAt = 0;
  let cachedToken: CsrfToken | null = null;
  let pending: Promise<CsrfToken> | null = null;

  const load = async (): Promise<CsrfToken> => {
    const response = await fetcher(`${trimTrailingSlash(baseUrl)}/auth/csrf`, {
      method: 'GET',
      credentials: 'include',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch CSRF token: ${response.status}`);
    }

    const payload = await response.json();
    if (!isCsrfToken(payload)) {
      throw new Error('Invalid CSRF token response');
    }
    return payload;
  };

  return {
    async getToken(): Promise<CsrfToken> {
      if (cachedToken && Date.now() < expiresAt) return cachedToken;
      if (!pending) {
        const startedAt = Date.now();
        const request = load();
        pending = request;
        void request.then(
          (token) => {
            if (pending !== request) return;
            cachedToken = token;
            expiresAt = startedAt + ttlMs;
            pending = null;
          },
          () => {
            if (pending === request) pending = null;
          },
        );
      }
      return pending;
    },
    reset(rejected?: CsrfToken): void {
      // 늦게 도착한 403이 이미 시작된 갱신이나 새 토큰을 지우지 않도록 한다.
      if (rejected && (pending || rejected !== cachedToken)) return;
      cachedToken = null;
      pending = null;
    },
  };
}
