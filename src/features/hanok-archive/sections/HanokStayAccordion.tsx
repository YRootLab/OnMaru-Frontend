'use client';

import RailNavigation from '@/shared/components/RailNavigation';
import React, { useState, useMemo, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import styled from '@emotion/styled';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { transientProps } from '@/design-system/styled';
import { meok, palette, surface, typographyRole, mq } from '@/design-system/tokens';
import SectionHeader from '@/features/hanok-archive/components/SectionHeader';
import { STAY_TYPE } from '@/features/hanok-archive/types';
import type { Village } from '@/features/hanok-archive/types';
import {
  getStayPage,
  getStayPageCount,
  moveStayPage,
  type StayPageDirection,
} from '@/features/hanok-archive/presentation/stayPagination';
import { HugeiconsIcon } from '@hugeicons/react'
import { Home01Icon, FlameIcon, Coffee01Icon, SparklesIcon, Leaf01Icon, MapPinIcon, ArrowLeft01Icon, ArrowRight01Icon, ExternalLinkIcon, ChevronDownIcon } from '@hugeicons/core-free-icons'

const Section = styled.section`
  position: relative;
`;

const StayHeaderRow = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 28px;
`;

const StayHeaderTitle = styled.div`
  min-width: 0;
  flex: 1 1 auto;

  & > * {
    margin-bottom: 0;
  }
`;

const FilterToolbar = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: start;
  gap: 16px;
  margin-bottom: 24px;

  ${mq.mobile} {
    grid-template-columns: minmax(0, 1fr);
    gap: 6px;
  }
`;

const RegionFilterBar = styled.div`
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding-bottom: 8px;
  scrollbar-width: none;
  &::-webkit-scrollbar {
    display: none;
  }
`;

const ResultCount = styled.span`
  min-height: 32px;
  display: inline-flex;
  align-items: center;
  justify-content: flex-end;
  color: ${meok[500]};
  font-size: ${typographyRole.label.fontSize};
  font-weight: 500;
  white-space: nowrap;

  [data-theme='dark'] & {
    color: ${meok[400]};
  }

  ${mq.mobile} {
    justify-self: end;
  }
`;

const RegionFilterChip = styled.button<{ $active: boolean; $empty?: boolean }>`
  display: inline-flex;
  align-items: baseline;
  gap: 5px;
  background: ${({ $active }) =>
    $active ? palette.juhong[500] : '#ffffff'};
  color: ${({ $active }) => ($active ? '#ffffff' : meok[900])};
  font-size: ${typographyRole.label.fontSize};
  font-weight: ${({ $active }) => ($active ? 500 : 400)};
  padding: 8px 18px;
  border-radius: 9999px;
  border: 1px solid ${({ $active }) => ($active ? 'transparent' : meok[300])};
  cursor: pointer;
  white-space: nowrap;
  opacity: ${({ $active, $empty }) => (!$active && $empty ? 0.45 : 1)};
  transition: all 0.18s ease;

  &:hover {
    background: ${({ $active }) =>
      $active ? palette.juhong[500] : '#f8fafc'};
    opacity: 1;
  }

  [data-theme='dark'] & {
    background: ${({ $active }) =>
      $active ? palette.juhong[500] : surface.dark.card};
    color: ${({ $active }) => ($active ? '#ffffff' : meok[100])};
    border-color: ${({ $active }) => ($active ? 'transparent' : meok[700])};
  }

  [data-theme='dark'] &:hover {
    background: ${({ $active }) =>
      $active ? palette.juhong[500] : 'rgba(255, 255, 255, 0.1)'};
  }
`;

const CarouselShell = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-areas:
    'viewport'
    'pagination';
  row-gap: 14px;
  align-items: center;
`;

const PageViewport = styled.div`
  grid-area: viewport;
  min-width: 0;
  overflow: hidden;
`;

const PaginationControls = styled.div`
  grid-area: pagination;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 44px;
`;

const PageNavigationButton = styled.button`
  position: static;
  width: 38px;
  height: 38px;
  display: inline-grid;
  place-items: center;
  border: 1px solid ${meok[300]};
  border-radius: 9999px;
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  color: ${meok[900]};
  cursor: pointer;
  box-shadow: 0 3px 10px rgba(15, 23, 42, 0.08);
  transition: background-color 0.18s ease, border-color 0.18s ease, opacity 0.18s ease;

  &:hover:not(:disabled) {
    background: #f8fafc;
    border-color: ${meok[400]};
  }

  &:focus-visible {
    outline: 2px solid ${palette.juhong[500]};
    outline-offset: 3px;
  }

  &:disabled {
    cursor: default;
    opacity: 0.28;
  }

  [data-theme='dark'] & {
    background: ${surface.dark.card};
    border-color: ${meok[700]};
    color: ${meok[100]};
  }

  [data-theme='dark'] &:hover:not(:disabled) {
    background: rgba(255, 255, 255, 0.1);
    border-color: ${meok[500]};
  }

  @media (max-width: 768px) {
    width: 44px;
    height: 44px;
    box-shadow: none;
  }
`;

const PageCounter = styled.span`
  min-width: 48px;
  text-align: center;
  color: ${meok[500]};
  font-size: ${typographyRole.label.fontSize};
  font-variant-numeric: tabular-nums;
  font-weight: 500;

  [data-theme='dark'] & {
    color: ${meok[400]};
  }
`;

const AccordionContainer = styled(motion.div)`
  display: flex;
  gap: 14px;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 460px;
  padding: 8px 0;

  @media (max-width: 768px) {
    display: grid;
    grid-template-columns: 1fr;
    align-items: stretch;
    justify-content: flex-start;
    overflow-x: hidden;
    overflow-y: visible;
    min-height: unset;
    padding: 4px 0 8px;
    gap: 10px;
  }
`;

const AccordionPill = styled(motion.div, transientProps)<{ $active: boolean; $bg: string | null }>`
  position: relative;
  height: 440px;
  border-radius: ${({ $active }) => ($active ? '32px' : '9999px')};
  overflow: hidden;
  cursor: pointer;

  ${({ $bg }) =>
    $bg
      ? `background-image: url("${$bg}"); background-size: cover; background-position: center 25%;`
      : 'background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);'}
  user-select: none;
  flex-shrink: 0;

  @media (max-width: 768px) {
    width: 100%;
    height: 64px;
    scroll-snap-align: none;
    border-radius: ${({ $active }) => ($active ? '20px' : '14px')};
    max-width: none;
  }
`;

const PillImageLayer = styled(motion.div, transientProps)<{ $bg: string | null }>`
  position: absolute;
  inset: -1px;
  border-radius: inherit;
  ${({ $bg }) =>
    $bg
      ? `background-image: url("${$bg}"); background-size: cover; background-position: center 25%;`
      : 'background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);'}
  transition: transform 0.6s cubic-bezier(0.25, 0.1, 0.25, 1);

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(
      180deg,
      rgba(0, 0, 0, 0.02) 0%,
      rgba(0, 0, 0, 0.15) 35%,
      rgba(0, 0, 0, 0.72) 70%,
      rgba(0, 0, 0, 0.92) 100%
    );
  }
