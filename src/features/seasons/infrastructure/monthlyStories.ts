import type { MonthlyStory } from '../domain/monthlyEdition';

// Each item is an OnMaru-written synopsis of the linked original, not copied article content.
// No source image is reused without separate rights clearance.
export const monthlyStories: MonthlyStory[] = [
  {
    id: 'seoul-autumn-night-market-2026', topic: 'market', locality: '서울 · 12개 자치구',
    title: '밤이 되면, 시장은 또 다른 동네가 된다',
    summary: '서울시가 올가을 23개 전통시장·상점가의 야간 미식·문화 행사를 발표했습니다. 한복 런웨이와 골목의 식탁까지, 시장은 물건을 사는 곳을 넘어 지역 사람을 만나는 장소가 됩니다. 시장별 일정은 원문에서 확인하세요.',
    sourceName: '서울특별시 · 전통시장 행사안내', sourceUrl: 'https://news.seoul.go.kr/economy/archives/574744',
    publishedAt: '2026-10-02', verifiedAt: '2026-10-06', connection: '한옥 골목에서 이어지는 지역의 일상과 상권',
  },
  {
    id: 'seoul-hanok-week-2026', topic: 'hanok', locality: '서울 · 북촌과 서촌',
    title: '대문을 열고, 서울의 한옥으로 들어가다',
    summary: '서울한옥위크는 10월 2일부터 11일까지 북촌·서촌의 집과 사람을 잇습니다. 평소 만나기 어려운 공간을 살펴보는 답사부터 공예·전통차 프로그램까지, 한옥을 지금의 생활 공간으로 소개합니다. 일부 프로그램은 예약이 필요합니다.',
    sourceName: '서울특별시 · 서울한옥위크', sourceUrl: 'https://www.seoul.go.kr/news/news_report.do?bbsNo=158&cntPerPage=10&curPage=1&nttNo=466643',
    publishedAt: '2026-09-17', verifiedAt: '2026-10-06', eventEndAt: '2026-10-11', connection: '한옥에서 공예·차·동네 산책으로 확장되는 현장',
  },
  {
    id: 'bukchon-day-2026', topic: 'craft', locality: '서울 · 북촌',
    title: '북촌의 빈칸을 손으로 채우는 시간',
    summary: '전통문화포털이 서울한옥위크와 북촌의 날 프로그램을 안내했습니다. 한옥을 사진 배경이 아닌 체험과 배움의 장소로 만나는 일정입니다. 사전 예약과 현장 운영 여부는 원문을 확인하세요.',
    sourceName: '전통문화포털 · 북촌의 날', sourceUrl: 'https://www.kculture.or.kr/brd/board/399/L/menu/498?bbIdx=16692&brdType=R',
    publishedAt: '2026-09-18', verifiedAt: '2026-10-06', eventEndAt: '2026-10-11', connection: '한옥 공간 안에서 이어지는 전통문화 체험',
  },
  {
    id: 'gyeonggi-harvest-festivals-2026', topic: 'food', locality: '경기 · 이천과 여주',
    title: '가을의 식탁은 지역에서 시작됩니다',
    summary: '경기도의 2026년 가을축제 지도에는 이천쌀문화축제와 여주오곡나루축제가 담겼습니다. 지역에서 길러지고 만들어진 음식은 여행지의 풍경을 생활의 기억으로 바꿉니다. 세부 일정은 주최 측에서 확인하세요.',
    sourceName: '경기도 · 가을축제 지도', sourceUrl: 'https://www.gg.go.kr/bbs/boardView.do?bIdx=263490602&bsIdx=838&menuId=1534',
    publishedAt: '2026-09-17', verifiedAt: '2026-10-06', connection: '지역의 장소와 사람을 잇는 먹거리 문화',
  },
];
