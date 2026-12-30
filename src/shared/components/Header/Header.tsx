"use client";

import { prepareMap } from '@/shared/navigation/prepareMap';
import React, {
  useState,
  useRef,
  useEffect,
  useSyncExternalStore,
} from "react";
import Image from "next/image";
import { Link, usePathname } from "@/i18n/navigation";
import { motion, AnimatePresence } from "framer-motion";
import styled from "@emotion/styled";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Award01Icon,
  BookOpen01Icon,
  Cancel01Icon,
  ChevronRightIcon,
  Film01Icon,
  HeadphonesIcon,
  Home01Icon,
  MapIcon,
  Menu01Icon,
  Route01Icon,
  Activity01Icon,
} from "@hugeicons/core-free-icons";
import { transientProps } from "@/design-system/styled";
import { meok, ringShadow } from "@/design-system/tokens";
import { useOnmaruTheme } from "@/design-system/ThemeProvider";
import { useAuth } from "@/features/auth";
import { OniAvatar } from "@/features/profile/OniAvatar";
import GlobalMobileTabs, { HeadphonesFilledEars } from "./GlobalMobileTabs";
import { HanokIcon } from "@/features/map/components/HanokIcon";
import {
  HEADER_EXIT_S,
  ENTRANCE_EASE,
} from "@/shared/navigation/mapEntranceTiming";
import { useMapEntranceStore } from "@/shared/navigation/mapEntranceState";
import { shouldUseLandingDarkSurface } from "./headerSurface";
import { useJourneyStore } from "@/features/journey-curator/store/useJourneyStore";

export const HEADER_HEIGHT = 46;
const ONMARU_LOGO_SRC = "/logo.png";

const subscribeToHydration = () => () => undefined;
const getClientHydrationSnapshot = () => true;
const getServerHydrationSnapshot = () => false;

interface LandingProps {
  $isLanding?: boolean;
  $isSoriMaru?: boolean;
  $isSorimaru?: boolean;
  $isActive?: boolean;
  $isScrolled?: boolean;
  $isHidden?: boolean;
  $isMapPage?: boolean;
  $isAuto?: boolean;
  $active?: boolean;
}

const NavigationBackdrop = styled(motion.div, transientProps)<LandingProps>`
  position: fixed;
  inset: 0;
  z-index: 99;
  background: ${({ $isLanding }) => ($isLanding ? "rgba(0, 0, 0, 0.34)" : "rgba(21, 21, 21, 0.22)")};
  backdrop-filter: blur(2px);
  -webkit-backdrop-filter: blur(2px);

  @media (prefers-reduced-motion: reduce) {
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
  }
`;

const HeaderContainer = styled("header", transientProps)<LandingProps>`
  position: fixed;
  top: 14px;
  left: 0;
  right: 0;
  margin: 0 auto;
  width: min(calc(100% - 40px), 1140px);
  height: ${HEADER_HEIGHT}px;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 10px 0 16px;
  border-radius: 9999px;

  transform: translateY(
    ${({ $isHidden, $isMapPage }) => ($isHidden || $isMapPage ? "calc(-100% - 24px)" : "0")}
  );
  pointer-events: ${({ $isHidden, $isMapPage }) => ($isHidden || $isMapPage ? "none" : "auto")};
  transition:
    transform ${HEADER_EXIT_S}s cubic-bezier(${ENTRANCE_EASE.join(", ")}),
    visibility 0s ${({ $isMapPage }) => ($isMapPage ? HEADER_EXIT_S : 0)}s;
  visibility: ${({ $isMapPage }) => ($isMapPage ? "hidden" : "visible")};
  will-change: transform;
  user-select: none;

  @media (max-width: 1024px) {
    width: calc(100% - 28px);
    padding: 0 8px 0 14px;
  }

  @media (max-width: ${({ $isMapPage }) => ($isMapPage ? 1023 : 767)}px) {
    top: auto;
    right: 12px;
    bottom: max(12px, env(safe-area-inset-bottom));
    left: 12px;
    width: auto;
    max-width: none;
    height: 58px;
    padding: 0 8px;
    border-radius: 20px;
    transform: none;
    pointer-events: auto;
    visibility: visible;
    transition: none;
    overflow: hidden;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }

  body[data-sorimaru-player-open="true"] & {
    opacity: 0;
    pointer-events: none;
    visibility: hidden;
  }
`;

