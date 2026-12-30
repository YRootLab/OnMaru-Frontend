'use client';

import { useState } from 'react';
import Image from 'next/image';
import styled from '@emotion/styled';
import { HugeiconsIcon } from '@hugeicons/react';
import { RefreshCwIcon } from '@hugeicons/core-free-icons';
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
import { StampFlow, type StampPanel } from '../presentation/StampFlow';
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

  @media (max-width: 1120px) {
    .stamp-card-skeleton { min-height: 95px; padding-top: 1px; gap: 6px; }
    .stamp-card-skeleton > :first-child { width: 58px; height: 58px; }
    [data-stamp-count] > span:last-child::before { content: '·　'; }
    [data-stamp-count] span span { display: none; }
    [data-stamp-layout] {
      min-height: 0;
      grid-template-columns: minmax(0, 1fr);
      row-gap: 0;
      padding: 19px 16px 40px;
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
    [data-stamp-count] { min-height: 38px; margin: 0; gap: 4px; align-self: center; align-items: center; white-space: nowrap; }
    [data-stamp-count] > button { height: 38px; }
    [data-stamp-count] > * { font-size: 15px; color: #008747; }
    [data-stamp-count] > :last-child:not(:first-child) { margin-left: 5px; }
    [data-stamp-segments] { grid-column: 1 / -1; margin: 5px 0 19px; gap: 3px; }
    [data-stamp-segments] > * { height: 5px; }
    [data-stamp-hero] { grid-row: 2; min-height: 163px; aspect-ratio: 358 / 163; border-radius: 17px; }
    [data-stamp-hero-oni] { right: -8px; bottom: -8px; width: min(45.25%, 280px); opacity: 1; }
    [data-stamp-hero-copy] { width: 68%; padding: 16px 0 16px 15px; }
    [data-stamp-hero-copy] h2 { font-size: 21px; }
    [data-stamp-hero-copy] p { font-size: 14px; line-height: 21px; }
    [data-stamp-hero-copy] [data-stamp-hero-desktop] { display: none; }
    [data-stamp-hero-copy] [data-stamp-hero-mobile] { display: inline; }
    [data-stamp-hero-copy] button { width: 164px; height: 45px; margin-top: 21px; font-size: 15px; }
    [data-stamp-gift] { grid-row: 3; min-height: 64px; margin: 5px 0 0; padding: 8px 16px; }
    [data-stamp-gift] strong { font-size: 15px; line-height: 22px; }
    [data-stamp-gift] img { top: 2px; right: 12px; }
    [data-stamp-gift] [data-stamp-gift-track] { width:calc(100% - 66px); margin-top: 12px; }
    [data-stamp-collection] { grid-row: 4; }
    [data-stamp-collection] header { margin: 13px 0 0; padding: 0; border-bottom: 0; }
    [data-stamp-collection] h2 { font-size: 20px; line-height: 28px; }
    [data-stamp-grid] { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 5px 6px; padding-top: 15px; }
    [data-stamp-condition] { grid-row: 5; margin-top: 13px; }
  }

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
  margin: 12px 0 0;
  color: ${TEXT_SUBTLE};
  font-size: 17px;
  font-weight: 500;
  line-height: 25px;
  letter-spacing: -0.03em;
`;

const CountRow = styled.div`
  margin-top: 39px;
  min-height: 67px; align-items: center;
  display: flex;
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
  margin: 28px 0 0;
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
  margin-top: 93px;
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
  padding: 18px 16px; display: flex; flex-direction: column;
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
  margin-top: 19px;
  color: ${TEXT_SUBTLE};
  font-size: 15px;
  line-height: 22px;
`;

const ConditionButton = styled.button`
  &[data-applied="true"] { background: white; color: #008747; }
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
  padding: 55px 0 34px 34px;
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
  margin-top: 43px;
  padding-bottom: 22px;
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
  gap: 17px 6px;
  padding-top: 24px;

  @media (min-width: 1121px) and (max-width: 1319px) {
    grid-template-columns: repeat(4, minmax(112px, 1fr));
  }

  @media (max-width: 820px) {
    grid-template-columns: repeat(4, minmax(112px, 1fr));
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
  const [panel, setPanel] = useState<StampPanel>(null);
  const applied = rewardProgress?.rewards.some(gift => gift.code === 'smile_profile' && gift.equipped);
  const cover = rewardProgress?.rewards.some(gift => gift.code === 'hanok_cover' && gift.equipped);
  const gifts = () => onOpenRewards && !personalStateLocked ? onOpenRewards() : setPanel('gifts');
  const nextGift = rewardProgress?.rewards.find((reward) => reward.state !== 'CLAIMED');
  const remainingDays = nextGift && rewardProgress ? Math.max(0, nextGift.requiredDays - rewardProgress.visitDays) : 0;
  const giftRatio = nextGift && rewardProgress ? Math.min(1, rewardProgress.visitDays / nextGift.requiredDays) : Number(Boolean(rewardProgress));

  const openNightConditions = () => {
    if (nightStamp) setPanel('night');
  };

  return (
    <Root aria-busy={loading || undefined}>
      <StampFlow panel={panel} setPanel={setPanel} collection={collection} activeStamp={activeModalStamp}
        celebrate={celebrate} closeStamp={onCloseStamp} guest={personalStateLocked} onLogin={onRequestLogin}
        onGifts={gifts} ranking={ranking} applied={applied} />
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
                <CountTotal>/ {totalCount}<span>개</span></CountTotal>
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
              : remainingRegions === 3 && stamps.some(s => s.id === 'stamp_bukchon' && s.collected) && stamps.some(s => s.id === 'stamp_eunpyeong' && s.collected)
                ? '북촌과 은평은 같은 서울 권역이에요.\n새 권역 세 곳을 더 찾아보세요.'
                : getRegionGoalDescription(remainingRegions, requiredRegionCount)}
          </GoalDescription>
          </div>

          <SidebarDivider data-stamp-divider />
          <GiftCard id="stamp-rewards" data-stamp-gift type="button" onClick={gifts}>
            <GiftLead>
              {rewardProgress
                ? `누적 ${rewardProgress.visitDays}일 · ${remainingDays ? remainingDays === 1 && nextGift?.requiredDays === 30 ? '첫 선물까지 하루' : `다음 선물까지 ${remainingDays}일` : '방문 선물 확인하기'} ›`
                : '누적 방문 선물 확인하기 ›'}
            </GiftLead>
            <GiftProgressTrack data-stamp-gift-track $ratio={giftRatio} aria-hidden="true" />
            <GiftOni src="/images/stamps/smile-oni.png" alt="" width={60} height={60} />
            <GiftPrimary data-stamp-gift-detail>30일　눈웃음온이 프로필</GiftPrimary>
            <GiftSecondary data-stamp-gift-detail>90일　한옥마을 표지　·　120일　풍류 엽서</GiftSecondary>
          </GiftCard>

          <ConditionButton data-stamp-condition data-applied={applied && nextGift?.state !== 'AVAILABLE'} type="button" onClick={nextGift?.state === 'AVAILABLE' || applied ? gifts : nightStamp?.collected ? () => setPanel('areas') : openNightConditions} disabled={!nightStamp}>
            {nextGift?.state === 'AVAILABLE' ? `${nextGift.requiredDays}일 선물 받기` : applied ? '눈웃음온이 프로필 적용 완료' : nightStamp?.collected ? '다음 한옥 찾기' : '달빛 야행인 획득 조건 보기'}
          </ConditionButton>
        </Sidebar>

        <MainContent data-stamp-main>
          <Hero data-stamp-hero>
            <HeroBackground
              src={cover ? '/images/stamps/cover.png' : nightStamp?.collected ? '/images/stamps/dusk.png' : '/images/stamps/night-hanok-hero.png'}
              alt="달빛 아래 전주 한옥마을"
              fill
              sizes="(max-width: 1120px) 100vw, 800px"
              priority
            />
            <HeroShade />
            <HeroOni
              data-stamp-hero-oni
              src={cover ? '/images/stamps/tea.png' : '/images/stamps/lantern-oni.png'}
              alt={cover ? '다도쉼온이' : '청사초롱을 든 온이'}
              width={540}
              height={540}
              priority
            />
            <HeroCopy data-stamp-hero-copy>
              <HeroTitle>{nightStamp?.collected ? '전주의 밤을 담았어요' : '전주에 달이 뜨면'}</HeroTitle>
              <HeroDescription>
                <span data-stamp-hero-desktop>{nightStamp?.collected ? `청사초롱온이와 함께 찍은 ${unlockedCount}번째 인장` : '청사초롱온이와 달빛 야행인을 모아 보세요.'}</span>
                <span data-stamp-hero-mobile>{nightStamp?.collected ? '달빛 야행인 획득 완료' : '청사초롱온이와 밤 산책'}</span>
              </HeroDescription>
              <HeroButton type="button" onClick={openNightConditions} disabled={!nightStamp}>
                {nightStamp?.collected ? '다시 체험하기' : '획득 조건 보기'}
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
                bookArtwork key={stamp.id}
                stamp={stamp}
                collected={stamp.collected ?? undefined}
                onClick={() => onOpenStamp(stamp)}
                personalStateLocked={personalStateLocked}
              />
            ))}
          </StampsGrid>
          </div>
        </MainContent>
      </Layout>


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
    {rewards.enabled && isLoggedIn && !activeModalIsAward && (showRewards || rewards.pendingGift) && (
      <StampRewardDialog key={user?.id} rewards={rewards} onClaimStart={() => setShowRewards(true)} onClose={() => {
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
