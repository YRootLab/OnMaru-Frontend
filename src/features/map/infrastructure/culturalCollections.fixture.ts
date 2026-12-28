import {
  validateCulturalCollections,
  type CulturalCollection,
} from '@/features/map/domain/culturalCollection';

export const CULTURAL_COLLECTIONS: readonly CulturalCollection[] = [
  {
    id: 'hanok-neighborhoods',
    scope: 'hanok-home',
    title: { ko: '어디부터 걸어볼까요?', en: 'A day in Korea, beginning with Hanok' },
    subtitle: {
      ko: '관심 있는 장소를 골라 지도에서 찾아보세요.',
      en: 'Start in a Hanok courtyard, then continue into local food and hands-on traditions.',
    },
    provenance: 'OnMaru editorial collection',
    placeRefs: [],
    paths: [
      { id: 'stay', label: '한옥스테이', category: 'stay', searchQuery: '한옥스테이' },
      { id: 'food', label: '향토음식', category: 'food', searchQuery: '향토음식' },
      { id: 'experience', label: '전통 체험', category: 'experience', searchQuery: '체험' },
      { id: 'market', label: '전통시장', category: 'market', searchQuery: '전통시장' },
    ],
  },
];

validateCulturalCollections(CULTURAL_COLLECTIONS);
