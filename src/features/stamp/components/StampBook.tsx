'use client';

import { useState } from 'react';
import Image from 'next/image';
import styled from '@emotion/styled';
import { HugeiconsIcon } from '@hugeicons/react';
import { RefreshCwIcon } from '@hugeicons/core-free-icons';
import { Link } from '@/i18n/navigation';
import { useAuth } from '@/features/auth/hooks/useAuth';
import OniSearchEmpty from '@/shared/components/OniSearchEmpty/OniSearchEmpty';
import { useStampStore } from '../presentation/useStampStore';
import { useStampSession } from '../presentation/useStampSession';
import { useStampRewards } from '../presentation/useStampRewards';
import { useStampRanking } from '../presentation/useStampRanking';
import { mergeStampCatalog, resolveStampBookViewState } from '../domain/stampRules';
import type { StampCatalogResponse, StampCollectionView, StampDef, StampRewardProgress } from '../domain/models';
import { StampSkeleton } from './StampBookSkeleton';
import { getStampDisplayOrder, STAMP_CODES } from '../presentation/stampArtwork';
import { getRegionGoalDescription } from '../presentation/regionGoalCopy';
import { StampRewardDialog } from './StampRewardDialog';
import StampLeaderboard from './StampLeaderboard';
import StampCard from './StampCard';
import StampSealAnimation from './StampSealAnimation';
import { StampGuestLoginDialog } from './StampGuestLoginDialog';

const GREEN = '#008747';
const BRIGHT_GREEN = '#03ca60';
const TEXT = '#18262e';
const TEXT_SUBTLE = '#50616a';
const DIVIDER = '#e4e9e8';

const Root = styled.main`
  width: 100%;
  min-height: 100dvh;
  overflow-x: clip;
  background: #ffffff;
  color: ${TEXT};
  font-family: var(--font-ui);
  .stamp-card-skeleton {
    width: 100%;
    min-height: 176px;
    padding-top: 9px;
    display: grid;
    align-content: start;
    justify-items: center;
    gap: 12px;
  }

  @media (max-width: 900px) {
    .stamp-card-skeleton { min-height: 116px; padding-top: 0; gap: 4px; }
    [data-stamp-nav] { height: 58px; }
    [data-stamp-nav-inner] { gap: 0; padding: 0 16px; }
    [data-stamp-nav-links] { display: flex; flex: 1; justify-content: center; }
    [data-stamp-nav-links] > :not(:first-child), [data-stamp-profile] { display: none; }
    [data-stamp-nav-links] > :first-child { min-width: 0; padding: 0 6px; }
    [data-stamp-activity] { display: inline-flex; min-width: 0; padding: 0 12px; }
    [data-stamp-layout] {
      min-height: 0;
      grid-template-columns: minmax(0, 1fr);
      row-gap: 8px;
      padding: 16px 16px 40px;
    }
    [data-stamp-sidebar], [data-stamp-main] { display: contents; }
    [data-stamp-intro] {
      grid-row: 1;
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      align-items: baseline;
      gap: 8px;
    }
    h1 { font-size: 26px; }
    [data-stamp-subtitle], [data-stamp-goal], [data-stamp-gift-detail], [data-stamp-divider] { display: none; }
    [data-stamp-count] { min-height: 44px; margin: 0; gap: 4px; align-self: center; align-items: center; white-space: nowrap; }
    [data-stamp-count] > * { font-size: 15px; color: #008747; }
    [data-stamp-count] > :last-child:not(:first-child) { margin-left: 5px; }
    [data-stamp-segments] { grid-column: 1 / -1; margin: 4px 0 10px; }
    [data-stamp-segments] > * { height: 5px; }
    [data-stamp-hero] { grid-row: 2; min-height: 163px; aspect-ratio: 358 / 163; border-radius: 17px; }
    [data-stamp-hero-oni] { right: -8px; bottom: -5px; width: min(48%, 280px); opacity: 1; }
    [data-stamp-hero-copy] { width: 68%; padding: 16px 0 16px 15px; }
    [data-stamp-hero-copy] h2 { font-size: 21px; }
    [data-stamp-hero-copy] p { font-size: 14px; line-height: 21px; }
    [data-stamp-hero-copy] [data-stamp-hero-desktop] { display: none; }
    [data-stamp-hero-copy] [data-stamp-hero-mobile] { display: inline; }
    [data-stamp-hero-copy] button { width: 164px; height: 45px; margin-top: 16px; font-size: 15px; }
    [data-stamp-gift] { grid-row: 3; min-height: 64px; margin: 0; padding: 8px 16px; }
    [data-stamp-gift] strong { font-size: 15px; line-height: 22px; }
    [data-stamp-gift] img { top: 2px; right: 12px; }
    [data-stamp-gift] [data-stamp-gift-track] { margin-top: 8px; }
    [data-stamp-collection] { grid-row: 4; }
    [data-stamp-collection] header { margin: 4px 0 0; padding: 0; border-bottom: 0; }
    [data-stamp-collection] h2 { font-size: 20px; }
    [data-stamp-grid] { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px 0; padding-top: 8px; }
    [data-stamp-condition] { grid-row: 5; margin-top: 7px; }
  }

  @media (max-width: 560px) {
    [data-stamp-grid] { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
`;

