/** Resolve the selected route language, including when a browser has a different OS language. */
export function currentApiLocale(): 'ko' | 'en' | 'ja' | 'zh' {
  if (typeof window === 'undefined') return 'ko';
  const part = window.location.pathname.split('/')[1];
  return part === 'en' || part === 'ja' || part === 'zh' ? part : 'ko';
}

export function currentContentLanguage(): string {
  return { ko: 'ko-KR', en: 'en-US', ja: 'ja-JP', zh: 'zh-CN' }[currentApiLocale()];
}

export function localizedApiUrl(path: string): string {
  if (/^[a-z][a-z\d+.-]*:/i.test(path) && !/^https?:/.test(path)) return path;
  const url = new URL(path, typeof window === 'undefined' ? 'https://onmaru.site' : window.location.origin);
  if (currentApiLocale() === 'ko' || url.searchParams.has('locale')) return path;
  url.searchParams.set('locale', currentApiLocale());
  return /^https?:/.test(path) ? url.toString() : url.pathname + url.search + url.hash;
}
