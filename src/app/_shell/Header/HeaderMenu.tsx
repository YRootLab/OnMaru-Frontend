import React, { useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import styled from '@emotion/styled';
import { motion, AnimatePresence } from 'framer-motion';
import { HugeiconsIcon } from '@hugeicons/react';
import { Cancel01Icon, Menu01Icon } from '@hugeicons/core-free-icons';
import { Link } from '@/i18n/navigation';
import { transientProps } from '@/design-system/styled';
import { meok } from '@/design-system/tokens';
import { menuLinks } from './headerNavigation';

interface LandingProps {
  $isLanding?: boolean;
  $isScrolled?: boolean;
}

const MobileMenuWrapper = styled.div`
  position: relative;
  z-index: 1;
  display: none;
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

export function useHeaderMenu() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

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

  return {
    mobileMenuRef,
    isMobileMenuOpen,
    close: () => setIsMobileMenuOpen(false),
    toggle: () => setIsMobileMenuOpen(previous => !previous),
  };
}

interface HeaderMenuProps {
  menu: ReturnType<typeof useHeaderMenu>;
  usesDarkSurface: boolean;
  isScrolled: boolean;
  resetJourney: () => void;
  accountHref: string;
  account: ReactNode;
}

export function HeaderMenu({ menu, usesDarkSurface, isScrolled, resetJourney, accountHref, account }: HeaderMenuProps) {
  const t = useTranslations('nav');
  const { mobileMenuRef, isMobileMenuOpen, close, toggle } = menu;
  return (
    <MobileMenuWrapper ref={mobileMenuRef}>
      <MobileMenuButton
        type="button"
        $isLanding={usesDarkSurface}
        aria-label={t('menu')}
        aria-expanded={isMobileMenuOpen}
        aria-controls="mobile-navigation"
        onClick={toggle}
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
            {menuLinks.map(({ href, labelKey, icon }) => (
              <MobileMenuLink
                key={href}
                href={href}
                $isLanding={usesDarkSurface}
                onClick={() => {
                  close();
                  if (href === '/') resetJourney();
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <HugeiconsIcon icon={icon} size={15} /> {t(labelKey)}
                </span>
              </MobileMenuLink>
            ))}
            <MobileMenuLink href={accountHref} $isLanding={usesDarkSurface} onClick={close}>
              {account}
            </MobileMenuLink>
          </MobileMenuPanel>
        )}
      </AnimatePresence>
    </MobileMenuWrapper>
  );
}