const TopNav = styled.nav`
  position: sticky;
  top: 0;
  z-index: 30;
  width: 100%;
  height: 64px;
  border-bottom: 1px solid ${DIVIDER};
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(14px);
`;

const NavInner = styled.div`
  width: min(100%, 1320px);
  height: 100%;
  margin: 0 auto;
  padding: 0 22px;
  display: flex;
  align-items: center;
  gap: 34px;
`;

const BrandLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: ${TEXT};
  font-size: 18px;
  font-weight: 700;
  text-decoration: none;
  white-space: nowrap;
`;

const BrandMark = styled(Image)`
  width: 54px;
  height: 54px;
  object-fit: contain;
`;

const NavLinks = styled.div`
  height: 100%;
  display: flex;
  align-items: stretch;
  gap: 2px;

  @media (max-width: 720px) {
    display: none;
  }
`;

const NavLink = styled(Link)`
  position: relative;
  min-width: 100px;
  padding: 0 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: ${GREEN};
  font-size: 15px;
  font-weight: 700;
  text-decoration: none;

  &::after {
    content: '';
    position: absolute;
    right: 14px;
    bottom: 0;
    left: 14px;
    height: 0;
    background: ${BRIGHT_GREEN};
  }

  &[aria-current='page']::after { height: 4px; }

  &:hover {
    background: #f8f8f7;
  }
`;

const NavActions = styled.div`
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 52px;
`;

const ActivityLink = styled(Link)`
  min-width: 110px;
  height: 44px;
  padding: 0 18px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  background: #eaf7ef;
  color: ${GREEN};
  font-size: 15px;
  font-weight: 700;
  text-decoration: none;

  @media (max-width: 720px) {
    display: none;
  }
`;

const ProfileLink = styled(Link)`
  position: relative;
  width: 42px;
  height: 42px;
  flex: 0 0 42px;
`;

const Layout = styled.div`
  width: min(100%, 1320px);
  min-height: 876px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: minmax(340px, 444px) minmax(0, 876px);

  @media (max-width: 1120px) {
    grid-template-columns: 1fr;
  }
`;

const Sidebar = styled.aside`
  min-width: 0;
  padding: 47px 36px 48px;
  border-right: 1px solid ${DIVIDER};

  @media (max-width: 1120px) {
    padding: 40px clamp(20px, 5vw, 48px);
    border-right: 0;
    border-bottom: 1px solid ${DIVIDER};
  }
`;

const Title = styled.h1`
  margin: 0;
  color: ${TEXT};
  font-size: clamp(30px, 3vw, 34px);
  font-weight: 700;
  line-height: 1.44;
  letter-spacing: -0.03em;
`;

const Subtitle = styled.p`
  margin: 4px 0 0;
  color: ${TEXT_SUBTLE};
  font-size: 17px;
  font-weight: 500;
  line-height: 25px;
  letter-spacing: -0.03em;
`;

const CountRow = styled.div`
  margin-top: 48px;
  min-height: 56px;
  display: flex;
  align-items: baseline;
  gap: 14px;
`;

const Count = styled.strong`
  color: ${GREEN};
  font-size: 52px;
  line-height: 1;
  letter-spacing: -0.03em;
