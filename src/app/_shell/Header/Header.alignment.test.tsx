// @vitest-environment jsdom

import React from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Header from "./index";

const resetJourney = vi.hoisted(() => vi.fn());

const navMessages: Record<string, string> = {
  home: "AI홈마루",
  map: "지도마루",
  hanok: "한옥마루",
  discover: "K-마루",
  sorimaru: "소리마루",
  planner: "플래너",
  plannerFull: "여행 플래너",
  stamps: "수결첩",
  activity: "여행과 활동",
  more: "더보기",
  myPage: "나의 마루",
  login: "로그인",
  menu: "메뉴",
  mainNav: "주요 탐색",
  goHome: "온마루 홈으로 이동",
};

vi.mock("next-intl", () => ({
  useLocale: () => 'ko',
  useTranslations: () => (key: string) => navMessages[key] ?? key,
}));

vi.mock("@/i18n/navigation", () => ({
  useRouter: () => ({replace:vi.fn()}),
  Link: ({
    children,
    href,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
  usePathname: () => "/",
}));
vi.mock("@/design-system/ThemeProvider", () => ({
  useOnmaruTheme: () => ({ theme: "light" }),
}));
vi.mock("@/features/auth", () => ({
  useAuth: () => ({
    user: {
      displayName: "잔잔한 찻잔 8728",
      characterId: "CHARACTER_01",
      backgroundId: "BACKGROUND_01",
    },
    isLoggedIn: true,
    isLoading: false,
  }),
}));
vi.mock("@/features/profile/OniAvatar", () => ({
  OniAvatar: () => <span data-testid="profile-avatar" />,
}));
vi.mock("@/shared/navigation/mapEntranceState", () => ({
  useMapEntranceStore: () => vi.fn(),
}));
vi.mock("@/features/journey-curator/store/useJourneyStore", () => ({
  useJourneyStore: () => resetJourney,
}));
vi.mock("../prepareMap", () => ({ prepareMap: vi.fn() }));
vi.mock("./GlobalMobileTabs", () => ({
  default: () => null,
  HeadphonesFilledEars: () => <span />,
}));
vi.mock("@/features/map/components/HanokIcon", () => ({
  HanokIcon: () => <span />,
}));

describe("Header desktop vertical alignment", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("closes the menu on outside press and resets the journey only on home navigation", () => {
    const { container } = render(<Header />);
    const toggle = screen.getByLabelText('메뉴');
    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    const panel = container.querySelector<HTMLElement>('#mobile-navigation')!;
    const links = Array.from(panel.querySelectorAll('a'));
    expect(links.map(link => link.getAttribute('href'))).toEqual([
      '/sorimaru', '/hanok', '/', '/map', '/planner', '/discover', '/stamps', '/mypage',
    ]);
    fireEvent.mouseDown(panel);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    fireEvent.mouseDown(document.body);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(resetJourney).not.toHaveBeenCalled();
    fireEvent.click(toggle);
    const home = within(panel).getByText('AI홈마루');
    home.addEventListener('click', event => event.preventDefault(), { once: true });
    fireEvent.click(home);
    expect(resetJourney).toHaveBeenCalledOnce();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });

  it("centers every navigation icon and label without manual translation", () => {
    render(<Header />);

    const items = screen.getAllByTestId(/^desktop-nav-.*-content$/);
    expect(items).toHaveLength(7);
    expect(screen.getByTestId("desktop-nav-stamps-content").textContent).toContain("수결첩");
    expect(screen.getByTestId("desktop-nav-planner-content").textContent).toContain("여행 플래너");
    items.forEach((item) => {
      expect(getComputedStyle(item).alignItems).toBe("center");
      expect(getComputedStyle(item).transform).toBe("none");
    });

    // 로그인 상태에서는 닉네임·chevron 없이 프로필 사진만 노출한다.
    expect(screen.getAllByTestId("profile-avatar").length).toBeGreaterThan(0);
    expect(screen.queryByTestId("desktop-profile-label")).toBeNull();
    expect(screen.queryByTestId("desktop-profile-chevron")).toBeNull();
  });
});
