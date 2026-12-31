"use client";

import React, { useEffect } from 'react';
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { motion, AnimatePresence } from "framer-motion";
import styled from "@emotion/styled";
import { HugeiconsIcon } from "@hugeicons/react";
import { ChevronRightIcon } from '@hugeicons/core-free-icons';
import { transientProps } from "@/design-system/styled";
import { meok, ringShadow } from "@/design-system/tokens";
import { useAuth } from "@/features/auth";
import { OniAvatar } from "@/features/profile/OniAvatar";
import MobileTabs from "./GlobalMobileTabs";
import { HanokIcon } from "@/features/map/public/navigation";
import {
  HEADER_EXIT_S,
  ENTRANCE_EASE,
} from "@/shared/navigation/mapEntranceTiming";
import { useMapEntranceStore } from "@/shared/navigation/mapEntranceState";
import { useJourneyStore } from "@/features/journey-curator/public/saved";

import { HeaderMenu, useHeaderMenu } from './HeaderMenu';
import { DesktopNavigation as DesktopLinks } from './DesktopNavigation';
import { useHeaderSurface, useNarrowMapChrome } from './useHeaderSurface';

const DesktopNavigation = React.memo(DesktopLinks);
const GlobalMobileTabs = React.memo(MobileTabs);
const hanokIcon = <HanokIcon size={20} />;

export const HEADER_HEIGHT = 46;
const ONMARU_LOGO_SRC = "/logo.png";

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
    overflow: visible;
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
  justify-content: center;
  gap: 7px;
  min-width: 44px;
  min-height: 44px;
  height: 100%;
  padding: 4px 6px;
  border-radius: 9999px;
  text-decoration: none;
  transition: opacity 200ms ease;

  &:hover {
    opacity: 0.82;
  }

  &:focus-visible {
    outline: 2px solid #ff5500;
    outline-offset: 2px;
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

function HomeLogo({ resetJourney, priority, label }: { resetJourney: () => void; priority?: boolean; label: string }) {
  return (
    <LogoLink
      href="/"
      aria-label={label}
      onClick={resetJourney}
    >
      <Image
        src={ONMARU_LOGO_SRC}
        alt="온마루 로고"
        width={26}
        height={26}
        priority={priority}
        style={{
          objectFit: "contain",
          height: "26px",
          width: "26px",
          borderRadius: "6px",
        }}
      />
    </LogoLink>
  );
}

export default function Header() {
  const locale = useLocale();
  const t = useTranslations("nav");
  const pathname = usePathname();
  const isMapPage = pathname.startsWith("/map");
  const isLandingPage = pathname === "/";
  const recordNavigation = useMapEntranceStore((s) => s.recordNavigation);
  const resetJourney = useJourneyStore((s) => s.resetJourney);
  const { user, isLoggedIn } = useAuth();
  const menu = useHeaderMenu();
  const isNarrowMapChrome = useNarrowMapChrome(isMapPage);
  const { usesDarkSurface, isScrolled, isHidden } = useHeaderSurface(isLandingPage, menu.isMobileMenuOpen);
  const tabProps = { pathname, resetJourney, isLoggedIn, isLanding: usesDarkSurface };
  const languagePicker = (
          <select value={locale} aria-label={({ko:'언어',en:'Language',ja:'言語',zh:'语言'} as Record<string,string>)[locale]}
            style={{background:'transparent',color:'inherit',border:0,marginRight:8,cursor:'pointer',fontSize:13}}
            onChange={({target}) => {
              const url = new URL(window.location.href);
              url.pathname = url.pathname.replace(/^\/(ko|en|ja|zh)(?=\/|$)/, '/' + target.value);
              window.location.assign(url.href);
            }}>
            <option value="ko">한국어</option><option value="en">English</option>
            <option value="ja">日本語</option><option value="zh">中文</option>
          </select>
  );
  const accountHref = isLoggedIn ? '/mypage' : '/auth/login';

  useEffect(() => {
    recordNavigation(pathname);
  }, [pathname, recordNavigation]);

  if (pathname.startsWith("/dalbit-7c42ab19/manage")) {
    return null;
  }

  return (
    <>
      <AnimatePresence>
        {menu.isMobileMenuOpen && (
          <NavigationBackdrop
            $isLanding={usesDarkSurface}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            onClick={menu.close}
          />
        )}
      </AnimatePresence>

      <MobileStatusBlur $isLanding={usesDarkSurface} aria-hidden="true" />

      <MobileTopBar $isLanding={usesDarkSurface} $isMapPage={isMapPage || pathname === "/planner"}>
        <HomeLogo resetJourney={resetJourney} label={t("goHome")} />
        <div style={{marginLeft:"auto"}}>{languagePicker}</div>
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

        <LeftSection $isMapPage={isMapPage}>
          <HomeLogo resetJourney={resetJourney} priority label={t("goHome")} />
        </LeftSection>

        <DesktopNavigation
          pathname={pathname}
          usesDarkSurface={usesDarkSurface}
          resetJourney={resetJourney}
          hanokIcon={hanokIcon}
        />

        <RightSection $isMapPage={isMapPage}>
          {languagePicker}
          <LoginButton
            href={accountHref}
            $isLanding={usesDarkSurface}
            aria-label={isLoggedIn ? t("myPage") : t("login")}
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
                  {t("login")}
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
                <GlobalMobileTabs {...tabProps} />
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
                <GlobalMobileTabs {...tabProps} />
              </motion.div>
            )}
          </AnimatePresence>
        </MobileTabNavWrap>

        <HeaderMenu
          menu={menu}
          usesDarkSurface={usesDarkSurface}
          isScrolled={isScrolled}
          resetJourney={resetJourney}
          accountHref={accountHref}
          account={isLoggedIn ? (
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <OniAvatar characterId={user?.characterId} backgroundId={user?.backgroundId} size={22} />
              {user?.displayName ?? t("myPage")}
            </span>
          ) : t("login")}
        />
      </HeaderContainer>
    </>
  );
}