const HeaderBackdrop = styled("div", transientProps)<LandingProps>`
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  z-index: 0;

  background: ${({ $isLanding, $isScrolled }) => {
    if ($isLanding) {
      return $isScrolled ? "rgba(21, 21, 21, 0.98)" : "rgba(21, 21, 21, 0.92)";
    }
    return $isScrolled ? "#ffffff" : "rgba(255, 255, 255, 0.96)";
  }};

  border: 1px solid
    ${({ $isLanding, $isScrolled }) => {
      if ($isLanding) {
        return $isScrolled
          ? "rgba(255, 255, 255, 0.18)"
          : "rgba(255, 255, 255, 0.10)";
      }
      return $isScrolled ? "rgba(0, 0, 0, 0.06)" : "rgba(255, 255, 255, 0.35)";
    }};

  box-shadow: ${ringShadow.light.card};

  transition:
    background-color 380ms cubic-bezier(0.16, 1, 0.3, 1),
    border-color 380ms cubic-bezier(0.16, 1, 0.3, 1),
    box-shadow 380ms cubic-bezier(0.16, 1, 0.3, 1);

  [data-theme="dark"] & {
    background: ${({ $isLanding, $isScrolled }) => {
      if ($isLanding) {
        return $isScrolled
          ? "rgba(21, 21, 21, 0.98)"
          : "rgba(21, 21, 21, 0.92)";
      }
      return $isScrolled ? "rgba(32, 32, 32, 0.98)" : "rgba(32, 32, 32, 0.95)";
    }};
    border: 1px solid rgba(255, 255, 255, 0.12);
    box-shadow: ${ringShadow.dark.card};
  }
`;

const LeftSection = styled("div", transientProps)<LandingProps>`
  display: flex;
  align-items: center;
  height: 100%;
  position: relative;
  z-index: 1;

  @media (max-width: ${({ $isMapPage }) => ($isMapPage ? 1023 : 767)}px) {
    display: none;
  }
`;

const LogoLink = styled(Link)`
  display: flex;
  align-items: center;
  gap: 7px;
  height: 100%;
  padding: 4px 6px;
  border-radius: 9999px;
  text-decoration: none;
  transition: opacity 200ms ease;

  &:hover {
    opacity: 0.82;
  }
`;

const CenterNav = styled("nav", transientProps)<LandingProps>`
  display: flex;
  align-items: center;
  gap: 4px;
  height: 100%;
  position: relative;
  z-index: 1;

  @media (max-width: 1024px) {
    gap: 2px;
  }

  @media (max-width: ${({ $isMapPage }) => ($isMapPage ? 1023 : 767)}px) {
    display: none;
  }
`;

const NavLink = styled(Link, transientProps)<LandingProps>`
  position: relative;
  font-family: "Spoqa Han Sans Neo", sans-serif;
  font-size: 0.8125rem;
  font-weight: ${({ $isActive }) => ($isActive ? 700 : 400)};
  line-height: 1;
  color: ${({ $isLanding, $isActive }) => {
    if ($isActive) {
      return $isLanding ? "#ffffff" : meok[900];
    }
    return $isLanding ? "rgba(255, 255, 255, 0.82)" : meok[700];
  }};
  text-decoration: none;
  letter-spacing: -0.02em;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 4px 11px;
  white-space: nowrap;
  border-radius: 8px;
  background-color: ${({ $isActive, $isLanding }) => {
    if (!$isActive) return "transparent";
    return $isLanding ? "rgba(255, 255, 255, 0.13)" : "rgba(0, 0, 0, 0.07)";
  }};
  border: 1px solid transparent;
  box-shadow: none;
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
  transition:
    color 180ms cubic-bezier(0.16, 1, 0.3, 1),
    background-color 180ms cubic-bezier(0.16, 1, 0.3, 1);

  @media (max-width: 1024px) {
    padding: 4px 6px;
  }

  &:hover {
    color: ${({ $isLanding }) => ($isLanding ? "#ffffff" : meok[900])};
    background-color: ${({ $isActive, $isLanding }) => {
      if ($isActive)
        return $isLanding ? "rgba(255, 255, 255, 0.13)" : "rgba(0, 0, 0, 0.07)";
      return $isLanding ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.045)";
    }};
  }

  [data-theme="dark"] & {
    color: ${({ $isLanding, $isActive }) => {
      if ($isActive) {
        return "#ffffff";
      }
      return $isLanding ? "rgba(255, 255, 255, 0.82)" : meok[200];
    }};
    background-color: ${({ $isActive }) => ($isActive ? "rgba(255, 255, 255, 0.10)" : "transparent")};
    border-color: transparent;
    box-shadow: none;

    &:hover {
      color: #ffffff;
      background-color: ${({ $isActive }) => ($isActive ? "rgba(255, 255, 255, 0.10)" : "rgba(255, 255, 255, 0.06)")};
    }
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const NavItemContent = styled.span`
  position: relative;
  z-index: 1;
  display: inline-grid;
  grid-auto-flow: column;
  height: 20px;
  align-items: center;
  gap: 6px;
  line-height: 1;
  transform: none;
