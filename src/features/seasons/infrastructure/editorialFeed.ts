import type { JournalItem } from '../domain/journal';

// Human-curated snapshot. Publication and verification dates are deliberately distinct.
// Do not present this fixture as a live feed or imply that scheduled events are unchanged.
export const editorialFeed: JournalItem[] = [
  {
    id: 'traditional-market-chuseok-2026', category: 'region', locality: '서울',
    title: '추석 장보기, 시장에서 이어진 동네의 명절',
    summary: '서울시는 2026년 추석을 앞두고 61개 전통시장·상점가의 할인과 체험 행사를 안내했습니다. 행사는 종료된 과거 기록이며, 현재 이용 혜택이 아닙니다.',
    source: '서울특별시 · 전통시장 행사안내', sourceUrl: 'https://news.seoul.go.kr/economy/archives/574596',
    publishedAt: '2026-09-08', verifiedAt: '2026-10-06', relatedHref: '/journal/retrospective/2025-10_2026-09',
  },
  {
    id: 'seoul-hanok-week-2026', category: 'culture', locality: '서울',
    title: '도시 전체가 한옥의 무대가 되는 열흘',
    summary: '서울한옥위크 2026은 한옥을 전시물이 아닌 오늘의 생활 공간으로 만나는 프로그램을 소개합니다. 방문 전 공식 일정과 예약 여부를 확인해 주세요.',
    source: '서울한옥포털 · 서울한옥위크', sourceUrl: 'https://hanok.seoul.go.kr/front/hanokWeek.do',
    publishedAt: '2026-09-18', verifiedAt: '2026-10-05', relatedHref: '/hanok/year',
  },
  {
    id: 'jeonju-parade-2026', category: 'region', locality: '전주',
    title: '한옥마을 골목에 다시 울리는 행렬',
    summary: '전주시는 한옥마을 전통 공연 퍼레이드를 소개했습니다. 골목을 걷는 여행과 지역의 공연 문화를 함께 읽어보세요. 현장 일정은 원문에서 재확인하세요.',
    source: '전주시 문화관광', sourceUrl: 'https://tour.jeonju.go.kr/board/view.jeonju?boardId=BBS_0000023&contentsSid=1&dataSid=17606&menuCd=DOM_000000112001000000&paging=ok&startPage=1',
    publishedAt: '2026-09-02', verifiedAt: '2026-10-05', relatedHref: '/hanok/year',
  },
  {
    id: 'seoul-hanok-academy-2026', category: 'people', locality: '서울',
    title: '집을 지키는 사람의 기술을 배우다',
    summary: '서울한옥포털의 한옥관리 아카데미 모집 공고에서 보존과 관리가 일상의 기술임을 엿봅니다. 지난 모집 공고이므로 현재 신청 가능 여부는 별도로 확인해야 합니다.',
    source: '서울한옥포털 · 한옥관리 아카데미', sourceUrl: 'https://hanok.seoul.go.kr/m/kor/bbs/selectBoardArticle.do?bbsId=BBSMSTR_000000000031&nttId=2844',
    publishedAt: '2026-08-25', verifiedAt: '2026-10-05', relatedHref: '/hanok/year#next-step',
  },
  {
    id: 'public-hanok-2025-visits', category: 'report', locality: '서울',
    title: '54만 번의 발걸음, 2025년 서울 공공한옥',
    summary: '서울시는 2025년 북촌·서촌 공공한옥 방문객이 약 54만 명이었다고 2026년 3월 발표했습니다. 전국 한옥 관광객 수가 아닌 서울 공공한옥의 집계입니다.',
    source: '서울한옥포털 · 서울시 보도자료', sourceUrl: 'https://hanok.seoul.go.kr/m/kor/bbs/selectBoardArticle.do?bbsId=BBSMSTR_000000000056&nttId=2730',
    publishedAt: '2026-03-04', verifiedAt: '2026-10-05', relatedHref: '/hanok/year#next-step',
  },
];
