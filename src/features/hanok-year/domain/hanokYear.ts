export interface MonthStory {
  month: number;
  season: 'winter' | 'spring' | 'summer' | 'autumn';
  placeId: string;
  title: string;
  english: string;
  essay: string;
  essayEnglish: string;
  detail: string;
  imagePosition?: string;
}

export interface HanokDispatch {
  eyebrow: string;
  title: string;
  summary: string;
  source: string;
  href: string;
  action: string;
  featured?: boolean;
}

export const HANOK_DISPATCHES: readonly HanokDispatch[] = [
  {
    eyebrow: 'ARCHITECTURE / 읽는 법',
    title: '처마 끝의 각도에는 두 계절이 함께 산다',
    summary: '높은 여름 햇빛은 막고 낮은 겨울 햇빛은 들이는 처마. 한옥의 곡선은 장식 이전에 오래 관찰한 기후의 답입니다.',
    source: 'Korea.net · National Hanok Center',
    href: 'https://www.korea.net/NewsFocus/Culture/view?articleId=183347',
    action: '공식 해설 읽기',
    featured: true,
  },
  {
    eyebrow: 'CRAFT / 만드는 사람',
    title: '집이 숨 쉬는 소리를 듣는 대목장',
    summary: '나무를 고르는 일부터 구조를 세우는 일까지. 달빛 아래서 처마와 기둥을 그리며 익힌 장인의 시선을 따라갑니다.',
    source: 'Monthly KOREA',
    href: 'https://www.korea.net/NewsFocus/People/view?articleId=183349&lang=en',
    action: '장인의 이야기',
  },
  {
    eyebrow: 'WORLD HERITAGE / 마을',
    title: '왜 하회와 양동은 집 한 채로 설명할 수 없을까',
    summary: '산, 강, 들판과 씨족마을의 배치가 하나의 유산을 이룹니다. 가까이 본 뒤 반드시 멀리서 다시 봐야 하는 이유입니다.',
    source: 'UNESCO World Heritage Centre',
    href: 'https://whc.unesco.org/en/list/1324',
    action: '세계유산 원문',
  },
  {
    eyebrow: 'LIVING HANOK / 오늘의 집',
    title: '전통은 박물관 밖에서 어떻게 계속될까',
    summary: '현대의 생활과 편의를 품은 서울의 한옥들. 보존과 변화가 같은 마당에서 만나는 장면을 기록했습니다.',
    source: 'Korea.net',
    href: 'https://www.korea.net/NewsFocus/Culture/view?articleId=239347',
    action: '현대 한옥 읽기',
  },
  {
    eyebrow: 'K-CULTURE ROUTE / 여행',
    title: 'BTS의 장면에서 시작하는 서울 한옥 산책',
    summary: '익선동과 한국가구박물관을 잇는 공식 테마 코스. 익숙한 K-콘텐츠의 장면을 실제 공간으로 연결합니다.',
    source: 'VISITKOREA',
    href: 'https://english.visitkorea.or.kr/svc/whereToGo/hdrdslt/hdrdsltView.do?crsSn=391454&menuSn=217',
    action: '여행 코스 열기',
  },
  {
    eyebrow: 'ETIQUETTE / 함께 사는 동네',
    title: '북촌은 배경이 아니라 누군가의 생활입니다',
    summary: '사진 한 장보다 먼저 알아야 할 방문 예절. 조용히 걷고, 사적인 문을 존중하는 것부터 여행이 시작됩니다.',
    source: 'VISITKOREA',
    href: 'https://english.visitkorea.or.kr/svc/contents/contentsView.do?menuSn=351&vcontsId=97932',
    action: '방문 예절 확인',
  },
];