`;

const CollapsedIconButton = styled(motion.div, transientProps)`
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  display: grid;
  place-items: center;
  color: ${meok[900]};
  z-index: 5;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);

  @media (max-width: 768px) {
    display: none;
  }
`;

const MobileCollapsedRow = styled.div`
  position: absolute;
  inset: 0;
  display: none;
  align-items: center;
  padding: 0 16px;
  gap: 10px;
  z-index: 5;
  color: #ffffff;

  @media (max-width: 768px) {
    display: flex;
  }
`;

const MobileRegionBadge = styled.span`
  font-size: 11px;
  font-weight: 600;
  background: rgba(255, 255, 255, 0.18);
  border: 1px solid rgba(255, 255, 255, 0.28);
  border-radius: 9999px;
  padding: 3px 9px;
  flex-shrink: 0;
  letter-spacing: 0.01em;
`;

const MobileName = styled.span`
  font-size: 14px;
  font-weight: 500;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.5);
  letter-spacing: -0.02em;
`;

const ActiveContentOverlay = styled(motion.div, transientProps)`
  position: absolute;
  bottom: 20px;
  left: 20px;
  right: 20px;
  z-index: 5;
  color: #ffffff;
  display: flex;
  flex-direction: column;
  gap: 10px;

  @media (max-width: 640px) {
    bottom: 16px;
    left: 16px;
    right: 16px;
    gap: 8px;
  }
