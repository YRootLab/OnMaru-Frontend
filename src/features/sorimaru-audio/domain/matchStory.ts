import type { SorimaruStorySummary } from './sorimaruStory';

type Place = { name?: string; lat?: number; lng?: number };

/** 궁궐처럼 넓은 곳은 해설 좌표가 입구에서 수백 미터 떨어져 있다. */
const MAX_METERS = 1000;
/** 묶음 해설은 좌표를 함께 써서 몇 km씩 어긋난다. 이름이 완전히 같으면 같은 동네까지 본다. */
const MAX_METERS_SAME_NAME = 5000;
/** '갑사'처럼 두 글자 이름은 우연히 겹치기 쉬워 더 가까워야 한다. */
const MAX_METERS_SHORT_NAME = 300;

const words = (value: string) =>
  value.replace(/\(.*?\)|\[.*?\]/g, ' ').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);

function meters(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const rad = Math.PI / 180;
  const x = (b.lng - a.lng) * rad * Math.cos(((a.lat + b.lat) / 2) * rad);
  return Math.hypot(x, (b.lat - a.lat) * rad) * 6_371_000;
}

/** 0: 이름이 같음, 1: 해설 제목이 장소 이름으로 시작하는 낱말을 포함, 2: '구례 운조루'와 '운조루', null: 다른 곳 */
function nameRank(place: string[], title: string[]): 0 | 1 | 2 | null {
  const name = place.join('');
  const whole = title.join('');
  if (!whole) return null;
  if (name === whole) return 0;
  // 낱말 중간에서 겹치는 것('이숲'과 '호랑이숲')은 다른 이름이다.
  const found = title.some((word, i) =>
    name.length > 2 ? title.slice(i).join('').startsWith(name) : word === name);
  if (found) return 1;
  // '경기전 연가'처럼 이름만 따온 숙소는 빼고, 지역 이름이 앞에 붙은 경우만 같은 곳으로 본다.
  return whole.length > 2 && place.some((_, i) => i > 0 && place.slice(i).join('') === whole) ? 2 : null;
}

/**
 * 장소에 맞는 해설을 고른다. 서버가 `linkedPlaceId`를 채우기 전까지 쓰는 추정이라,
 * 이름이 맞고 가까이 있을 때만 붙인다. 확신할 수 없으면 해설이 없는 것으로 둔다.
 */
export function matchSorimaruStory(place: Place, stories: SorimaruStorySummary[]): SorimaruStorySummary | null {
  const name = words(place.name ?? '');
  const length = name.join('').length;
  if (length < 2 || !stories?.length || !Number.isFinite(place.lat) || !Number.isFinite(place.lng)) return null;
  const at = { lat: place.lat!, lng: place.lng! };

  let best: { story: SorimaruStorySummary; rank: number; distance: number } | null = null;
  for (const story of stories) {
    if (!story.coordinates) continue;
    const distance = meters(at, story.coordinates);
    // 실제로 재생되는 것은 audioTitle이고, title은 여러 해설을 묶은 이름일 때가 많다.
    const audio = nameRank(name, words(story.audioTitle));
    const group = nameRank(name, words(story.title));
    if (audio === null && group === null) continue;
    const limit = length <= 2 ? MAX_METERS_SHORT_NAME : audio === 0 ? MAX_METERS_SAME_NAME : MAX_METERS;
    if (distance > limit) continue;
    const rank = Math.min(audio ?? Infinity, (group ?? Infinity) + 3);
    if (!best || rank < best.rank || (rank === best.rank && distance < best.distance)) best = { story, rank, distance };
  }
  return best?.story ?? null;
}