`;

const NavIconBox = styled.span`
  display: inline-grid;
  width: 20px;
  height: 20px;
  place-items: center;
  flex-shrink: 0;

  > svg {
    display: block;
    flex-shrink: 0;
  }

  @media (max-width: 1024px) {
    display: none;
  }
`;

const RightSection = styled("div", transientProps)<LandingProps>`
  display: flex;
  align-items: center;
  height: 100%;
  position: relative;
  z-index: 1;

  @media (max-width: ${({ $isMapPage }) => ($isMapPage ? 1023 : 767)}px) {
    display: none;
  }
`;

const MobileMenuWrapper = styled.div`
  position: relative;
  z-index: 1;
  display: none;
`;

const MobileTabNavWrap = styled("div", transientProps)<LandingProps>`
  display: none;
  position: relative;
  z-index: 1;

  @media (max-width: ${({ $isMapPage }) => ($isMapPage ? 1023 : 767)}px) {
    display: block;
    width: 100%;
    height: 100%;
  }
`;

const MobileStatusBlur = styled("div", transientProps)<LandingProps>`
  display: none;

  @media (max-width: 767px) {
    display: block;
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    height: env(safe-area-inset-top);
    z-index: 200;
    backdrop-filter: blur(20px) saturate(140%);
    -webkit-backdrop-filter: blur(20px) saturate(140%);
    background: ${({ $isLanding }) =>
      $isLanding ? "rgba(23, 21, 18, 0.5)" : "rgba(250, 249, 246, 0.5)"};
    pointer-events: none;

    [data-theme="dark"] & {
      background: rgba(21, 21, 21, 0.5);
    }
  }
`;

const MobileTopBar = styled("div", transientProps)<LandingProps>`
  display: none;

  ${({ $isMapPage }) =>
    !$isMapPage &&
    `
    @media (max-width: 767px) {
      display: flex;
      align-items: center;
      position: relative;
      z-index: 100;
      padding: max(16px, env(safe-area-inset-top)) 16px 0;
      margin-bottom: 32px;


      background: transparent;
      border: none;
      box-shadow: none;
    }
  `}

  body[data-sorimaru-player-open='true'] & {
    opacity: 0;
    pointer-events: none;
    visibility: hidden;
  }
`;

const MobileMenuButton = styled("button", transientProps)<LandingProps>`
  width: 34px;
  height: 34px;
  padding: 0;
  display: inline-grid;
  place-items: center;
  color: ${({ $isLanding }) => ($isLanding ? "#faf9f6" : meok[900])};
  background: ${({ $isLanding }) => ($isLanding ? "rgba(255, 248, 235, 0.1)" : "rgba(77, 68, 55, 0.06)")};

  border-radius: 10px;
  cursor: pointer;
  transition:
    background-color 180ms ease,
    transform 180ms ease;

  &:active {
    transform: scale(0.96);
  }

  [data-theme="dark"] & {
    color: #faf9f6;
    background: rgba(255, 248, 235, 0.1);
  }