`;

const ContentHeader = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const TagRow = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const StayTag = styled.span`
  font-size: ${typographyRole.label.fontSize};
  font-weight: 500;
  color: #ffffff;
  background: rgba(0, 0, 0, 0.45);
  backdrop-filter: blur(8px);
  padding: 4px 11px;
  border-radius: 9999px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  letter-spacing: -0.01em;
`;

const StayTitle = styled.h3`
  font-family: var(--font-hanok);
  font-size: ${typographyRole.cardTitle.fontSize};
  font-weight: 500;
  letter-spacing: -0.02em;
  margin: 0;
  line-height: 1.28;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.6);
  color: #ffffff;
  word-break: keep-all;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const StayAddress = styled.div`
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: ${typographyRole.label.fontSize};
  font-weight: 400;
  color: rgba(255, 255, 255, 0.88);
  line-height: 1.4;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.5);
  min-width: 0;
  width: 100%;
`;

const StayAddressText = styled.span`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  word-break: keep-all;
  flex: 1;
  min-width: 0;
`;

const BottomActionRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 4px;

  @media (max-width: 640px) {
    justify-content: stretch;
  }
`;

const ActiveIconButton = styled.div`
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: #ffffff;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  display: grid;
  place-items: center;
  color: ${meok[900]};
  flex-shrink: 0;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
  cursor: pointer;
  transition: transform 0.18s ease;

  &:hover {
    transform: scale(1.06);
  }

  [data-theme='dark'] & {
    background: ${surface.dark.card};
    color: ${meok[100]};
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.45);
  }

  @media (max-width: 640px) {
    display: none;
  }
`;

const ActionGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;

  @media (max-width: 640px) {
    flex: 1;
    gap: 8px;
  }
`;

const DirectBookingBtn = styled.a`
  background: ${palette.juhong[500]};
  color: #ffffff;
  font-size: ${typographyRole.label.fontSize};
  font-weight: 500;
  padding: 8px 15px;
  border-radius: 9999px;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  white-space: nowrap;
  border: none;
  transition: transform 0.18s ease, background 0.18s ease;

  &:hover {
    background: ${palette.juhong[600]};
    color: #ffffff;
    opacity: 1;
    transform: translateY(-1px);
  }

  [data-theme='dark'] & {
    background: ${palette.juhong[500]};
    &:hover {
      background: ${palette.juhong[400]};
    }
  }

  @media (max-width: 640px) {
    flex: 1;
    justify-content: center;
    padding: 8px 10px;
    font-size: 12px;
  }
`;

const DetailActionBtn = styled.button`
  background: rgba(45, 52, 43, 0.78);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: #ffffff;
  font-size: ${typographyRole.label.fontSize};
  font-weight: 500;
  padding: 9px 15px;
  border-radius: 9999px;
  cursor: pointer;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  transition: all 0.18s ease;

  &:hover {
    background: rgba(45, 52, 43, 0.95);
    border-color: rgba(255, 255, 255, 0.3);
    transform: translateY(-1px);
  }

  @media (max-width: 640px) {
    flex: 1;
    justify-content: center;
    padding: 9px 10px;
    font-size: 12px;
  }
`;

