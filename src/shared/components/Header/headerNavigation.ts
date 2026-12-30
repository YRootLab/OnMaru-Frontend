import {
  Activity01Icon, Award01Icon, BookOpen01Icon, Film01Icon, HeadphonesIcon,
  Home01Icon, MapIcon, Route01Icon, UserIcon,
} from '@hugeicons/core-free-icons';
import { prepareMap } from '@/shared/navigation/prepareMap';

const audio = { href: '/sorimaru', label: '소리마루', icon: HeadphonesIcon };
const hanok = { href: '/hanok', label: '한옥마루', icon: BookOpen01Icon };
const home = { href: '/', label: 'AI홈마루', icon: Home01Icon };
const map = { href: '/map', label: '지도마루', icon: MapIcon };
const planner = { href: '/planner', label: '여행 플래너', icon: Route01Icon };
const discover = { href: '/discover', label: 'K-마루', icon: Film01Icon };
const stamps = { href: '/stamps', label: '수결첩', icon: Award01Icon };
const activity = { href: '/mypage', label: '여행과 활동', icon: Activity01Icon };

export const desktopLinks = [audio, hanok, home, map, planner, discover, stamps, activity];
export const menuLinks = [audio, hanok, home, map, { ...planner, icon: MapIcon }, discover, stamps];

export function mobileTabs(loggedIn: boolean) {
  return [
    audio, hanok, home, map, discover, stamps,
    { ...planner, label: '플래너' },
    { href: loggedIn ? '/mypage' : '/auth/login', label: loggedIn ? '나의 마루' : '로그인', icon: UserIcon },
  ];
}

export function isHeaderLinkActive(pathname: string, href: string) {
  return href === '/' ? pathname === href : pathname.startsWith(href);
}

export function headerLinkEvents(href: string, resetJourney: () => void) {
  const prepare = href === '/map' ? prepareMap : undefined;
  return {
    onPointerEnter: prepare,
    onFocus: prepare,
    onPointerDown: prepare,
    onClick: href === '/' ? resetJourney : undefined,
  };
}
