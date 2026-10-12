export const HERO_PHOTO = {
  src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/Bukchon-ro_11-gil_street_with_hanok_houses_at_blue_hour_in_Bukchon_Hanok_Village_Seoul.jpg/1920px-Bukchon-ro_11-gil_street_with_hanok_houses_at_blue_hour_in_Bukchon_Hanok_Village_Seoul.jpg',
  source: 'https://commons.wikimedia.org/wiki/File:Bukchon-ro_11-gil_street_with_hanok_houses_at_blue_hour_in_Bukchon_Hanok_Village_Seoul.jpg',
  credit: 'Basile Morin · CC BY-SA 4.0',
} as const;

// These three photographs show actual snowfall. They illustrate a winter mood,
// not the exact TourAPI place selected for the corresponding month.
export const WINTER_PHOTOS: Record<number, { src: string; source: string; credit: string; alt: string }> = {
  2: {
    src: 'https://upload.wikimedia.org/wikipedia/commons/f/f8/KoreanFolkVillage_InWinter1.JPG',
    source: 'https://commons.wikimedia.org/wiki/File:KoreanFolkVillage_InWinter1.JPG',
    credit: 'DolphinL · CC BY-SA 3.0',
    alt: '눈이 내리는 한국민속촌의 초가와 돌담',
  },
  12: {
    src: 'https://upload.wikimedia.org/wikipedia/commons/a/ad/KoreanFolkVillage_InWinter2.JPG',
    source: 'https://commons.wikimedia.org/wiki/File:KoreanFolkVillage_InWinter2.JPG',
    credit: 'DolphinL · CC BY-SA 3.0',
    alt: '하얀 눈을 맞는 한국민속촌 한옥의 마루와 처마',
  },
  1: {
    src: 'https://upload.wikimedia.org/wikipedia/commons/c/c9/KoreanFolkVillage_InWinter3.JPG',
    source: 'https://commons.wikimedia.org/wiki/File:KoreanFolkVillage_InWinter3.JPG',
    credit: 'DolphinL · CC BY-SA 3.0',
    alt: '눈 덮인 지붕이 이어지는 한국민속촌의 겨울 풍경',
  },
};

export const HISTORY = [
  {
    era: '오랜 시작', title: '땅과 기후에서 배운 집',
    text: '한옥은 어느 날 완성된 단일 양식이 아닙니다. 한반도의 오래된 주거 기술이 지역의 기후와 생활에 맞춰 변화하며 지금의 여러 형태로 이어졌습니다.',
    source: '국립한옥센터 · Korea.net', href: 'https://www.korea.net/NewsFocus/Culture/view?articleId=183347',
  },
  {
    era: '14–19세기', title: '집이 모여 마을의 질서가 되다',
    text: '하회와 양동의 집들은 산과 강, 들판 사이에 놓였습니다. 기와집과 초가집, 서원과 정자가 함께 남아 조선 시대 마을의 사회와 풍경을 말해줍니다.',
    source: 'UNESCO 세계유산', href: 'https://whc.unesco.org/en/list/1324',
  },
  {
    era: '1930년대', title: '도시가 커지자 한옥도 바뀌었다',
    text: '북촌에는 좁은 도시 필지에 맞춘 도시한옥이 들어섰습니다. 유리문과 새로운 재료를 받아들이며 전통 형식은 근대의 생활 속에서 다시 쓰였습니다.',
    source: '서울한옥포털 · 북촌', href: 'https://hanok.seoul.go.kr/front/kor/town/town01.do',
  },
  {
    era: '오늘', title: '살아 있는 집으로 남다',
    text: '오래된 고택을 보존하고 새 한옥을 짓는 움직임이 함께 이어집니다. 한옥은 과거의 장면인 동시에 오늘 누군가가 살아가는 공간입니다.',
    source: 'Korea.net · 현대 한옥', href: 'https://www.korea.net/NewsFocus/Culture/view?articleId=239347',
  },
] as const;

export const SOCIAL_LETTERS = [
  {
    platform: 'X', type: 'PHOTO LETTER', title: '눈 내린 북촌, 짧은 겨울의 기록',
    description: '한국관광공사 VisitKorea가 소개한 눈 덮인 북촌 사진을 원문에서 만납니다.',
    source: 'VisitKorea @KoreanTravel', href: 'https://x.com/KoreanTravel/status/1490173404057673730',
    note: '공식 게시물 · 사진의 계절 확인',
  },
  {
    platform: 'Instagram', type: 'VISUAL LETTER', title: '서울의 한옥을 사진으로 따라가기',
    description: '서울관광재단의 공식 사진 채널에서 북촌과 서울 한옥의 새로운 장면을 살펴봅니다.',
    source: 'Visit Seoul @visitseoul_official', href: 'https://www.instagram.com/visitseoul_official/',
    note: '공식 채널 · 게시물은 수시로 바뀜',
  },
  {
    platform: 'Naver Blog', type: 'FIELD LETTER', title: '고택과 종갓집, 현장에서 읽기',
    description: '국가유산청 공식 블로그의 국가유산주간 안내에는 고택·종갓집 활용 프로그램이 소개됩니다.',
    source: '국가유산청 공식 블로그', href: 'https://blog.naver.com/PostView.naver?blogId=chagov&logNo=223895969414',
    note: '2025년 행사 기록 · 현재 일정 아님',
  },
  {
    platform: 'Article', type: 'HISTORY LETTER', title: '북촌 골목에서 도시한옥의 시간을 읽다',
    description: '조선 시대 주거지였던 북촌이 근대 도시한옥의 동네로 바뀐 과정을 서울시 자료로 확인합니다.',
    source: '서울한옥포털', href: 'https://hanok.seoul.go.kr/front/kor/town/town01.do',
    note: '역사 해설 · 공식 자료',
  },
] as const;
