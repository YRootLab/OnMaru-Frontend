import type { JournalSocialLetter } from '../domain/journal';

// Links to official channels or a dated official archive, never copied social media imagery.
export const socialLetters: JournalSocialLetter[] = [
  {
    id: 'visit-seoul-instagram', platform: 'Instagram',
    title: '서울의 오늘을 사진으로',
    description: '서울관광재단의 공식 여행 채널. 북촌과 서울의 장소를 새로운 시선으로 살펴보세요.',
    source: 'Visit Seoul · @visitseoul_official', href: 'https://www.instagram.com/visitseoul_official/',
    note: '공식 채널 · 게시물은 수시로 바뀝니다',
    previewImage: '/images/hanok/hanok-exterior.png',
  },
  {
    id: 'visit-korea-x', platform: 'X',
    title: '한국 여행의 다음 장면',
    description: '한국관광공사의 공식 영문 채널. 해외 방문자에게 전하는 한국의 여행 이야기를 따라갑니다.',
    source: 'VisitKorea · @KoreanTravel', href: 'https://x.com/KoreanTravel',
    note: '공식 채널 · 영문 소식',
    previewImage: '/images/hanok/hanok-porch.png',
  },
  {
    id: 'heritage-blog', platform: 'Naver Blog',
    title: '고택과 종갓집에서 보내온 편지',
    description: '국가유산청의 2025 국가유산주간 기록에서 고택·종갓집 활용 프로그램의 맥락을 읽습니다.',
    source: '국가유산청 공식 블로그', href: 'https://blog.naver.com/PostView.naver?blogId=chagov&logNo=223895969414',
    note: '2025년 6월 기록 · 현재 행사 일정 아님',
    previewImage: '/images/hanok/hanok-interior.png',
  },
];