// The months are an editorial route through places, not a claim that a place is
// open, most popular, or especially beautiful in that particular month.
export const MONTH_STORIES: readonly MonthStory[] = [
  {
    month: 1, season: 'winter', placeId: '126537', title: '도시의 아침은 낮은 지붕에서 시작된다',
    english: 'A quieter skyline, in the middle of Seoul.',
    essay: '서울의 높은 건물 사이, 북촌의 지붕선은 사람의 눈높이 가까이 머뭅니다. 골목을 천천히 걸으면 한 채가 아니라 지금도 이어지는 동네가 보입니다.',
    essayEnglish: 'In the heart of Seoul, Bukchon is still a neighborhood where people live. Walk gently among its low rooftops.',
    detail: '북촌은 누군가의 집이 있는 생활 공간입니다. 방문할 때는 주민의 일상과 사생활을 먼저 생각해 주세요.',
  },
  {
    month: 2, season: 'winter', placeId: '231931', title: '문을 열면 마당이 먼저 말을 건넨다',
    english: 'The courtyard is the first room.',
    essay: '논산 명재고택에서는 방보다 마당이 먼저 마음에 들어옵니다. 집과 바깥 풍경 사이에 남겨둔 빈자리가, 이 건축의 넉넉함을 드러냅니다.',
    essayEnglish: 'At Myeongjae House, the open courtyard is as memorable as the rooms around it.',
    detail: '한옥의 아름다움은 건물의 외형만큼 그 사이에 남겨둔 공간에도 있습니다.',
  },
  {
    month: 3, season: 'spring', placeId: '2724392', title: '오래된 형식은 지금도 자란다',
    english: 'Tradition is still being built.',
    essay: '북한산 아래 은평한옥마을은 새로운 한옥이 모여 있는 곳입니다. 전통을 보존하는 일과 오늘의 삶에 맞춰 짓는 일이 같은 풍경 안에서 만납니다.',
    essayEnglish: 'At the foot of Bukhansan, new hanok show how a traditional form can make room for life today.',
    detail: '은평한옥마을은 현대식 한옥마을로 소개됩니다. 오래된 집만이 한옥의 전부는 아닙니다.',
  },
  {
    month: 4, season: 'spring', placeId: '129518', title: '마을 전체가 한 장의 설계도',
    english: 'A village shaped by its landscape.',
    essay: '경주 양동마을의 집들은 산과 들의 높낮이에 따라 자리를 잡았습니다. 송첨종택에서 시작해 마을의 길을 따라가면, 집을 읽는 시선이 풍경으로 넓어집니다.',
    essayEnglish: 'In Yangdong, houses follow the land. The village and its surrounding landscape belong to the same story.',
    detail: '양동마을은 안동 하회마을과 함께 2010년 유네스코 세계유산에 등재됐습니다.',
  },
  {
    month: 5, season: 'spring', placeId: '128953', title: '돌담이 걸음의 속도를 바꾼다',
    english: 'Follow the wall. Slow down.',
    essay: '담양 창평 삼지내마을에는 고택과 옛 돌담길이 이어집니다. 목적지 하나를 찍는 여행보다 길의 굽이를 따라 걷는 여행이 잘 어울립니다.',
    essayEnglish: 'Old houses and stone walls make this a place to wander without hurrying toward a single destination.',
    detail: '이 달의 제안은 ‘도착’보다 ‘산책’입니다.',
  },
  {
    month: 6, season: 'summer', placeId: '125925', title: '여름을 위한 자리, 마루',
    english: 'An architecture that lets air move.',
    essay: '한옥의 마루는 바닥 아래로 바람이 지나갈 수 있도록 땅에서 띄워집니다. 아산 맹씨 행단에서 집을 바라보며, 계절에 맞춰 살아온 지혜를 떠올려 봅니다.',
    essayEnglish: 'A raised wooden maru lets air pass beneath it. It is one answer to a Korean summer.',
    detail: '겨울의 온돌과 여름의 마루는 한 집 안에 공존하는 두 가지 생활 방식입니다.',
  },
  {
    month: 7, season: 'summer', placeId: '2000648', title: '강이 감싸고, 집이 머무는 곳',
    english: 'Where a river holds a village.',
    essay: '안동 하회마을은 낙동강과 산세를 품은 역사 마을입니다. 북촌댁 한 채를 가까이 보고, 다시 멀어져 마을과 자연이 맺은 관계를 함께 바라봅니다.',
    essayEnglish: 'Hahoe makes the most sense when you see both a house up close and the river and hills around the village.',
    detail: '하회마을은 양동마을과 함께 유네스코 세계유산을 이룹니다.',
  },
  {
    month: 8, season: 'summer', placeId: '2481866', title: '한 도시의 시간이 집에 쌓인다',
    english: 'A house remembers its city.',
    essay: '서울 북촌의 백인제가옥은 한옥이 한 시절의 박제만은 아니라는 이야기를 건넵니다. 골목과 집, 그 안팎의 시간을 천천히 넘겨보세요.',
    essayEnglish: 'Baek In-je House invites you to read a city through a home, a garden and the streets beyond its gate.',
    detail: '방문 전 운영 정보와 관람 가능 구역을 공식 안내에서 확인해 주세요.',
  },
  {
    month: 9, season: 'autumn', placeId: '126471', title: '제주의 집은 바람을 다르게 맞는다',
    english: 'One country, many ways to make a home.',
    essay: '제주 성읍민속마을의 집과 길은 내륙의 기와집과 다른 표정을 지닙니다. 한옥을 하나의 이미지로 떠올렸다면, 이곳에서 그 생각을 조금 넓혀봅니다.',
    essayEnglish: 'Jeju’s traditional homes tell a different story from the tiled roofs of the mainland.',
    detail: '이 페이지는 전통 주거의 지역적 다양성도 함께 소개합니다.',
  },
  {
    month: 10, season: 'autumn', placeId: '126417', title: '녹우당에는 오래된 문장이 남아 있다',
    english: 'A place where stories have a home.',
    essay: '해남의 녹우당은 고산 윤선도의 삶과 연결되는 집입니다. 건축을 보는 일은 어느새 그곳에 살았던 사람과 그의 시대를 읽는 일이 됩니다.',
    essayEnglish: 'At Nokudang, a house becomes a way to encounter the life and time of the poet Yun Seon-do.',
    detail: '녹우당은 해남 윤씨 고택 일원으로 관광공사 자료에 수록돼 있습니다.',
  },
  {
    month: 11, season: 'autumn', placeId: '1877312', title: '한 채 안에 여러 세대가 산다',
    english: 'A home carried across generations.',
    essay: '안동 소산마을의 양소당은 한 가문의 종택입니다. 오래된 나무와 지붕을 보는 동시에, 집을 이어온 사람들의 시간도 생각하게 됩니다.',
    essayEnglish: 'Yangso-dang has been a family home across generations. Its story lives beyond its timbers and roof.',
    detail: '양소당은 안동 김씨 가문의 대종택으로 소개됩니다.',
  },
  {
    month: 12, season: 'winter', placeId: '128644', title: '한 해의 끝, 다시 집으로',
    english: 'Come home to the year you travelled.',
    essay: '춘천 김정은가옥 앞에서 열두 달의 여정을 마칩니다. 이름과 모양이 모두 달랐지만, 한옥은 언제나 그곳의 기후와 사람, 풍경을 함께 담고 있었습니다.',
    essayEnglish: 'Our year ends in Chuncheon. Every home we met held its own climate, landscape and human story.',
    detail: '다음 해에는 어떤 마당 앞에 서게 될까요?',
  },
];
