'use client';

import {
  headerLinkEvents,
  isHeaderLinkActive,
  mobileMoreTabs,
  mobilePrimaryTabs,
} from './headerNavigation';
import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import styled from '@emotion/styled';
import { HugeiconsIcon } from '@hugeicons/react';
import { HeadphonesIcon, Menu01Icon, Cancel01Icon, UserIcon } from '@hugeicons/core-free-icons';
import { transientProps } from '@/design-system/styled';
import { HanokIcon } from '@/features/map/public/navigation';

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
  position: relative;
  width: 100%;
  height: 100%;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  align-items: stretch;
`;

const tabSurfaceStyles = ({ $isLanding, $isActive }: TabProps) => `
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  min-width: 44px;
  min-height: 44px;
  margin: 4px 2px;
  padding: 0 2px;
  border-radius: 12px;
  color: ${
    $isActive
      ? $isLanding
        ? '#ffffff'
        : 'rgba(33, 30, 25, 0.92)'
      : $isLanding
        ? 'rgba(250, 250, 250, 0.72)'
        : 'rgba(33, 30, 25, 0.68)'
  };
  background-color: ${
    !$isActive
      ? 'transparent'
      : $isLanding
        ? 'rgba(255, 255, 255, 0.13)'
        : 'rgba(0, 0, 0, 0.07)'
  };
  border: 1px solid ${
    !$isActive
      ? 'transparent'
      : $isLanding
        ? 'rgba(255, 255, 255, 0.14)'
        : 'rgba(0, 0, 0, 0.07)'
  };
  font-family: 'Spoqa Han Sans Neo', sans-serif;
  font-size: 11px;
  font-weight: ${$isActive ? 700 : 400};
  letter-spacing: -0.02em;
  text-decoration: none;
  cursor: pointer;
  transition: color 180ms ease, background-color 180ms ease, border-color 180ms ease, transform 180ms ease;

  &:active {
    transform: scale(0.94);
  }

  &:focus-visible {
    outline: 2px solid var(--color-action-primary, #ff5500);
    outline-offset: 2px;
  }

  [data-theme='dark'] & {
    color: ${$isActive ? '#ffffff' : 'rgba(250, 250, 250, 0.72)'};
    background-color: ${$isActive ? 'rgba(255, 255, 255, 0.10)' : 'transparent'};
    border-color: ${$isActive ? 'rgba(255, 255, 255, 0.12)' : 'transparent'};
  }
`;

const TabLink = styled(Link, transientProps)<TabProps>`
  ${tabSurfaceStyles}
`;

const MoreButton = styled('button', transientProps)<TabProps>`
  ${tabSurfaceStyles}
`;

const MoreBackdrop = styled.div`
  position: fixed;
  inset: 0;
  /* 하단 바(z-index 100) 바로 아래: 메뉴가 열려 있어도 탭은 한 번에 눌린다. */
  z-index: 99;
  background: rgba(0, 0, 0, 0.24);
`;

const MoreMenu = styled('div', transientProps)<{ $isLanding?: boolean }>`
  position: fixed;
  right: 12px;
  bottom: calc(78px + env(safe-area-inset-bottom));
  z-index: 110;
  min-width: 196px;
  padding: 6px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  border-radius: 16px;
  background: ${({ $isLanding }) => ($isLanding ? 'rgba(28, 28, 28, 0.96)' : 'rgba(255, 255, 255, 0.98)')};
  border: 1px solid ${({ $isLanding }) => ($isLanding ? 'rgba(255, 255, 255, 0.14)' : 'rgba(0, 0, 0, 0.08)')};
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.24);

  [data-theme='dark'] & {
    background: rgba(32, 32, 32, 0.98);
    border-color: rgba(255, 255, 255, 0.14);
  }
