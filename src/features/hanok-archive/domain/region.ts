// The backend sends a full (sometimes translated) address in `regionName`.
// ponytail: read the province from the text; drop this once the API sends a region code.
const REGIONS: [string, RegExp][] = [
  ['서울', /서울|Seoul|ソウル|首尔|首爾/gi],
  ['부산', /부산|Busan|釜山/gi],
  ['대구', /대구|Daegu|大邱/gi],
  ['인천', /인천|Incheon|仁川/gi],
  ['광주', /광주|Gwangju|光州/gi],
  ['대전', /대전|Daejeon|大田/gi],
  ['울산', /울산|Ulsan|蔚山/gi],
  ['세종', /세종|Sejong|世宗/gi],
  ['경기', /경기|Gyeonggi|京畿/gi],
  ['강원', /강원|Gangwon|江原/gi],
  ['충북', /충북|충청북|Chungbuk|Chungcheongbuk|North Chungcheong|忠北|忠清北/gi],
  ['충남', /충남|충청남|Chungnam|Chungcheongnam|South Chungcheong|忠南|忠清南/gi],
  ['전북', /전북|전라북|Jeonbuk|Jeollabuk|North Jeolla|全北|全羅北|全罗北/gi],
  ['전남', /전남|전라남|Jeonnam|Jeollanam|South Jeolla|全南|全羅南|全罗南/gi],
  ['경북', /경북|경상북|Gyeongbuk|Gyeongsangbuk|North Gyeongsang|慶北|庆北|慶尚北|庆尚北/gi],
  ['경남', /경남|경상남|Gyeongnam|Gyeongsangnam|South Gyeongsang|慶南|庆南|慶尚南|庆尚南/gi],
  ['제주', /제주|Jeju|済州|济州|濟州/gi],
];
const JEONNAM_GWANGJU = /전남\s*광주|Jeonnam[\s-]*Gwangju|Gwangju[\s-]*Jeonnam|全南\s*光州|全[羅罗]南道\s*光州/i;
const GWANGJU_DISTRICT = /(^|\s)(동|서|남|북|광산)구(\s|$)|\b(Dong|Seo|Nam|Buk|Gwangsan)-gu\b|[東东西南北]区|光山区/i;
const CJK = /[\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7a3]/;

export const OTHER_REGION = '기타';

/** Short Korean region key, the same one the filters use in every language. */
export function resolveRegion(fullAddress: string | null | undefined): string {
  // Notes in brackets name a street or a building, e.g. "Seoul (Sejongno)".
  const address = fullAddress?.replace(/\([^)]*\)?/g, ' ').trim();
  if (!address) return OTHER_REGION;
  if (JEONNAM_GWANGJU.test(address)) return GWANGJU_DISTRICT.test(address) ? '광주' : '전남';
  const hits = REGIONS.flatMap(([key, name]) => [...address.matchAll(name)].map((m) => ({ key, at: m.index })));
  hits.sort((a, b) => a.at - b.at);
  // Korean, Japanese and Chinese addresses start with the province; English ones end with it.
  return (CJK.test(address) ? hits[0] : hits.at(-1))?.key ?? OTHER_REGION;
}
