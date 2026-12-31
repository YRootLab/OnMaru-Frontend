export type SupportedPlaceLocale = 'ko' | 'en' | 'ja' | 'zh';

const HANGUL_REGEX = /[\uAC00-\uD7A3\u1100-\u11FF\u3130-\u318F]/;
const HANGUL_SYLLABLE_START = 0xac00;
const HANGUL_SYLLABLE_END = 0xd7a3;

const INITIALS = [
  'g', 'kk', 'n', 'd', 'tt', 'r', 'm', 'b', 'pp',
  's', 'ss', '', 'j', 'jj', 'ch', 'k', 't', 'p', 'h',
] as const;

const MEDIALS = [
  'a', 'ae', 'ya', 'yae', 'eo', 'e', 'yeo', 'ye',
  'o', 'wa', 'wae', 'oe', 'yo', 'u', 'wo', 'we',
  'wi', 'yu', 'eu', 'ui', 'i',
] as const;

const FINALS = [
  '', 'k', 'k', 'k', 'n', 'n', 'n', 't', 'l', 'l',
  'l', 'l', 'l', 'l', 'l', 'l', 'm', 'p', 'p', 't',
  't', 'ng', 't', 't', 'k', 't', 'p', 't',
] as const;

const PROVINCE_KEY_MAP: Record<string, string> = {
  서울특별시: '서울',
  부산광역시: '부산',
  대구광역시: '대구',
  인천광역시: '인천',
  광주광역시: '광주',
  대전광역시: '대전',
  울산광역시: '울산',
  세종특별자치시: '세종',
  경기도: '경기',
  강원도: '강원',
  강원특별자치도: '강원',
  충청북도: '충북',
  충청남도: '충남',
  전라북도: '전북',
  전북특별자치도: '전북',
  전라남도: '전남',
  전남광주통합특별시: '전남',
  경상북도: '경북',
  경상남도: '경남',
  제주특별자치도: '제주',
};

const REGION_LABELS: Record<string, Record<SupportedPlaceLocale, string>> = {
  서울: { ko: '서울', en: 'Seoul', ja: 'ソウル', zh: '首尔' },
  부산: { ko: '부산', en: 'Busan', ja: '釜山', zh: '釜山' },
  대구: { ko: '대구', en: 'Daegu', ja: '大邱', zh: '大邱' },
  인천: { ko: '인천', en: 'Incheon', ja: '仁川', zh: '仁川' },
  광주: { ko: '광주', en: 'Gwangju', ja: '光州', zh: '光州' },
  대전: { ko: '대전', en: 'Daejeon', ja: '大田', zh: '大田' },
  울산: { ko: '울산', en: 'Ulsan', ja: '蔚山', zh: '蔚山' },
  세종: { ko: '세종', en: 'Sejong', ja: '世宗', zh: '世宗' },
  경기: { ko: '경기', en: 'Gyeonggi', ja: '京畿', zh: '京畿' },
  강원: { ko: '강원', en: 'Gangwon', ja: '江原', zh: '江原' },
  충북: { ko: '충북', en: 'Chungbuk', ja: '忠北', zh: '忠北' },
  충남: { ko: '충남', en: 'Chungnam', ja: '忠南', zh: '忠南' },
  전북: { ko: '전북', en: 'Jeonbuk', ja: '全北', zh: '全北' },
  전남: { ko: '전남', en: 'Jeonnam', ja: '全南', zh: '全南' },
  경북: { ko: '경북', en: 'Gyeongbuk', ja: '慶北', zh: '庆北' },
  경남: { ko: '경남', en: 'Gyeongnam', ja: '慶南', zh: '庆南' },
  제주: { ko: '제주', en: 'Jeju', ja: '済州', zh: '济州' },
  기타: { ko: '기타', en: 'Other', ja: 'その他', zh: '其他' },
  '주변 한옥': { ko: '주변 한옥', en: 'Nearby Hanok', ja: '周辺の韓屋', zh: '周边韩屋' },
};

