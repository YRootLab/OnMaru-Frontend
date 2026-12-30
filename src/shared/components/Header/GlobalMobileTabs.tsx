'use client';

import { headerLinkEvents, isHeaderLinkActive, mobileTabs } from './headerNavigation';
import React from 'react';
import { Link } from '@/i18n/navigation';
import styled from '@emotion/styled';
import { HugeiconsIcon } from '@hugeicons/react'
import { HeadphonesIcon, UserIcon } from '@hugeicons/core-free-icons';
import { transientProps } from '@/design-system/styled';
import { HanokIcon } from '@/features/map/components/HanokIcon';

export function HeadphonesFilledEars({
  size,
  strokeWidth: sw = 1.5,
  style,
}: {
  size: number;
  strokeWidth?: number;
  style?: React.CSSProperties;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={sw}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={style}
      aria-hidden="true"
    >
      <path d="M3 14v-2a9 9 0 0 1 18 0v2" />
      <path
        d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5z"
        fill="currentColor"
        fillOpacity={0.6}
      />
      <path
        d="M18 14h3v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2z"
        fill="currentColor"
        fillOpacity={0.6}
      />
    </svg>
  );
}

interface TabProps {
  $isLanding?: boolean;
  $isSoriMaru?: boolean;
  $isActive?: boolean;
}

const Nav = styled.nav`
  width: 100%;
  height: 100%;
  display: grid;

  grid-template-columns: repeat(8, minmax(0, 1fr));
  align-items: stretch;
`;

const TabLink = styled(Link, transientProps)<TabProps>`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-width: 0;
  margin: 4px 1px;
  border-radius: 12px;
  color: ${({ $isLanding, $isActive }) => {
    if ($isActive) return $isLanding ? '#ffffff' : 'rgba(33, 30, 25, 0.9)';
    return $isLanding ? 'rgba(250, 250, 250, 0.68)' : 'rgba(33, 30, 25, 0.68)';
  }};
  background-color: ${({ $isActive, $isLanding }) => {
    if (!$isActive) return 'transparent';
    return $isLanding ? 'rgba(255, 255, 255, 0.13)' : 'rgba(0, 0, 0, 0.07)';
  }};
  border: 1px solid ${({ $isActive, $isLanding }) => {
    if (!$isActive) return 'transparent';
    return $isLanding ? 'rgba(255, 255, 255, 0.14)' : 'rgba(0, 0, 0, 0.07)';
  }};
  font-family: 'Spoqa Han Sans Neo', sans-serif;
  font-size: 10px; /* 8개 탭이 좁은 폰에 들어가는 크기 */
  font-weight: ${({ $isActive }) => ($isActive ? 700 : 400)};
  letter-spacing: -0.02em;
  text-decoration: none;
  transition: color 180ms ease, background-color 180ms ease, border-color 180ms ease, transform 180ms ease;

  &:active {
    transform: scale(0.94);
  }

  [data-theme='dark'] & {
    color: ${({ $isActive }) => {
      if ($isActive) return '#ffffff';
      return 'rgba(250, 250, 250, 0.68)';
    }};
    background-color: ${({ $isActive }) =>
      $isActive ? 'rgba(255, 255, 255, 0.10)' : 'transparent'};
    border-color: ${({ $isActive }) =>
      $isActive ? 'rgba(255, 255, 255, 0.12)' : 'transparent'};
  }
`;


type MobileTabProps = {
  isLanding: boolean;
  pathname: string;
  isLoggedIn: boolean;
  resetJourney: () => void;
};

export default function GlobalMobileTabs({ isLanding, pathname, isLoggedIn, resetJourney }: MobileTabProps) {
  const isSoriMaruPage = pathname.startsWith('/sorimaru');

  const tabs = mobileTabs(isLoggedIn);

  return (
    <Nav aria-label="주요 탐색">
      {tabs.map((tab) => {
        const isSelected = tab.icon === UserIcon
          ? pathname.startsWith('/mypage') || pathname.startsWith('/auth/login')
          : isHeaderLinkActive(pathname, tab.href);
        return (
          <TabLink
            key={tab.href}
            href={tab.href}
            {...headerLinkEvents(tab.href, resetJourney)}
            $isLanding={isLanding}
            $isSoriMaru={isSoriMaruPage}
            $isActive={isSelected}
          >
            <span style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              {tab.icon === HeadphonesIcon && isSelected ? (
                <HeadphonesFilledEars size={19} strokeWidth={1.5} />
              ) : tab.href === '/hanok' ? (
                <HanokIcon size={23} />
              ) : (
                <HugeiconsIcon
                  icon={tab.icon}
                  size={19}
                  fill={isSelected ? 'currentColor' : 'none'}
                  fillOpacity={isSelected ? 0.6 : undefined}
                  strokeWidth={isSelected ? 1.5 : 2}
                  aria-hidden="true"
                />
              )}
              <span style={{ maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{tab.label}</span>
            </span>
          </TabLink>
        );
      })}
    </Nav>
  );
}
