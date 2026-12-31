'use client';

import { useExploreCopy } from '@/i18n/useExploreCopy';
import { useRouter } from '@/i18n/navigation';
import Image from 'next/image';
import styled from '@emotion/styled';
import { motion } from 'framer-motion';
import { HugeiconsIcon } from '@hugeicons/react';
import { Award01Icon, Bookmark01Icon, Film01Icon, HeadphonesIcon, Home01Icon, MapIcon, Route01Icon, UserIcon } from '@hugeicons/core-free-icons';
import { HanokIcon } from './HanokIcon'
import { transientProps } from '@/design-system/styled';
import { useMapStore } from '@/features/map/hooks/useMapStore';
import { useJourneyStore } from '@/features/journey-curator/public/saved';
import { meok, ringShadow } from '@/design-system/tokens';
import { RAIL_ENTER_DELAY_S, RAIL_ENTER_DURATION_S, ENTRANCE_EASE } from '@/shared/navigation/mapEntranceTiming';
import { useMapEntranceStore } from '@/shared/navigation/mapEntranceState';

import { useAuth } from '@/features/auth';
import { OniAvatar } from '@/features/profile/OniAvatar';

export const RAIL_WIDTH = 68;
export const RAIL_INSET = 14;
const ONMARU_LOGO_SRC = '/logo.png';



const RailContainer = styled(motion.aside, transientProps)`
  position: absolute;
  top: ${RAIL_INSET}px;
  bottom: ${RAIL_INSET}px;
  left: ${RAIL_INSET}px;
  width: ${RAIL_WIDTH}px;
  z-index: 25;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 10px 0;
  gap: 2px;
  border-radius: var(--radius-2xl);
  user-select: none;

  background: rgba(255, 255, 255, 0.82);
  backdrop-filter: blur(16px) saturate(160%);
  -webkit-backdrop-filter: blur(16px) saturate(160%);
  border: 1px solid rgba(0, 0, 0, 0.06);
  box-shadow: ${ringShadow.light.card};
  transition: background-color 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;

  [data-theme='dark'] & {
    background: rgba(21, 21, 21, 0.88);
    border: 1px solid rgba(255, 255, 255, 0.12);
    box-shadow: ${ringShadow.dark.card};
  }

  @media print, (max-width: 1023px) {
    display: none;
  }
`;


const LogoArea = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  width: 100%;
  padding: 4px 0 2px;
  cursor: pointer;
  transition: transform 0.15s ease;

  &:hover {
    transform: scale(1.05);
  }

  &:focus-visible {
    outline: 2px solid var(--color-action-secondary);
    outline-offset: 2px;
    border-radius: var(--radius-md);
  }
`;

const LogoDivider = styled.div`
  width: 28px;
  height: 1px;
  background: rgba(0, 0, 0, 0.08);
  margin: 4px 0 6px;

  [data-theme='dark'] & {
    background: rgba(255, 255, 255, 0.12);
  }
`;

const NavList = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  gap: 4px;
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  scrollbar-width: none;
`;


const NavItemBtn = styled.button<{ $active: boolean }>`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 58px;
  padding: 6px 2px 5px;
  border: none;
  outline: none;
  border-radius: var(--radius-md);
  cursor: pointer;
  gap: 3px;
  background: ${({ $active }) => ($active ? 'rgba(0, 0, 0, 0.07)' : 'transparent')};
  color: ${({ $active }) => ($active ? meok[900] : meok[500])};
  transition:
    background-color 180ms cubic-bezier(0.16, 1, 0.3, 1),
    color 180ms cubic-bezier(0.16, 1, 0.3, 1),
    transform 150ms cubic-bezier(0.16, 1, 0.3, 1);

  &:hover {
    background: ${({ $active }) => ($active ? 'rgba(0, 0, 0, 0.07)' : 'rgba(0, 0, 0, 0.045)')};
    color: ${({ $active }) => ($active ? meok[900] : meok[900])};
  }

  &:active {
    transform: scale(0.92);
  }

  &:focus-visible {
    outline: 2px solid var(--color-action-primary, #FF5500);
    outline-offset: 2px;
  }

  [data-theme='dark'] & {
    background: ${({ $active }) => ($active ? 'rgba(255, 255, 255, 0.10)' : 'transparent')};
    color: ${({ $active }) => ($active ? '#ffffff' : meok[400])};

    &:hover {
      background: ${({ $active }) => ($active ? 'rgba(255, 255, 255, 0.10)' : 'rgba(255, 255, 255, 0.08)')};
      color: ${({ $active }) => ($active ? '#ffffff' : '#ffffff')};
    }
  }
`;