`;

const MoreItemLink = styled(Link, transientProps)<TabProps>`
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  padding: 0 14px;
  border-radius: 10px;
  text-decoration: none;
  font-family: 'Spoqa Han Sans Neo', sans-serif;
  font-size: 14px;
  font-weight: ${({ $isActive }) => ($isActive ? 700 : 500)};
  color: ${({ $isLanding, $isActive }) => {
    if ($isActive) return $isLanding ? '#ffffff' : 'rgba(33, 30, 25, 0.95)';
    return $isLanding ? 'rgba(250, 250, 250, 0.85)' : 'rgba(33, 30, 25, 0.82)';
  }};
  background: ${({ $isActive, $isLanding }) => {
    if (!$isActive) return 'transparent';
    return $isLanding ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.06)';
  }};

  &:focus-visible {
    outline: 2px solid var(--color-action-primary, #ff5500);
    outline-offset: -2px;
  }

  [data-theme='dark'] & {
    color: ${({ $isActive }) => ($isActive ? '#ffffff' : 'rgba(250, 250, 250, 0.85)')};
    background: ${({ $isActive }) => ($isActive ? 'rgba(255, 255, 255, 0.10)' : 'transparent')};
  }
`;

type MobileTabProps = {
  isLanding: boolean;
  pathname: string;
  isLoggedIn: boolean;
  resetJourney: () => void;
};

export default function GlobalMobileTabs({ isLanding, pathname, isLoggedIn, resetJourney }: MobileTabProps) {
  const t = useTranslations('nav');
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
  const moreButtonRef = useRef<HTMLButtonElement>(null);
  const isSoriMaruPage = pathname.startsWith('/sorimaru');
  const moreTabs = mobileMoreTabs(isLoggedIn);

  const isMoreActive = moreTabs.some((tab) =>
    tab.icon === UserIcon
      ? pathname.startsWith('/mypage') || pathname.startsWith('/auth/login')
      : isHeaderLinkActive(pathname, tab.href),
  );

  useEffect(() => {
    setMoreOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!moreOpen) return;
    moreRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMoreOpen(false);
      moreButtonRef.current?.focus();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [moreOpen]);

  return (
    <>
      {/* 헤더의 will-change: transform 안에서는 fixed가 화면이 아니라 헤더 기준이 되므로 body에 그린다. */}
      {moreOpen && createPortal(
        <>
        <MoreBackdrop onClick={() => setMoreOpen(false)} aria-hidden="true" />
        <MoreMenu
          ref={moreRef}
          id="mobile-more-menu"
          role="menu"
          aria-label={t('more')}
          $isLanding={isLanding}
        >
          {moreTabs.map((tab) => {
            const isSelected = tab.icon === UserIcon
              ? pathname.startsWith('/mypage') || pathname.startsWith('/auth/login')
              : isHeaderLinkActive(pathname, tab.href);
            return (
              <MoreItemLink
                key={tab.href}
                href={tab.href}
                role="menuitem"
                {...headerLinkEvents(tab.href, resetJourney)}
                onClick={(event) => {
                  headerLinkEvents(tab.href, resetJourney).onClick?.();
                  setMoreOpen(false);
                  void event;
                }}
                $isLanding={isLanding}
                $isActive={isSelected}
              >
                {tab.icon === HeadphonesIcon && isSelected ? (
                  <HeadphonesFilledEars size={19} strokeWidth={1.5} />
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
                <span>{t(tab.labelKey)}</span>
              </MoreItemLink>
            );
          })}
        </MoreMenu>
        </>,
        document.body,
      )}

      <Nav aria-label={t('mainNav')}>
        {mobilePrimaryTabs.map((tab) => {
          const isSelected = isHeaderLinkActive(pathname, tab.href);
          return (
            <TabLink
              key={tab.href}
              href={tab.href}
              {...headerLinkEvents(tab.href, resetJourney)}
              $isLanding={isLanding}
              $isSoriMaru={isSoriMaruPage}
              $isActive={isSelected}
            >
              <span style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
                {tab.href === '/hanok' ? (
                  <HanokIcon size={22} />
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
                <span style={{ maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {t(tab.labelKey)}
                </span>
              </span>
            </TabLink>
          );
        })}

        <MoreButton
          ref={moreButtonRef}
          type="button"
          aria-expanded={moreOpen}
          aria-controls="mobile-more-menu"
          aria-haspopup="menu"
          $isLanding={isLanding}
          $isActive={moreOpen || isMoreActive}
          onClick={() => setMoreOpen((prev) => !prev)}
        >
          <span style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
            <HugeiconsIcon
              icon={moreOpen ? Cancel01Icon : Menu01Icon}
              size={19}
              strokeWidth={moreOpen || isMoreActive ? 2.2 : 2}
              aria-hidden="true"
            />
            <span style={{ maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {t('more')}
            </span>
          </span>
        </MoreButton>
      </Nav>
    </>
  );
}