function getBookingUrl(item: Village): string {
  if (item.overview) {
    const match = item.overview.match(/https?:\/\/[^\s"']+/i);
    if (match) return match[0];
  }
  return `https://search.naver.com/search.naver?query=${encodeURIComponent(item.name + ' 예약')}`;
}

const EmptyState = styled.div`
  min-height: 240px;
  background: rgba(78, 89, 104, 0.03);
  border-radius: 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 32px 24px;
  text-align: center;

  [data-theme='dark'] & {
    background: rgba(255, 255, 255, 0.04);
  }
`;

const EmptyHeadline = styled.p`
  margin: 0;
  font-size: ${typographyRole.body.fontSize};
  font-weight: 300;
  letter-spacing: -0.02em;
  color: ${meok[900]};
  word-break: keep-all;

  [data-theme='dark'] & {
    color: ${meok[100]};
  }
`;

const EmptyHint = styled.p`
  margin: 0;
  font-size: ${typographyRole.bodySm.fontSize};
  font-weight: 400;
  line-height: 1.7;
  color: ${meok[500]};
  word-break: keep-all;

  [data-theme='dark'] & {
    color: ${meok[400]};
  }
`;

const EmptyAction = styled.button`
  margin-top: 6px;
  padding: 10px 22px;
  border-radius: 9999px;
  background: ${meok[900]};
  color: #ffffff;
  font-family: inherit;
  font-size: ${typographyRole.label.fontSize};
  font-weight: 700;
  cursor: pointer;
  transition: opacity 0.18s ease, transform 0.18s ease;

  &:hover {
    opacity: 0.88;
    transform: translateY(-1px);
  }

  [data-theme='dark'] & {
    background: ${meok[100]};
    color: ${meok[900]};
  }
`;

const FALLBACK_STAYS: Village[] = [
  {
    id: 'stay-1',
    name: '강릉 선교장 열화당 고택',
    region: '강원',
    addr: '강원특별자치도 강릉시 운정길 63',
    lat: 37.7865,
    lng: 128.8872,
    type: STAY_TYPE,
    badges: ['고택숙박', '세계유산', '전통정원'],
    image: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=1200&q=80',
    hasImage: true,
    summary: '300년 사대부 가옥 열화당과 연못 정자 활래정.',
    overview: '300년 된 사대부 가옥에서 하룻밤 묵습니다. 연못 위에 세운 정자 활래정과 사랑채 열화당을 함께 둘러볼 수 있습니다.',
  },
  {
    id: 'stay-2',
    name: '전주 한옥마을 학인당',
    region: '전북',
    addr: '전북특별자치도 전주시 완산구 향교길 45',
    lat: 35.814,
    lng: 127.153,
    type: STAY_TYPE,
    badges: ['민속문화재', '고택숙박', '도심접근'],
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    hasImage: true,
    summary: '1908년에 지은 전주 한옥마을 최고(最古) 고택.',
    overview: '조선 왕실 후손이 1908년에 지은 고택입니다. 100년 넘은 기와지붕 아래 툇마루에서 전통 차를 마시고 온돌방에서 묵습니다.',
  },
  {
    id: 'stay-3',
    name: '안동 지례예술촌 고택',
    region: '경북',
    addr: '경상북도 안동시 임동면 지례예술촌길 427',
    lat: 36.562,
    lng: 128.91,
    type: STAY_TYPE,
    badges: ['산자락', '호수뷰', '고택숙박'],
    image: 'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=1200&q=80',
    hasImage: true,
    summary: '임하호 물안개를 마루에서 바라보는 산자락 고택.',
    overview: '임하호가 내려다보이는 산자락 끝 사대부 고택입니다. 툇마루에 앉으면 아침마다 호수 위로 물안개가 오릅니다.',
  },
  {
    id: 'stay-4',
    name: '경주 락희원 한옥스테이',
    region: '경북',
    addr: '경상북도 경주시 첨성로 81-5',
    lat: 35.834,
    lng: 129.215,
    type: STAY_TYPE,
    badges: ['첨성대근처', '조선시대', '포토스팟'],
    image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80',
    hasImage: true,
    summary: '첨성대와 황리단길을 걸어서 오가는 경주 한옥.',
    overview: '첨성대와 대릉원 돌담길을 걸어서 오갑니다. 전통 기와지붕은 그대로 두고 실내는 현대식으로 고쳤습니다.',
  },
  {
    id: 'stay-5',
    name: '함양 개평마을 일두고택 스테이',
    region: '경남',
    addr: '경상남도 함양군 지곡면 개평길 59-1',
    lat: 35.565,
    lng: 127.767,
    type: STAY_TYPE,
    badges: ['국가지정', '선비마을', '고택숙박'],
    image: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=1200&q=80',
    hasImage: true,
    summary: '조선 오현 정여창의 생가, 돌담과 솔숲의 개평마을.',
    overview: '조선 오현 정여창의 생가입니다. 돌담길과 솔숲이 이어진 개평한옥마을에서 사대부 가옥 구조를 방 안에서 직접 봅니다.',
  },
  {
    id: 'stay-6',
    name: '공주 공주한옥마을 숙박동',
    region: '충남',
    addr: '충청남도 공주시 관광단지길 12',
    lat: 36.462,
    lng: 127.115,
    type: STAY_TYPE,
    badges: ['온돌구들', '전통체험', '공공건축물'],
    image: 'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=1200&q=80',
    hasImage: true,
    summary: '참나무 장작으로 직접 불을 때는 황토 온돌방.',
    overview: '백제의 도읍 공주, 한옥마을 안에 있는 숙박동입니다. 참나무 장작으로 직접 불을 때는 황토 온돌방에서 묵습니다.',
  },
  {
    id: 'stay-7',
    name: '서울 은평한옥마을 일오재',
    region: '서울',
    addr: '서울특별시 은평구 진관길 24-10',
    lat: 37.641,
    lng: 126.942,
    type: STAY_TYPE,
    badges: ['도심접근', '북한산뷰', '신조성마을'],
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    hasImage: true,
    summary: '안방 대청 너머로 북한산 능선이 드는 도심 한옥.',
    overview: '은평한옥마을 한가운데 자리한 독채 한옥입니다. 안방 대청 너머로 북한산 능선이 그대로 들어옵니다.',
  },
];











const REGION_ORDER = [
  '서울',
  '부산',
  '대구',
  '인천',
  '광주',
  '대전',
  '울산',
  '세종',
  '경기',
  '강원',
  '충북',
  '충남',
  '전북',
  '전남',
  '경북',
  '경남',
  '제주',
];

const ICONS = [
  <HugeiconsIcon icon={Home01Icon} size={20} strokeWidth={2} key="home" />,
  <HugeiconsIcon icon={FlameIcon} size={20} strokeWidth={2} key="flame" />,
  <HugeiconsIcon icon={Leaf01Icon} size={20} strokeWidth={2} key="trees" />,
  <HugeiconsIcon icon={Coffee01Icon} size={20} strokeWidth={2} key="coffee" />,
  <HugeiconsIcon icon={SparklesIcon} size={20} strokeWidth={2} key="sparkles" />,
  <HugeiconsIcon icon={Leaf01Icon} size={20} strokeWidth={2} key="leaf" />,
  <HugeiconsIcon icon={MapPinIcon} size={20} strokeWidth={2} key="mountain" />,
];

const pageVariants = {
  enter: (direction: StayPageDirection) => ({ x: direction * 72, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (direction: StayPageDirection) => ({ x: direction * -72, opacity: 0 }),
};

const reducedPageVariants = {
  enter: { x: 0, opacity: 0 },
  center: { x: 0, opacity: 1 },
  exit: { x: 0, opacity: 0 },
};

interface HanokStayAccordionProps {
  villages: Village[];
  onSelectVillage?: (v: Village) => void;
  onSelectStay?: (stay: Village) => void;
}

export default function HanokStayAccordion({
  villages,
  onSelectVillage,
  onSelectStay,
}: HanokStayAccordionProps) {
  const tStay = useTranslations('hanok.stay');
  const tCommon = useTranslations('hanok.common');
  const tRegionDisplay = useTranslations('hanok.regionDisplay');
  const reduceMotion = useReducedMotion();
  const [selectedRegion, setSelectedRegion] = useState('전체');

  const getRegionDisplay = (reg: string) => {
    if (reg === '전체') return tCommon('regionAll');
    return tRegionDisplay.has(reg as any) ? tRegionDisplay(reg as any) : reg;
  };
  const [activeIndex, setActiveIndex] = useState(0);
  const [page, setPage] = useState(0);
  const [pageDirection, setPageDirection] = useState<StayPageDirection>(1);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 767px)');
    setIsMobile(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  const allStays = useMemo(() => {









    const fetched = villages.filter((v) => v.type === STAY_TYPE);
    if (fetched.length >= 3) return fetched;
    return FALLBACK_STAYS;
  }, [villages]);







  const regionTabs = useMemo(() => {
    const present = REGION_ORDER.filter((region) =>
      allStays.some((stay) => stay.region.includes(region)),
    );
    return ['전체', ...present];
  }, [allStays]);

  const regionFilteredStays = useMemo(() => {
    if (selectedRegion === '전체') return allStays;
    return allStays.filter((s) => s.region.includes(selectedRegion));
  }, [allStays, selectedRegion]);


  const countByRegion = useMemo(() => {
    const counts: Record<string, number> = { 전체: allStays.length };
    for (const tab of regionTabs) {
      if (tab === '전체') continue;
      counts[tab] = allStays.filter((s) => s.region.includes(tab)).length;
    }
    return counts;
  }, [allStays, regionTabs]);

  const maxPages = getStayPageCount(regionFilteredStays.length);
  const currentBatch = useMemo(
    () => getStayPage(regionFilteredStays, page),
    [regionFilteredStays, page],
  );
  const resultCountLabel = selectedRegion === '전체'
    ? tStay('resultCountAll', { count: allStays.length })
    : tStay('resultCountRegion', {
        region: getRegionDisplay(selectedRegion),
        count: regionFilteredStays.length,
      });

  const handleRegionSelect = (reg: string) => {
    setSelectedRegion(reg);
    setPageDirection(1);
    setPage(0);
    setActiveIndex(0);
  };

  const handlePageChange = (direction: StayPageDirection) => {
    const nextPage = moveStayPage(page, direction, maxPages);
    if (nextPage === page) return;

    setPageDirection(direction);
    setPage(nextPage);
    setActiveIndex(0);
  };

  return (
    <Section id="hanok-stays" aria-labelledby="stay-heading">
      <StayHeaderRow>
        <StayHeaderTitle>
          <SectionHeader id="stay-heading" title={tStay('sectionTitle')} />
        </StayHeaderTitle>
        <ResultCount role="status" aria-live="polite">
          {resultCountLabel}
        </ResultCount>
      </StayHeaderRow>

      <FilterToolbar>
        <RailNavigation label={tStay('regionFilterAriaLabel')} compact>
          <RegionFilterBar data-rail-viewport aria-label={tStay('regionFilterAriaLabel')}>
            {regionTabs.map((reg) => {
              const count = countByRegion[reg] ?? 0;
              const isActive = selectedRegion === reg;
              const regLabel = getRegionDisplay(reg);
              return (
                <RegionFilterChip
                  key={reg}
                  $active={isActive}
                  $empty={count === 0}
                  onClick={() => handleRegionSelect(reg)}
                  aria-label={tStay('regionChipAriaLabel', { region: regLabel, count })}
                  aria-pressed={isActive}
                >
                  {regLabel}
                </RegionFilterChip>
              );
            })}
          </RegionFilterBar>
        </RailNavigation>
      </FilterToolbar>

      {currentBatch.length > 0 ? (
        <CarouselShell>
          <PageViewport>
            <AnimatePresence initial={false} mode="wait" custom={pageDirection}>
              <AccordionContainer
                key={`${selectedRegion}-${page}`}
                custom={pageDirection}
                variants={reduceMotion ? reducedPageVariants : pageVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={reduceMotion
                  ? { duration: 0.12 }
                  : { duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              >
            {currentBatch.map((item, idx) => {
              const isActive = idx === activeIndex;
              const icon = ICONS[idx % ICONS.length];

              return (
                <AccordionPill
                  key={item.id}
                  $active={isActive}
                  $bg={item.hasImage ? item.image : null}
                  onClick={() => setActiveIndex(idx)}
                  initial={false}
                  animate={isMobile
                    ? { height: isActive ? 280 : 64 }
                    : { flex: isActive ? 3.5 : 0.6 }}
                  transition={{ type: 'spring', stiffness: 350, damping: 32 }}
                  whileHover={{ scale: isActive ? 1 : 1.03 }}
                >
                  <PillImageLayer
                    key={item.id}
                    $bg={item.hasImage ? item.image : null}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.35, ease: 'easeOut' }}
                  />

                  {!isActive && (
                    <CollapsedIconButton>
                      <HugeiconsIcon icon={Home01Icon} size={20} strokeWidth={2} />
                    </CollapsedIconButton>
                  )}

                  {!isActive && (
                    <MobileCollapsedRow>
                      <MobileRegionBadge>{item.region}</MobileRegionBadge>
                      <MobileName>{item.name}</MobileName>
                      <HugeiconsIcon icon={ChevronDownIcon} size={15} strokeWidth={2} style={{ flexShrink: 0, opacity: 0.7 }} />
                    </MobileCollapsedRow>
                  )}

                  <AnimatePresence>
                    {isActive && (
                      <ActiveContentOverlay
                        initial={isMobile ? { opacity: 0 } : { opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={isMobile ? { opacity: 0 } : { opacity: 0, y: 8 }}
                        transition={isMobile ? { duration: 0.08 } : { duration: 0.22 }}
                      >
                        <ContentHeader>
                          <TagRow>
                            <StayTag>{item.region}</StayTag>
                          </TagRow>
                          <StayTitle>{item.name}</StayTitle>
                          <StayAddress>
                            <HugeiconsIcon icon={MapPinIcon} size={13} strokeWidth={2} style={{ flexShrink: 0 }} />
                            <StayAddressText>{item.addr}</StayAddressText>
                          </StayAddress>
                        </ContentHeader>

                        <BottomActionRow>
                          <ActiveIconButton
                            aria-label={tStay('hanokStayAriaLabel')}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (onSelectStay) onSelectStay(item);
                              else if (onSelectVillage) onSelectVillage(item);
                            }}
                          >
                            <HugeiconsIcon icon={Home01Icon} size={20} strokeWidth={2} />
                          </ActiveIconButton>

                          <ActionGroup>
                            <DirectBookingBtn
                              href={getBookingUrl(item)}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                            >
                              {tStay('checkBooking')} <HugeiconsIcon icon={ExternalLinkIcon} size={13} strokeWidth={2} />
                            </DirectBookingBtn>
                            {(onSelectStay || onSelectVillage) && (
                              <DetailActionBtn
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (onSelectStay) onSelectStay(item);
                                  else if (onSelectVillage) onSelectVillage(item);
                                }}
                              >
                                {tStay('stayDetail')} <HugeiconsIcon icon={ArrowRight01Icon} size={13} strokeWidth={2} />
                              </DetailActionBtn>
                            )}
                          </ActionGroup>
                        </BottomActionRow>
                      </ActiveContentOverlay>
                    )}
                  </AnimatePresence>
                </AccordionPill>
              );
            })}
              </AccordionContainer>
            </AnimatePresence>
          </PageViewport>

          <PaginationControls data-testid="stay-pagination-controls">
            <PageNavigationButton
              type="button"
              aria-label={tStay('prevPage')}
              disabled={page === 0}
              onClick={() => handlePageChange(-1)}
            >
              <HugeiconsIcon icon={ArrowLeft01Icon} size={18} strokeWidth={2} />
            </PageNavigationButton>

            <PageCounter data-testid="stay-page-counter" aria-label={tStay('pageCounter')}>
              {page + 1} / {maxPages}
            </PageCounter>

            <PageNavigationButton
              type="button"
              aria-label={tStay('nextPage')}
              disabled={page === maxPages - 1}
              onClick={() => handlePageChange(1)}
            >
              <HugeiconsIcon icon={ArrowRight01Icon} size={18} strokeWidth={2} />
            </PageNavigationButton>
          </PaginationControls>
        </CarouselShell>
      ) : (
        <EmptyState role="status" aria-live="polite">
          {selectedRegion === '전체' ? (
            <>
              <EmptyHeadline>{tStay('emptyAllTitle')}</EmptyHeadline>
              <EmptyHint>{tStay('emptyAllHint')}</EmptyHint>
            </>
          ) : (
            <>
              <EmptyHeadline>{tStay('emptyRegionTitle', { region: getRegionDisplay(selectedRegion) })}</EmptyHeadline>
              <EmptyHint style={{ whiteSpace: 'pre-line' }}>
                {tStay('emptyRegionHint')}
              </EmptyHint>
              <EmptyAction type="button" onClick={() => handleRegionSelect('전체')}>
                {tStay('viewAllStays', { count: allStays.length })}
              </EmptyAction>
            </>
          )}
        </EmptyState>
      )}
    </Section>
  );
}
