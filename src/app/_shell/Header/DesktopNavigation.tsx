import React, { type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import styled from '@emotion/styled';
import { HugeiconsIcon } from '@hugeicons/react';
import { HeadphonesIcon } from '@hugeicons/core-free-icons';
import { Link } from '@/i18n/navigation';
import { transientProps } from '@/design-system/styled';
import { meok } from '@/design-system/tokens';
import { HeadphonesFilledEars } from './GlobalMobileTabs';
import { desktopLinks, headerLinkEvents, isHeaderLinkActive, usesNavRail } from './headerNavigation';

interface LandingProps {
  $isLanding?: boolean;
  $isSoriMaru?: boolean;
  $isActive?: boolean;
  $isMapPage?: boolean;
}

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

interface DesktopNavigationProps {
  pathname: string;
  usesDarkSurface: boolean;
  resetJourney: () => void;
  hanokIcon: ReactNode;
}

export function DesktopNavigation({ pathname, usesDarkSurface, resetJourney, hanokIcon }: DesktopNavigationProps) {
  const t = useTranslations('nav');
  const isSoriMaruPage = pathname.startsWith('/sorimaru');
  return (
    <CenterNav $isMapPage={usesNavRail(pathname)}>
      {desktopLinks.map((item) => {
        const isSelected = isHeaderLinkActive(pathname, item.href);
        return (
          <NavLink
            key={item.href}
            href={item.href}
            {...headerLinkEvents(item.href, resetJourney)}
            $isLanding={usesDarkSurface}
            $isSoriMaru={isSoriMaruPage}
            $isActive={isSelected}
          >
            <NavItemContent
              data-testid={`desktop-nav-${item.href === "/" ? "home" : item.href.slice(1)}-content`}
            >
              <NavIconBox aria-hidden="true">
                {item.icon === HeadphonesIcon && isSelected ? (
                  <HeadphonesFilledEars size={17} strokeWidth={1.5} />
                ) : item.href === "/hanok" ? (
                  hanokIcon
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
              <span>{t(item.labelKey)}</span>
            </NavItemContent>
          </NavLink>
        );
      })}
    </CenterNav>
  );
}
