export function mapLanguage(locale: string, key?: string) {
  if (!key?.trim()) return null;
  if (locale === 'zh') return 'zh-CN';
  return locale === 'ja' || locale === 'en' ? locale : null;
}

let pending: Promise<typeof google.maps> | undefined;
let language: string | undefined;

export function loadGoogleMaps(key: string, lang: string) {
  if (pending) {
    if (language !== lang) return Promise.reject(new Error('Map language changed'));
    return pending;
  }
  language = lang;
  pending = new Promise<typeof google.maps>((resolve, reject) => {
    const script = document.createElement('script');
    const query = new URLSearchParams({ key, language: lang, region: 'KR', v: 'quarterly' });
    script.src = 'https://maps.googleapis.com/maps/api/js?' + query;
    script.async = true;
    script.onload = () => {
      if (typeof google !== 'undefined' && google.maps?.Map) resolve(google.maps);
      else reject(new Error('Maps unavailable'));
    };
    script.onerror = () => reject(new Error('Maps load failed'));
    document.head.appendChild(script);
  });
  return pending;
}
