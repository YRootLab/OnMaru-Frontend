import {
  Award01Icon, BookOpen01Icon, Film01Icon, HeadphonesIcon,
  Home01Icon, MapIcon, Route01Icon, UserIcon,
} from '@hugeicons/core-free-icons';
import { prepareMap } from '../prepareMap';

const audio = { href: '/sorimaru', label: '소리마루', labelKey: 'sorimaru' as const, icon: HeadphonesIcon };
const hanok = { href: '/hanok', label: '한옥마루', labelKey: 'hanok' as const, icon: BookOpen01Icon };
const home = { href: '/', label: 'AI홈마루', labelKey: 'home' as const, icon: Home01Icon };
const map = { href: '/map', label: '지도마루', labelKey: 'map' as const, icon: MapIcon };
const planner = { href: '/planner', label: '여행 플래너', labelKey: 'plannerFull' as const, icon: Route01Icon };
const discover = { href: '/discover', label: 'K-마루', labelKey: 'discover' as const, icon: Film01Icon };
const stamps = { href: '/stamps', label: '수결첩', labelKey: 'stamps' as const, icon: Award01Icon };

export const desktopLinks = [audio, hanok, home, map, planner, discover, stamps];
export const menuLinks = [audio, hanok, home, map, { ...planner, icon: MapIcon }, discover, stamps];

export const mobilePrimaryTabs = [
  home,
  map,
  hanok,
  { ...planner, label: '플래너', labelKey: 'planner' as const },
];

export function mobileMoreTabs(loggedIn: boolean) {
  return [
    audio,
    discover,
    stamps,
    {
      href: loggedIn ? '/mypage' : '/auth/login',
      label: loggedIn ? '나의 마루' : '로그인',
      labelKey: (loggedIn ? 'myPage' : 'login') as 'myPage' | 'login',
      icon: UserIcon,
    },
  ];
}

export function mobileTabs(loggedIn: boolean) {
  return [...mobilePrimaryTabs, ...mobileMoreTabs(loggedIn)];
}

/** These pages replace the desktop header with the left navigation rail. */
export function usesNavRail(pathname: string) {
  return pathname.startsWith('/map') || pathname === '/planner';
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