`;

const MobileMenuPanel = styled(motion.nav, transientProps)<LandingProps>`
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  width: min(280px, calc(100vw - 16px));
  padding: 6px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  background: ${({ $isLanding, $isScrolled }) =>
    $isLanding
      ? $isScrolled
        ? "rgba(27, 25, 22, 0.82)"
        : "rgba(27, 25, 22, 0.7)"
      : $isScrolled
        ? "rgba(247, 247, 246, 0.94)"
        : "rgba(250, 250, 249, 0.86)"};
  backdrop-filter: blur(22px) saturate(150%);
  -webkit-backdrop-filter: blur(22px) saturate(150%);

  border-radius: 16px;

  [data-theme="dark"] & {
    background: ${({ $isScrolled }) =>
      $isScrolled ? "rgba(32, 32, 32, 0.96)" : "rgba(32, 32, 32, 0.90)"};
    border: 1px solid rgba(255, 255, 255, 0.14);
  }
`;

const MobileMenuLink = styled(Link, transientProps)<LandingProps>`
  min-height: 44px;
  padding: 0 12px;
  display: flex;
  align-items: center;
  border-radius: 10px;
  color: ${({ $isLanding }) => ($isLanding ? "rgba(250, 250, 250, 0.9)" : meok[900])};
  font-family: "Spoqa Han Sans Neo", sans-serif;
  font-size: 0.8125rem;
  text-decoration: none;

  &:active {
    background: ${({ $isLanding }) => ($isLanding ? "rgba(255, 248, 235, 0.12)" : "rgba(169, 77, 53, 0.1)")};
  }

  [data-theme="dark"] & {
    color: rgba(250, 250, 250, 0.9);

    &:active {
      background: rgba(255, 248, 235, 0.12);
    }
  }
