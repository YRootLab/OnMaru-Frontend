import type { HanokYearReport } from './buildHanokYear';

export interface HanokEncounter {
  id: 'yangdong' | 'hahoe';
  month: number;
  village: string;
  placeName: string;
  image: string;
  region: string;
  observation: string;
  question: string;
  archiveHref: string;
  storyHref: string;
  heritageHref: string;
}

// Editorial examples, not a ranking, booking inventory, or verified partnership.
const ENCOUNTER_NOTES = [
  { id: 'yangdong', month: 4, village: '경주 양동마을', observation: '집 한 채에서 시선을 들어 마을의 지형까지', question: '이 집은 언덕과 길을 어떻게 만날까?' },
  { id: 'hahoe', month: 7, village: '안동 하회마을', observation: '집 가까이에서 시작해 강과 산까지', question: '마을을 둘러싼 풍경은 집의 배치에 무엇을 남겼을까?' },
] as const;

export function buildHanokEncounters(report: HanokYearReport): HanokEncounter[] {
  return ENCOUNTER_NOTES.map((note) => {
    const chapter = report.chapters.find((item) => item.month === note.month);
    if (!chapter?.place.image) throw new Error(`Missing hanok encounter for month ${note.month}`);
    return {
      ...note,
      placeName: chapter.place.name,
      image: chapter.place.image,
      region: chapter.place.region,
      archiveHref: `/hanok?q=${encodeURIComponent(chapter.place.name)}#hanok-grid`,
      storyHref: `#month-${chapter.month}`,
      heritageHref: 'https://whc.unesco.org/en/list/1324',
    };
  });
}