const ADDRESS_PROVINCE_ROMANIZED: Record<string, string> = {
  서울특별시: 'Seoul',
  서울시: 'Seoul',
  서울: 'Seoul',
  부산광역시: 'Busan',
  부산시: 'Busan',
  부산: 'Busan',
  대구광역시: 'Daegu',
  대구시: 'Daegu',
  대구: 'Daegu',
  인천광역시: 'Incheon',
  인천시: 'Incheon',
  인천: 'Incheon',
  광주광역시: 'Gwangju',
  광주시: 'Gwangju',
  광주: 'Gwangju',
  대전광역시: 'Daejeon',
  대전시: 'Daejeon',
  대전: 'Daejeon',
  울산광역시: 'Ulsan',
  울산시: 'Ulsan',
  울산: 'Ulsan',
  세종특별자치시: 'Sejong',
  세종시: 'Sejong',
  세종: 'Sejong',
  경기도: 'Gyeonggi-do',
  경기: 'Gyeonggi-do',
  강원도: 'Gangwon-do',
  강원특별자치도: 'Gangwon-do',
  강원: 'Gangwon-do',
  충청북도: 'Chungcheongbuk-do',
  충북: 'Chungcheongbuk-do',
  충청남도: 'Chungcheongnam-do',
  충남: 'Chungcheongnam-do',
  전라북도: 'Jeollabuk-do',
  전북특별자치도: 'Jeollabuk-do',
  전북: 'Jeollabuk-do',
  전라남도: 'Jeollanam-do',
  전남광주통합특별시: 'Jeollanam-do',
  전남: 'Jeollanam-do',
  경상북도: 'Gyeongsangbuk-do',
  경북: 'Gyeongsangbuk-do',
  경상남도: 'Gyeongsangnam-do',
  경남: 'Gyeongsangnam-do',
  제주특별자치도: 'Jeju-do',
  제주도: 'Jeju-do',
  제주: 'Jeju-do',
};

const ADDRESS_SUFFIXES: ReadonlyArray<readonly [string, string]> = [
  ['번길', 'beon-gil'],
  ['시', '-si'],
  ['군', '-gun'],
  ['구', '-gu'],
  ['읍', '-eup'],
  ['면', '-myeon'],
  ['동', '-dong'],
  ['리', '-ri'],
  ['길', '-gil'],
  ['로', '-ro'],
];

export function normalizePlaceLocale(locale?: string): SupportedPlaceLocale {
  if (locale === 'en' || locale === 'ja' || locale === 'zh') return locale;
  return 'ko';
}

export function containsHangul(text: string): boolean {
  return HANGUL_REGEX.test(text);
}

function capitalize(word: string): string {
  return word ? word[0].toUpperCase() + word.slice(1) : word;
}

function romanizeHangulRun(run: string): string {
  let out = '';
  for (let i = 0; i < run.length; i += 1) {
    const code = run.charCodeAt(i);
    if (code < HANGUL_SYLLABLE_START || code > HANGUL_SYLLABLE_END) {
      out += run[i];
      continue;
    }
    const index = code - HANGUL_SYLLABLE_START;
    const initial = Math.floor(index / 588);
    const medial = Math.floor((index % 588) / 28);
    const final = index % 28;

    let initialRoman: string = INITIALS[initial];
    if (i > 0 && initial === 5) {
      const prevCode = run.charCodeAt(i - 1);
      if (prevCode >= HANGUL_SYLLABLE_START && prevCode <= HANGUL_SYLLABLE_END) {
        const prevFinal = (prevCode - HANGUL_SYLLABLE_START) % 28;
        if (prevFinal === 8) initialRoman = 'l';
      }
    }

    out += initialRoman + MEDIALS[medial] + FINALS[final];
  }
  return capitalize(out);
}

export function romanizeKorean(text: string): string {
  if (!containsHangul(text)) return text;
  return text.replace(/[\uAC00-\uD7A3]+/g, (run) => romanizeHangulRun(run));
}

export function localizeRegionLabel(region: string, locale?: string): string {
  const normalizedLocale = normalizePlaceLocale(locale);
  const trimmed = region.trim();
  if (!trimmed) return trimmed;
  if (normalizedLocale === 'ko') return PROVINCE_KEY_MAP[trimmed] ?? trimmed;
  const key = PROVINCE_KEY_MAP[trimmed] ?? trimmed;
  const mapped = REGION_LABELS[key]?.[normalizedLocale];
  if (mapped) return mapped;
  return containsHangul(trimmed) ? romanizeKorean(trimmed) : trimmed;
}

export function localizeKoreanPlaceName(name: string, locale?: string): string {
  const normalizedLocale = normalizePlaceLocale(locale);
  if (normalizedLocale === 'ko' || !containsHangul(name)) return name;
  return romanizeKorean(name);
}

function romanizeAddressToken(token: string): string {
  if (!containsHangul(token)) return token;
  const province = ADDRESS_PROVINCE_ROMANIZED[token];
  if (province) return province;

  for (const [suffix, romanSuffix] of ADDRESS_SUFFIXES) {
    if (token.length > suffix.length && token.endsWith(suffix)) {
      const stem = token.slice(0, -suffix.length);
      return `${romanizeKorean(stem)}${romanSuffix}`;
    }
  }
  return romanizeKorean(token);
}

export function localizeKoreanAddress(address: string, locale?: string): string {
  const normalizedLocale = normalizePlaceLocale(locale);
  if (normalizedLocale === 'ko' || !containsHangul(address)) return address;
  return address
    .trim()
    .split(/\s+/)
    .map(romanizeAddressToken)
    .join(' ');
}