`;

const CountTotal = styled.span`
  color: ${TEXT_SUBTLE};
  font-size: 21px;
  font-weight: 700;
`;

const ProgressPercent = styled.span`
  margin-left: auto;
  color: ${GREEN};
  font-size: 16px;
  font-weight: 700;
`;

const ProgressSegments = styled.div`
  margin-top: 26px;
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 5px;
`;

const ProgressSegment = styled.span<{ $active: boolean }>`
  height: 8px;
  border-radius: 4px;
  background: ${({ $active }) => ($active ? BRIGHT_GREEN : DIVIDER)};
`;

const SidebarSectionTitle = styled.h2`
  margin: 23px 0 0;
  color: ${TEXT};
  font-size: 21px;
  font-weight: 700;
  line-height: 30px;
  letter-spacing: -0.03em;
`;

const GoalRow = styled.div`
  margin-top: 15px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
`;

const GoalName = styled.strong`
  color: ${TEXT};
  font-size: 18px;
  line-height: 26px;
`;

const GoalProgress = styled.strong`
  color: ${GREEN};
  font-size: 16px;
  line-height: 23px;
  white-space: nowrap;
`;

const GoalDescription = styled.p`
  margin: 11px 0 0;
  min-height: 46px;
  color: ${TEXT_SUBTLE};
  font-size: 16px;
  font-weight: 500;
  line-height: 23px;
  letter-spacing: -0.03em;
  white-space: pre-line;
`;

const SidebarDivider = styled.div`
  height: 1px;
  margin-top: 84px;
  background: ${DIVIDER};

  @media (max-width: 1120px) {
    margin-top: 36px;
  }
`;

const GiftCard = styled.button`
  position: relative;
  min-height: 190px;
  width: 100%;
  border: 0;
  font: inherit;
  text-align: left;
  cursor: pointer;
  margin-top: 27px;
  padding: 18px 16px;
  display: block;
  overflow: hidden;
  border-radius: 14px;
  background: #edf8f1;
  color: ${TEXT};
  text-decoration: none;
`;

const GiftLead = styled.strong`
  display: block;
  padding-right: 70px;
  color: ${GREEN};
  font-size: 20px;
  line-height: 29px;
`;

const GiftProgressTrack = styled.span<{ $ratio: number }>`
  position: relative;
  display: block;
  width: calc(100% - 78px);
  height: 6px;
  margin-top: 17px;
  overflow: hidden;
  border-radius: 3px;
  background: #cadfd3;

  &::after {
    content: '';
    position: absolute;
    inset: 0 auto 0 0;
    width: ${({ $ratio }) => $ratio * 100}%;
    border-radius: inherit;
    background: ${GREEN};
  }
`;

const GiftOni = styled(Image)`
  position: absolute;
  top: 8px;
  right: 24px;
  width: 60px;
  height: 60px;
  object-fit: contain;
`;

const GiftPrimary = styled.strong`
  display: block;
  margin-top: 16px;
  font-size: 17px;
  line-height: 25px;
`;

const GiftSecondary = styled.span`
  display: block;
  margin-top: 14px;
  color: ${TEXT_SUBTLE};
  font-size: 15px;
  line-height: 22px;
`;

const ConditionButton = styled.button`
  width: 100%;
  min-height: 52px;
  margin-top: 35px;
  border: 0;
  border-radius: 13px;
  background: ${BRIGHT_GREEN};
  color: ${TEXT};
  font: inherit;
  font-size: 17px;
  font-weight: 700;
  cursor: pointer;

  &:hover {
    background: #04b957;
  }

  &:focus-visible {
    outline: 2px solid ${TEXT};
    outline-offset: 2px;
  }
`;

const MainContent = styled.section`
  min-width: 0;
  padding: 38px 38px 40px;

  @media (max-width: 720px) {
    padding: 24px 16px 40px;
  }
`;

const Hero = styled.section`
  position: relative;
  width: 100%;
  aspect-ratio: 800 / 305;
  min-height: 260px;
  overflow: hidden;
  border-radius: 22px;
  isolation: isolate;
`;

const HeroBackground = styled(Image)`
  object-fit: cover;
