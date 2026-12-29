export type PickItem = { name: string; address?: string | null; story?: string };

export const keyOf = (item: PickItem) => item.story
  ? 'audio:' + item.story
  : item.name.trim() + '|' + (item.address ?? '').trim();

export function readItems(raw: string): PickItem[] {
  try {
    const items: unknown = JSON.parse(raw);
    if (Array.isArray(items)) return items.filter(item => item && typeof item.name === 'string'
      && (!item.address || typeof item.address === 'string')
      && (!item.story || typeof item.story === 'string')).slice(0, 12);
  } catch { /* An unreadable draft must not block discovery. */ }
  return [];
}

export function shareText(items: PickItem[], locale: string) {
  return items.map(({name, address, story}, i) => {
    const link = story ? 'https://www.onmaru.site/' + locale + '/sorimaru?stid=' + encodeURIComponent(story)
      : 'https://map.kakao.com/link/search/' + encodeURIComponent(address || name);
    return [`${i + 1}. ${name}`, address, link].filter(Boolean).join('\n');
  }).join('\n\n');
}

const escapeText = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');

export function guideHtml(items: PickItem[], locale: string, title: string) {
  const lang = ['en','ja','zh'].includes(locale) ? locale : 'ko';
  const actions = { ko: ['지도 열기','이야기 듣기'], en: ['Open map','Listen'], ja: ['地図を見る','聴く'], zh: ['查看地图','收听'] }[lang]!;
  const rows = items.map(item => {
    const url = shareText([item], lang).split('\n').pop()!;
    return `<li><h2>${escapeText(item.name)}</h2><p>${escapeText(item.address || '')}</p><a rel="noreferrer" href="${escapeText(url)}">${actions[item.story ? 1 : 0]} ↗</a></li>`;
  }).join('');
  return `<!doctype html><html lang="${lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<title>${escapeText(title)}</title><style>
body{max-width:620px;margin:6vh auto;padding:0 24px;color:#183a33;font:17px/1.6 system-ui;overflow-wrap:anywhere}
h1{font:700 36px/1.3 serif;letter-spacing:-.04em}ol{padding-left:24px}li{break-inside:avoid;padding:18px 0;border-bottom:1px solid #ccc}
h2,p{margin:0 0 6px}h2{font-size:20px}p{color:#4a5251}a{color:#185345;display:inline-block;padding:10px 0}footer{margin:24px 0}
@media print{a:after{content: ' ' attr(href);font-size:11px}}</style>
<h1>${escapeText(title)}</h1><ol>${rows}</ol><footer><a href="https://www.onmaru.site/${lang}">OnMaru</a> · 한국관광공사 TourAPI / Odii</footer></html>`;
}