`;

const LoginButton = styled(Link, transientProps)<LandingProps>`
  font-family: "Spoqa Han Sans Neo", sans-serif;
  font-size: 0.8125rem;
  font-weight: 700;

  color: ${({ $isLanding }) => ($isLanding ? "#ffffff" : meok[900])};
  background: ${({ $isLanding }) =>
    $isLanding ? "rgba(20, 18, 16, 0.95)" : "rgba(0, 0, 0, 0.05)"};
  border: 1px solid
    ${({ $isLanding }) =>
      $isLanding ? "rgba(255, 255, 255, 0.16)" : "rgba(0, 0, 0, 0.08)"};

  border-radius: 9999px;
  height: 32px;
  padding: 0 10px 0 15px;
  text-decoration: none;
  letter-spacing: -0.01em;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  box-shadow: none;
  transition: all 180ms ease;

  &:hover {
    background: ${({ $isLanding }) =>
      $isLanding ? "rgba(35, 32, 28, 0.95)" : "rgba(0, 0, 0, 0.08)"};
    transform: translateY(-1px);
    box-shadow: none;
  }

  [data-theme="dark"] & {
    color: #ffffff;
    background: rgba(32, 32, 32, 0.96);
    border-color: rgba(255, 255, 255, 0.2);
    box-shadow: none;

    &:hover {
      background: rgba(51, 51, 51, 0.98);
      box-shadow: none;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const LoginLabel = styled.span`
  display: inline-flex;
  height: 100%;
  flex-shrink: 0;
  align-items: center;
  line-height: 1;
  transform: none;
`;

const LoginChevron = styled.span`
  display: inline-flex;
  width: 14px;
  height: 18px;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  transform: none;

  > svg {
    width: 18px;
    height: 18px;
    flex-shrink: 0;
  }
`;

export default function Header() {
  const pathname = usePathname();
  const isMapPage = pathname.startsWith("/map");
  const isLandingPage = pathname === "/";
  const isSoriMaruPage = pathname.startsWith("/sorimaru");
  const recordNavigation = useMapEntranceStore((s) => s.recordNavigation);
  const resetJourney = useJourneyStore((s) => s.resetJourney);
  const { user, isLoggedIn } = useAuth();
  const { mode: themeMode } = useOnmaruTheme();
  const hasHydrated = useSyncExternalStore(
    subscribeToHydration,
    getClientHydrationSnapshot,
    getServerHydrationSnapshot,
  );
  const renderedThemeMode = hasHydrated ? themeMode : "light";
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [isLandingLight, setIsLandingLight] = useState(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  const [isNarrowMapChrome, setIsNarrowMapChrome] = useState(false);

  useEffect(() => {
    if (!isMapPage || typeof window === "undefined") return;
    const mql = window.matchMedia("(max-width: 1023px)");
    const update = () => setIsNarrowMapChrome(mql.matches);
    update();
    mql.addEventListener("change", update);
    return () => mql.removeEventListener("change", update);
  }, [isMapPage]);

  useEffect(() => {
    recordNavigation(pathname);
  }, [pathname, recordNavigation]);

  const usesDarkSurface = shouldUseLandingDarkSurface({
    isLandingPage,
    isLandingLight,
    themeMode: renderedThemeMode,
  });

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(target)) {
        setIsMobileMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    let frameId: number | null = null;
    let previousY = window.scrollY;
    let accumulatedDistance = 0;
    let direction: "up" | "down" | null = null;
    let headerIsScrolled = false;
    let headerIsHidden = false;
    let landingSurfaceIsLight = false;

    const updateScrolled = (nextValue: boolean) => {
      if (nextValue !== headerIsScrolled) {
        headerIsScrolled = nextValue;
        setIsScrolled(nextValue);
      }
    };

    const updateHidden = (nextValue: boolean) => {
      if (nextValue !== headerIsHidden) {
        headerIsHidden = nextValue;
        setIsHidden(nextValue);
      }
    };

    const updateLandingSurface = (currentY: number) => {
      if (!isLandingPage) return;

      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? currentY / scrollable : 0;
      const nextIsLight =
        (progress >= 0.15 && progress <= 0.39) || progress >= 0.88;

      if (nextIsLight !== landingSurfaceIsLight) {
        landingSurfaceIsLight = nextIsLight;
        setIsLandingLight(nextIsLight);
      }
    };

    const updateHeader = () => {
      frameId = null;
      if (document.body.dataset.sorimaruPlayerOpen === "true") {
        return;
      }
      const currentY = window.scrollY;
      const delta = currentY - previousY;

      updateScrolled(currentY > 12);
      updateLandingSurface(currentY);

      if (isMobileMenuOpen || currentY < 80) {
        accumulatedDistance = 0;
        direction = null;
        updateHidden(false);
      } else if (Math.abs(delta) >= 1) {
        const nextDirection = delta > 0 ? "down" : "up";
        accumulatedDistance =
          direction === nextDirection
            ? accumulatedDistance + Math.abs(delta)
            : Math.abs(delta);
        direction = nextDirection;

        if (nextDirection === "down" && accumulatedDistance >= 28) {
          updateHidden(true);
          accumulatedDistance = 0;
        } else if (nextDirection === "up" && accumulatedDistance >= 12) {
          updateHidden(false);
          accumulatedDistance = 0;
        }
      }

      previousY = currentY;
    };

    const scheduleUpdate = () => {
      if (frameId === null)
        frameId = window.requestAnimationFrame(updateHeader);
    };

    updateHeader();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      if (frameId !== null) window.cancelAnimationFrame(frameId);
    };
  }, [isMobileMenuOpen, isLandingPage]);

  const isNavigationOpen = isMobileMenuOpen;

  if (pathname.startsWith("/dalbit-7c42ab19/manage") || pathname === "/planner" || pathname === "/stamps" || pathname.startsWith("/stamps/")) {
    return null;
  }

  return (
    <>
      <AnimatePresence>
        {isNavigationOpen && (
          <NavigationBackdrop
            $isLanding={usesDarkSurface}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            onClick={() => {
              setIsMobileMenuOpen(false);
            }}
          />
        )}
      </AnimatePresence>

      <MobileStatusBlur $isLanding={usesDarkSurface} aria-hidden="true" />

      <MobileTopBar $isLanding={usesDarkSurface} $isMapPage={isMapPage}>
        <LogoLink
          href="/"
          aria-label="온마루 홈으로 이동"
          onClick={resetJourney}
        >
          <Image
            src={ONMARU_LOGO_SRC}
            alt="온마루 로고"
            width={26}
            height={26}
            style={{
              objectFit: "contain",
              height: "26px",
              width: "26px",
              borderRadius: "6px",
            }}
          />
        </LogoLink>
      </MobileTopBar>

      <HeaderContainer
        $isLanding={usesDarkSurface}
        $isScrolled={isScrolled}
        $isHidden={isHidden}
        $isMapPage={isMapPage}
      >
        <HeaderBackdrop
          $isLanding={usesDarkSurface}
          $isScrolled={isScrolled}
          aria-hidden="true"
        />

        {}
        <LeftSection $isMapPage={isMapPage}>
          <LogoLink
            href="/"
            aria-label="온마루 홈으로 이동"
            onClick={resetJourney}
          >
            <Image
              src={ONMARU_LOGO_SRC}
              alt="온마루 로고"
              width={26}
              height={26}
              style={{
                objectFit: "contain",
                height: "26px",
                width: "26px",
                borderRadius: "6px",
              }}
              priority
            />
          </LogoLink>
        </LeftSection>

        {}
        <CenterNav $isMapPage={isMapPage}>
          {[
            {
              href: "/sorimaru",
              label: "소리마루",
              icon: HeadphonesIcon,
              active: isSoriMaruPage,
            },
            {
              href: "/hanok",
              label: "한옥마루",
              icon: BookOpen01Icon,
              active: pathname.startsWith("/hanok"),
            },
            {
              href: "/",
              label: "AI홈마루",
              icon: Home01Icon,
              active: pathname === "/",
            },
            {
              href: "/map",
              label: "지도마루",
              icon: MapIcon,
              active: pathname.startsWith("/map"),
            },
            {
              href: "/planner",
              label: "여행 플래너",
              icon: Route01Icon,
              active: pathname.startsWith("/planner"),
            },
            {
              href: "/discover",
              label: "K-마루",
              icon: Film01Icon,
              active: pathname.startsWith("/discover"),
            },
            {
              href: "/stamps",
              label: "수결첩",
              icon: Award01Icon,
              active: pathname.startsWith("/stamps"),
            },
            {
              href: "/mypage",
              label: "여행과 활동",
              icon: Activity01Icon,
              active: pathname.startsWith("/mypage"),
            },
          ].map((item) => {
            const isSelected = item.active;
            return (
              <NavLink
                key={item.href}
                href={item.href}
                onPointerEnter={item.href === '/map' ? prepareMap : undefined}
                onFocus={item.href === '/map' ? prepareMap : undefined}
                onPointerDown={item.href === '/map' ? prepareMap : undefined}
                $isLanding={usesDarkSurface}
                $isSoriMaru={isSoriMaruPage}
                $isActive={isSelected}
                onClick={item.href === "/" ? resetJourney : undefined}
              >
                <NavItemContent
                  data-testid={`desktop-nav-${item.href === "/" ? "home" : item.href.slice(1)}-content`}
                >
                  <NavIconBox aria-hidden="true">
                    {item.icon === HeadphonesIcon && isSelected ? (
                      <HeadphonesFilledEars size={17} strokeWidth={1.5} />
                    ) : item.href === "/hanok" ? (
                      <HanokIcon size={20} />
                    ) : (
                      <HugeiconsIcon
                        icon={item.icon}
                        size={17}
                        fill={isSelected ? "currentColor" : "none"}
                        fillOpacity={isSelected ? 0.6 : undefined}
                        strokeWidth={isSelected ? 1.5 : 2}
                      />
                    )}
                  </NavIconBox>
                  <span>{item.label}</span>
                </NavItemContent>
              </NavLink>
            );
          })}
        </CenterNav>

        {}
        <RightSection $isMapPage={isMapPage}>
          <LoginButton
            href={isLoggedIn ? "/mypage" : "/auth/login"}
            $isLanding={usesDarkSurface}
            aria-label={isLoggedIn ? "마이페이지" : "로그인"}
            style={
              isLoggedIn
                ? {
                    padding: 2,
                    border: "none",
                    background: "transparent",
                    boxShadow: "none",
                  }
                : undefined
            }
          >
            {isLoggedIn ? (
              <OniAvatar
                characterId={user?.characterId}
                backgroundId={user?.backgroundId}
                size={30}
              />
            ) : (
              <>
                <LoginLabel data-testid="desktop-profile-label">
                  로그인
                </LoginLabel>
                <LoginChevron
                  data-testid="desktop-profile-chevron"
                  aria-hidden="true"
                >
                  <HugeiconsIcon
                    icon={ChevronRightIcon}
                    size={18}
                    strokeWidth={2.2}
                  />
                </LoginChevron>
              </>
            )}
          </LoginButton>
        </RightSection>

        <MobileTabNavWrap $isMapPage={isMapPage}>
          <AnimatePresence mode="wait" initial={false}>
            {isMapPage ? (
              <motion.div
                key="map-tabs"
                style={{ width: "100%", height: "100%" }}
                initial={{ opacity: 0, y: 0 }}
                animate={{ opacity: 1, y: isNarrowMapChrome ? 0 : 26 }}
                exit={{ opacity: 0 }}
                transition={{
                  opacity: { duration: 0.16, ease: "easeOut" },
                  y: { type: "spring", stiffness: 420, damping: 30 },
                }}
              >
                <GlobalMobileTabs isLanding={usesDarkSurface} />
              </motion.div>
            ) : (
              <motion.div
                key="global-tabs"
                style={{ width: "100%", height: "100%" }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16, ease: "easeOut" }}
              >
                <GlobalMobileTabs isLanding={usesDarkSurface} />
              </motion.div>
            )}
          </AnimatePresence>
        </MobileTabNavWrap>

        <MobileMenuWrapper ref={mobileMenuRef}>
          <MobileMenuButton
            type="button"
            $isLanding={usesDarkSurface}
            aria-label="메뉴"
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
          >
            {isMobileMenuOpen ? (
              <HugeiconsIcon icon={Cancel01Icon} size={20} />
            ) : (
              <HugeiconsIcon icon={Menu01Icon} size={20} />
            )}
          </MobileMenuButton>

          <AnimatePresence>
            {isMobileMenuOpen && (
              <MobileMenuPanel
                id="mobile-navigation"
                $isLanding={usesDarkSurface}
                $isScrolled={isScrolled}
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              >
                <MobileMenuLink
                  href="/sorimaru"
                  $isLanding={usesDarkSurface}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <HugeiconsIcon icon={HeadphonesIcon} size={15} /> 소리마루
                  </span>
                </MobileMenuLink>
                <MobileMenuLink
                  href="/hanok"
                  $isLanding={usesDarkSurface}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <HugeiconsIcon icon={BookOpen01Icon} size={15} /> 한옥마루
                  </span>
                </MobileMenuLink>
                <MobileMenuLink
                  href="/"
                  $isLanding={usesDarkSurface}
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    resetJourney();
                  }}
                >
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <HugeiconsIcon icon={Home01Icon} size={15} /> AI홈마루
                  </span>
                </MobileMenuLink>
                <MobileMenuLink
                  href="/map"
                  $isLanding={usesDarkSurface}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <HugeiconsIcon icon={MapIcon} size={15} /> 지도마루
                  </span>
                </MobileMenuLink>
                <MobileMenuLink
                  href="/planner"
                  $isLanding={usesDarkSurface}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <HugeiconsIcon icon={MapIcon} size={15} /> 여행 플래너
                  </span>
                </MobileMenuLink>
                <MobileMenuLink
                  href="/discover"
                  $isLanding={usesDarkSurface}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <HugeiconsIcon icon={Film01Icon} size={15} /> K-마루
                  </span>
                </MobileMenuLink>
                <MobileMenuLink
                  href="/stamps"
                  $isLanding={usesDarkSurface}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <HugeiconsIcon icon={Award01Icon} size={15} /> 수결첩
                  </span>
                </MobileMenuLink>
                <MobileMenuLink
                  href={isLoggedIn ? "/mypage" : "/auth/login"}
                  $isLanding={usesDarkSurface}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {isLoggedIn ? (
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 8,
                      }}
                    >
                      <OniAvatar
                        characterId={user?.characterId}
                        backgroundId={user?.backgroundId}
                        size={22}
                      />
                      {user?.displayName ?? "마이페이지"}
                    </span>
                  ) : (
                    "로그인"
                  )}
                </MobileMenuLink>
              </MobileMenuPanel>
            )}
          </AnimatePresence>
        </MobileMenuWrapper>
      </HeaderContainer>
    </>
  );
}