`;

const HeroShade = styled.div`
  position: absolute;
  inset: 0;
  z-index: 1;
  background: linear-gradient(90deg, rgba(5, 23, 23, 0.84) 0%, rgba(5, 23, 23, 0.42) 54%, rgba(5, 23, 23, 0.03) 100%);
`;

const HeroOni = styled(Image)`
  position: absolute;
  z-index: 2;
  right: 10px;
  bottom: -12px;
  width: min(38%, 302px);
  height: auto;
  object-fit: contain;

  @media (max-width: 620px) {
    right: -30px;
    width: 210px;
    opacity: 0.78;
  }
`;

const HeroCopy = styled.div`
  position: relative;
  z-index: 3;
  width: min(58%, 440px);
  padding: 48px 0 34px 34px;
  color: #ffffff;

  @media (max-width: 620px) {
    width: 78%;
    padding: 34px 0 28px 24px;
  }
`;

const HeroTitle = styled.h2`
  margin: 0;
  color: #ffffff;
  font-size: clamp(27px, 3vw, 35px);
  font-weight: 700;
  line-height: 1.45;
  letter-spacing: -0.03em;
`;

const HeroDescription = styled.p`
  margin: 10px 0 0;
  color: #ffffff;
  font-size: 17px;
  font-weight: 500;
  line-height: 25px;
  letter-spacing: -0.03em;
  [data-stamp-hero-mobile] { display: none; }
`;

const HeroButton = styled.button`
  width: 220px;
  height: 54px;
  margin-top: 64px;
  border: 0;
  border-radius: 13px;
  background: #ffffff;
  color: ${TEXT};
  font: inherit;
  font-size: 17px;
  font-weight: 700;
  cursor: pointer;

  &:hover {
    background: #f5f5f4;
  }

  @media (max-width: 620px) {
    width: 180px;
    margin-top: 38px;
  }
`;

const CollectionHeader = styled.header`
  margin-top: 35px;
  padding-bottom: 20px;
  border-bottom: 1px solid ${DIVIDER};
`;

const CollectionTitle = styled.h2`
  margin: 0;
  color: ${TEXT};
  font-size: 25px;
  font-weight: 700;
  line-height: 36px;
  letter-spacing: -0.03em;
`;

const StampsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  justify-items: center;
  gap: 17px 2px;
  padding-top: 15px;

  @media (min-width: 1121px) and (max-width: 1319px) {
    grid-template-columns: repeat(4, minmax(112px, 1fr));
  }

  @media (max-width: 820px) {
    grid-template-columns: repeat(4, minmax(112px, 1fr));
  }

  @media (max-width: 560px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px 8px;
  }
`;

const ErrorShell = styled.div`
  width: min(100% - 32px, 900px);
  min-height: 640px;
  margin: 0 auto;
  padding-top: 100px;
`;

const RetryButton = styled.button`
  height: 44px;
  padding: 0 18px;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  border: 1px solid #d9d9d7;
  border-radius: 10px;
  background: #ffffff;
  color: ${TEXT};
  font: inherit;
  cursor: pointer;
`;

function StampBookNav({ onOpenRewards }: { onOpenRewards?: () => void }) {
  return (
    <TopNav data-stamp-nav aria-label="수결첩 내비게이션">
      <NavInner data-stamp-nav-inner>
        <BrandLink href="/" aria-label="온마루 홈">
          <BrandMark src="/logo.png" alt="" width={54} height={54} priority />
          <span>온마루</span>
        </BrandLink>
        <NavLinks data-stamp-nav-links>
          <NavLink href="/stamps" aria-current="page">수결첩</NavLink>
          <NavLink href="/journey">여행 플래너</NavLink>
          {onOpenRewards && <NavLink href="#stamp-rewards" onClick={(event) => {
            event.preventDefault();
            onOpenRewards();
          }}>방문 선물함</NavLink>}
        </NavLinks>
        <NavActions>
          <ActivityLink data-stamp-activity href="/mypage">여행과 활동</ActivityLink>
          <ProfileLink data-stamp-profile href="/mypage" aria-label="마이페이지">
            <Image src="/images/stamps/lantern-oni.png" alt="" fill sizes="42px" />
          </ProfileLink>
        </NavActions>
      </NavInner>
    </TopNav>
  );
}