const NavItemIcon = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
`;

const NavItemLabel = styled.span`
  font-size: 10px;
  font-weight: 500;
  line-height: 1.1;
  letter-spacing: -0.03em;
  text-align: center;
  white-space: nowrap;
`;

const BottomArea = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  gap: 2px;
  padding-bottom: 2px;
`;

const Divider = styled.div`
  width: 24px;
  height: 1px;
  background: rgba(0, 0, 0, 0.08);
  margin: 6px 0;

  [data-theme='dark'] & {
    background: rgba(255, 255, 255, 0.12);
  }
`;


export default function MapNavRail({ page = 'map' }: { page?: 'map' | 'planner' }) {
  const copy = useExploreCopy();
  const router = useRouter();
  const { user, isLoggedIn } = useAuth();
  const mode = useMapStore((s) => s.mode);
  const setMode = useMapStore((s) => s.setMode);
  const category = useMapStore((s) => s.category);
  const setCategory = useMapStore((s) => s.setCategory);
  const panelOpen = useMapStore((s) => s.panelOpen);
  const setPanelOpen = useMapStore((s) => s.setPanelOpen);

  const resetJourney = useJourneyStore((s) => s.resetJourney);

  const handleGoHome = () => {
    resetJourney();
    router.push('/');
  };

  const handleSelectInfoMap = () => {
    setMode('info');
    setCategory(null);
    if (!panelOpen) setPanelOpen(true);
    if (page !== 'map') router.push('/map');
  };


  const handleSelectSaved = () => {
    setMode('info');
    setCategory('bookmark');
    if (!panelOpen) setPanelOpen(true);
    if (page !== 'map') router.push('/map');
  };

  const isMapActive = page === 'map' && mode === 'info' && category !== 'bookmark';
  const isRouteEntrance = useMapEntranceStore((s) => s.isRouteEntrance) && page === 'map';

  return (
    <RailContainer
      role="navigation"
      aria-label="온마루 메인 카테고리 네비게이션"
      initial={isRouteEntrance ? { x: '-100%', opacity: 0 } : false}
      animate={{ x: 0, opacity: 1 }}
      transition={
        isRouteEntrance
          ? { duration: RAIL_ENTER_DURATION_S, delay: RAIL_ENTER_DELAY_S, ease: ENTRANCE_EASE }
          : { duration: 0 }
      }
    >
      {}
      <LogoArea
        role="button"
        tabIndex={0}
        onClick={handleGoHome}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleGoHome();
          }
        }}
        aria-label="온마루 메인 홈으로 이동"
        title="온마루 메인 홈으로 이동"
      >
        <Image
          src={ONMARU_LOGO_SRC}
          alt="온마루 로고"
          width={28}
          height={28}
          style={{ objectFit: 'contain', borderRadius: '7px' }}
          priority
        />

      </LogoArea>

      <LogoDivider />

      {}
      <NavList>
        <NavItemBtn
          type="button"
          $active={false}
          onClick={() => router.push('/sorimaru')}
          aria-label={(copy('Audio'))}
          title={(copy('Audio'))}
        >
          <NavItemIcon>
            <HugeiconsIcon icon={HeadphonesIcon} size={19} strokeWidth={2} />
          </NavItemIcon>
          <NavItemLabel>{(copy('Audio'))}</NavItemLabel>
        </NavItemBtn>

        <NavItemBtn
          type="button"
          $active={false}
          onClick={() => router.push('/hanok')}
          aria-label={(copy('HanokLabel'))}
          title={(copy('HanokLabel'))}
        >
          <NavItemIcon>
            <HanokIcon size={22} />
          </NavItemIcon>
          <NavItemLabel>{(copy('HanokLabel'))}</NavItemLabel>
        </NavItemBtn>

        <NavItemBtn
          type="button"
          $active={false}
          onClick={handleGoHome}
          aria-label="AI홈마루로 이동"
          title={(copy('Home'))}
        >
          <NavItemIcon>
            <HugeiconsIcon icon={Home01Icon} size={19} strokeWidth={2} />
          </NavItemIcon>
          <NavItemLabel>{(copy('Home'))}</NavItemLabel>
        </NavItemBtn>

        <NavItemBtn
          type="button"
          $active={isMapActive}
          onClick={handleSelectInfoMap}
          aria-label={(copy('Map'))}
          title={(copy('Map'))}
        >
          <NavItemIcon>
            <HugeiconsIcon icon={MapIcon} size={19} strokeWidth={2} />
          </NavItemIcon>
          <NavItemLabel>{(copy('Map'))}</NavItemLabel>
        </NavItemBtn>

        <NavItemBtn
          type="button"
          $active={false}
          onClick={() => router.push('/discover')}
          aria-label={(copy('KCulture'))}
          title={(copy('KCulture'))}
        >
          <NavItemIcon>
            <HugeiconsIcon icon={Film01Icon} size={19} strokeWidth={2} />
          </NavItemIcon>
          <NavItemLabel>{(copy('KCulture'))}</NavItemLabel>
        </NavItemBtn>

        <NavItemBtn
          type="button"
          $active={false}
          onClick={() => router.push('/stamps')}
          aria-label={(copy('Stamps'))}
          title={(copy('Stamps'))}
        >
          <NavItemIcon>
            <HugeiconsIcon icon={Award01Icon} size={19} strokeWidth={2} />
          </NavItemIcon>
          <NavItemLabel>{(copy('Stamps'))}</NavItemLabel>
        </NavItemBtn>

        <NavItemBtn
          type="button"
          $active={page === 'planner'}
          onClick={() => router.push('/planner')}
          aria-label={(copy('TripPlanner'))}
          title={(copy('TripPlanner'))}
        >
          <NavItemIcon>
            <HugeiconsIcon icon={Route01Icon} size={19} strokeWidth={2} />
          </NavItemIcon>
          <NavItemLabel>{(copy('TripPlanner'))}</NavItemLabel>
        </NavItemBtn>
      </NavList>

      {/* 하단 개인화 영역 */}
      <BottomArea>
        <Divider />
        <NavItemBtn
          type="button"
          $active={page === 'map' && mode === 'info' && category === 'bookmark'}
          onClick={handleSelectSaved}
          aria-label={(copy('Saved'))}
          title={(copy('Saved'))}
        >
          <NavItemIcon>
            <HugeiconsIcon icon={Bookmark01Icon} size={19} strokeWidth={2} />
          </NavItemIcon>
          <NavItemLabel>{(copy('Saved'))}</NavItemLabel>
        </NavItemBtn>

        <NavItemBtn
          type="button"
          $active={false}
          onClick={() => router.push(isLoggedIn ? '/mypage' : '/auth/login')}
          aria-label={isLoggedIn ? '마이페이지' : (copy('LogIn'))}
          title={isLoggedIn ? (user?.displayName ?? '마이페이지') : (copy('LogIn'))}
        >
          <NavItemIcon>
            {isLoggedIn ? (
              <OniAvatar characterId={user?.characterId} backgroundId={user?.backgroundId} size={24} />
            ) : (
              <HugeiconsIcon icon={UserIcon} size={19} strokeWidth={2} />
            )}
          </NavItemIcon>
          <NavItemLabel style={{ maxWidth: '100%', overflowX: 'clip', textOverflow: 'ellipsis' }}>{isLoggedIn ? (user?.displayName || (copy('Profile'))) : (copy('Profile'))}</NavItemLabel>
        </NavItemBtn>
      </BottomArea>
    </RailContainer>
  );
}