interface StampBookViewProps {
  collection: StampCollectionView;
  activeModalStamp: StampDef | null;
  onOpenStamp: (stamp: StampDef) => void;
  onCloseStamp: () => void;
  rewardProgress?: StampRewardProgress | null;
  onOpenRewards?: () => void;
  onRequestLogin?: () => void;
  loading?: boolean;
  ranking?: React.ReactNode;
  celebrate?: boolean;
  personalStateLocked?: boolean;
}

export function StampBookView({
  collection,
  activeModalStamp,
  onOpenStamp,
  onCloseStamp,
  rewardProgress = null,
  onOpenRewards,
  onRequestLogin,
  loading = false,
  ranking,
  celebrate = false,
  personalStateLocked = false,
}: StampBookViewProps) {
  const totalCount = collection.summary.totalCount;
  const unlockedCount = collection.summary.collectedCount;
  const progressPercent = collection.summary.completionRate;
  const visitedRegionCount = collection.summary.visitedRegionCount;
  const requiredRegionCount = collection.summary.requiredRegionCount || 5;
  const remainingRegions = Math.max(requiredRegionCount - visitedRegionCount, 0);
  const stamps = collection.stamps
    .slice()
    .sort((left, right) => getStampDisplayOrder(left.id) - getStampDisplayOrder(right.id));
  const nightStamp = stamps.find((stamp) => stamp.id === 'stamp_night_hanok') ?? null;
  const activeModalCollected = activeModalStamp
    ? stamps.find((stamp) => stamp.id === activeModalStamp.id)?.collected ?? null
    : null;
  const nextGift = rewardProgress?.rewards.find((reward) => reward.state !== 'CLAIMED');
  const remainingDays = nextGift && rewardProgress ? Math.max(0, nextGift.requiredDays - rewardProgress.visitDays) : 0;
  const giftRatio = nextGift && rewardProgress ? Math.min(1, rewardProgress.visitDays / nextGift.requiredDays) : Number(Boolean(rewardProgress));

  const openNightConditions = () => {
    if (nightStamp) onOpenStamp(nightStamp);
  };

  return (
    <Root aria-busy={loading || undefined}>
      <StampBookNav onOpenRewards={onOpenRewards} />
      <Layout data-stamp-layout>
        <Sidebar data-stamp-sidebar>
          <div data-stamp-intro>
          <Title>나의 수결첩</Title>
          <Subtitle data-stamp-subtitle>한옥을 찾아가 찍은 나만의 여행 기록</Subtitle>

          <CountRow data-stamp-count>
            {loading ? <StampSkeleton $width={132} $height={32} /> : personalStateLocked ? (
              <RetryButton type="button" onClick={onRequestLogin}>로그인</RetryButton>
            ) : (
              <>
                <Count>{String(unlockedCount).padStart(2, '0')}</Count>
                <CountTotal>/ {totalCount}개</CountTotal>
                <ProgressPercent>{progressPercent}%</ProgressPercent>
              </>
            )}
          </CountRow>
          <ProgressSegments data-stamp-segments aria-hidden={loading || personalStateLocked || undefined}
            aria-label={loading || personalStateLocked ? undefined : `인장 ${totalCount}개 중 ${unlockedCount}개 획득`}>
            {Array.from({ length: totalCount }, (_, index) => (
              <ProgressSegment key={index} $active={!loading && !personalStateLocked && index < unlockedCount} />
            ))}
          </ProgressSegments>
          </div>

          <div data-stamp-goal>
          <SidebarSectionTitle>다음 목표</SidebarSectionTitle>
          <GoalRow>
            <GoalName>팔도 유람 팔도어보</GoalName>
            {!personalStateLocked && !loading && <GoalProgress>{visitedRegionCount} / {requiredRegionCount} 권역</GoalProgress>}
          </GoalRow>
          <GoalDescription>
            {loading ? <StampSkeleton $width={200} $height={46} /> : personalStateLocked
              ? '로그인하고 나의 방문 권역을 확인해 보세요.'
              : getRegionGoalDescription(remainingRegions, requiredRegionCount)}
          </GoalDescription>
          </div>

          <SidebarDivider data-stamp-divider />
          {onOpenRewards && <GiftCard id="stamp-rewards" data-stamp-gift type="button" onClick={onOpenRewards}>
            <GiftLead>
              {rewardProgress
                ? `누적 ${rewardProgress.visitDays}일 · ${remainingDays ? `다음 선물까지 ${remainingDays}일` : '방문 선물 확인하기'} ›`
                : '누적 방문 선물 확인하기 ›'}
            </GiftLead>
            <GiftProgressTrack data-stamp-gift-track $ratio={giftRatio} aria-hidden="true" />
            <GiftOni src="/images/stamps/smile-oni.png" alt="" width={60} height={60} />
            <GiftPrimary data-stamp-gift-detail>30일　눈웃음온이 프로필</GiftPrimary>
            <GiftSecondary data-stamp-gift-detail>90일　한옥마을 표지　·　120일　풍류 엽서</GiftSecondary>
          </GiftCard>}

          <ConditionButton data-stamp-condition type="button" onClick={openNightConditions} disabled={!nightStamp}>
            달빛 야행인 획득 조건 보기
          </ConditionButton>
        </Sidebar>

        <MainContent data-stamp-main>
          <Hero data-stamp-hero>
            <HeroBackground
              src="/images/stamps/night-hanok-hero.png"
              alt="달빛 아래 전주 한옥마을"
              fill
              sizes="(max-width: 1120px) 100vw, 800px"
              priority
            />
            <HeroShade />
            <HeroOni
              data-stamp-hero-oni
              src="/images/stamps/lantern-oni.png"
              alt="청사초롱을 든 온이"
              width={540}
              height={540}
              priority
            />
            <HeroCopy data-stamp-hero-copy>
              <HeroTitle>전주에 달이 뜨면</HeroTitle>
              <HeroDescription>
                <span data-stamp-hero-desktop>청사초롱온이와 달빛 야행인을 모아 보세요.</span>
                <span data-stamp-hero-mobile>청사초롱온이와 밤 산책</span>
              </HeroDescription>
              <HeroButton type="button" onClick={openNightConditions} disabled={!nightStamp}>
                획득 조건 보기
              </HeroButton>
            </HeroCopy>
          </Hero>

          <div data-stamp-collection>
          <CollectionHeader>
            <CollectionTitle>인장 모음</CollectionTitle>
          </CollectionHeader>
          <StampsGrid data-stamp-grid>
            {loading ? STAMP_CODES.map((code) => (
              <div key={code} className="stamp-card-skeleton" aria-hidden="true">
                <StampSkeleton $width={86} $height={86} $round />
                <StampSkeleton $width={54} $height={16} />
              </div>
            )) : stamps.map((stamp) => (
              <StampCard
                key={stamp.id}
                stamp={stamp}
                collected={stamp.collected ?? undefined}
                onClick={() => onOpenStamp(stamp)}
                personalStateLocked={personalStateLocked}
              />
            ))}
          </StampsGrid>
          {ranking}
          </div>
        </MainContent>
      </Layout>

      <StampSealAnimation
        stamp={activeModalStamp}
        collected={celebrate || Boolean(activeModalCollected)}
        celebrate={celebrate}
        acquiredAt={activeModalCollected?.collectedAt ?? undefined}
        triggerPlaceId={activeModalCollected?.placeId}
        onClose={onCloseStamp}
      />
    </Root>
  );
}

function StampRankings({ loggedIn, login }: { loggedIn: boolean; login: () => void }) {
  const [open, setOpen] = useState(false);
  const ranking = useStampRanking({ enabled: open, loggedIn });
  return (
    <section aria-label="탐방 랭킹">
      <RetryButton type="button" aria-expanded={open} onClick={() => setOpen((current) => !current)}>
        탐방 랭킹
      </RetryButton>
      {open && <StampLeaderboard
        entries={ranking.leaderboard?.entries ?? []}
        myRanking={ranking.myRanking}
        isLoggedIn={loggedIn}
        loading={ranking.loading}
        hasError={Boolean(ranking.error)}
        mutationPending={ranking.mutationPending}
        retryAfterSeconds={ranking.retryAfterSeconds}
        onLogin={login}
        onJoin={() => void ranking.join().catch(() => undefined)}
        onWithdraw={() => void ranking.withdraw().catch(() => undefined)}
        onRetry={() => void ranking.reload()}
      />}
    </section>
  );
}

interface StampBookProps {
  initialCatalog: StampCatalogResponse | null;
}

export default function StampBook({ initialCatalog }: StampBookProps) {
  const { user, isLoading: authLoading, isLoggedIn, loginWithKakao } = useAuth();
  const [showGuestLogin, setShowGuestLogin] = useState(false);
  const [showRewards, setShowRewards] = useState(false);
  const rewards = useStampRewards(user?.id ?? null);
  const activeModalStamp = useStampStore((state) => state.activeStampModal);
  const activeModalIsAward = useStampStore((state) => state.activeModalIsAward);
  const openStampModal = useStampStore((state) => state.openStampModal);
  const closeStampModal = useStampStore((state) => state.closeStampModal);
  const {
    catalog,
    book,
    catalogError,
    bookError,
    refreshCatalog,
    refreshBook,
  } = useStampSession({ authLoading, loggedIn: isLoggedIn, accountId: user?.id, initialCatalog });

  const effectiveCatalog = catalog ?? initialCatalog;
  const viewState = resolveStampBookViewState({
    authLoading,
    loggedIn: isLoggedIn,
    hasCatalog: Boolean(effectiveCatalog),
    hasBook: Boolean(book),
    catalogError: Boolean(catalogError),
    bookError: Boolean(bookError),
  });

  if (viewState === 'loading') return (
    <StampBookView loading collection={{
      stamps: [],
      summary: { collectedCount: 0, totalCount: STAMP_CODES.length, completionRate: 0, visitedRegionCount: 0, requiredRegionCount: 5 },
    }} activeModalStamp={null} onOpenStamp={() => undefined} onCloseStamp={() => undefined}
      onOpenRewards={rewards.enabled ? () => undefined : undefined} />
  );

  if (!effectiveCatalog || viewState === 'catalog-error') {
    return (
      <Root>
        <StampBookNav />
        <ErrorShell>
          <OniSearchEmpty
            size="md"
            title="수결 목록을 불러오지 못했어요"
            description="잠시 후 다시 시도해 주세요."
            action={
              <RetryButton type="button" onClick={() => void refreshCatalog().catch(() => undefined)}>
                <HugeiconsIcon icon={RefreshCwIcon} size={15} /> 다시 시도하기
              </RetryButton>
            }
          />
        </ErrorShell>
      </Root>
    );
  }

  if (viewState === 'book-error') {
    return (
      <Root>
        <StampBookNav />
        <ErrorShell>
          <OniSearchEmpty
            size="md"
            title="수결첩을 불러오지 못했어요"
            description="잠시 후 다시 시도해 주세요."
            action={
              <RetryButton type="button" onClick={() => void refreshBook().catch(() => undefined)}>
                <HugeiconsIcon icon={RefreshCwIcon} size={15} /> 다시 시도하기
              </RetryButton>
            }
          />
        </ErrorShell>
      </Root>
    );
  }

  const collection = mergeStampCatalog(effectiveCatalog, isLoggedIn ? book : null);

  return (
    <>
    <StampBookView
      collection={collection}
      activeModalStamp={activeModalStamp}
      celebrate={activeModalIsAward}
      onOpenStamp={openStampModal}
      onCloseStamp={closeStampModal}
      rewardProgress={rewards.progress}
      onOpenRewards={rewards.enabled ? () => isLoggedIn ? setShowRewards(true) : setShowGuestLogin(true) : undefined}
      onRequestLogin={() => setShowGuestLogin(true)}
      ranking={<StampRankings key={user?.id ?? 'guest'} loggedIn={isLoggedIn} login={loginWithKakao} />}
      personalStateLocked={!isLoggedIn}
    />
    {rewards.enabled && isLoggedIn && (showRewards || rewards.pendingGift) && (
      <StampRewardDialog rewards={rewards} onClose={() => {
        setShowRewards(false);
        rewards.dismissGift();
      }} />
    )}
    {showGuestLogin && !isLoggedIn ? (
      <StampGuestLoginDialog onLogin={loginWithKakao} onDismiss={() => setShowGuestLogin(false)} />
    ) : null}
    </>
  );
}
