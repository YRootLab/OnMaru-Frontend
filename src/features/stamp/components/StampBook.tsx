'use client';

import Image from 'next/image';
import styled from '@emotion/styled';
import { HugeiconsIcon } from '@hugeicons/react';
import { RefreshCwIcon } from '@hugeicons/core-free-icons';
import { Link } from '@/i18n/navigation';
import { useAuth } from '@/features/auth/hooks/useAuth';
import OniSearchEmpty from '@/shared/components/OniSearchEmpty/OniSearchEmpty';
import { useStampStore } from '../presentation/useStampStore';
import { useStampSession } from '../presentation/useStampSession';
import { mergeStampCatalog, resolveStampBookViewState } from '../domain/stampRules';
import { getStampDisplayOrder } from '../presentation/stampArtwork';
import type { StampCatalogResponse, StampCollectionView, StampDef } from '../domain/models';
import StampBookSkeleton from './StampBookSkeleton';
import StampCard from './StampCard';
import StampSealAnimation from './StampSealAnimation';

const GREEN = '#008747';
const BRIGHT_GREEN = '#03ca60';
const TEXT = '#18262e';
const TEXT_SUBTLE = '#50616a';
const DIVIDER = '#e4e9e8';

const Root = styled.main`
  width: 100%;
  min-height: 940px;
  overflow-x: hidden;
  background: #ffffff;
  color: ${TEXT};
  font-family: var(--font-ui);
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

const NavLink = styled(Link)<{ $active?: boolean }>`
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
    height: ${({ $active }) => ($active ? '4px' : '0')};
    background: ${BRIGHT_GREEN};
  }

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

const GiftCard = styled(Link)`
  position: relative;
  min-height: 190px;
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

const GiftProgressTrack = styled.span`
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
    width: 72%;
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

const CollectionHeader = styled.div`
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
  grid-template-columns: repeat(6, minmax(112px, 1fr));
  justify-items: center;
  gap: 17px 2px;
  padding-top: 15px;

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

function StampBookNav() {
  return (
    <TopNav aria-label="수결첩 내비게이션">
      <NavInner>
        <BrandLink href="/" aria-label="온마루 홈">
          <BrandMark src="/logo.png" alt="" width={54} height={54} priority />
          <span>온마루</span>
        </BrandLink>
        <NavLinks>
          <NavLink href="/stamps" $active>수결첩</NavLink>
          <NavLink href="/journey">여행 플래너</NavLink>
          <NavLink href="/mypage">방문 선물함</NavLink>
        </NavLinks>
        <NavActions>
          <ActivityLink href="/mypage">여행과 활동</ActivityLink>
          <ProfileLink href="/mypage" aria-label="마이페이지">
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
}

export function StampBookView({
  collection,
  activeModalStamp,
  onOpenStamp,
  onCloseStamp,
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
    ? Boolean(stamps.find((stamp) => stamp.id === activeModalStamp.id)?.collected)
    : false;

  const openNightConditions = () => {
    if (nightStamp) onOpenStamp(nightStamp);
  };

  return (
    <Root>
      <StampBookNav />
      <Layout>
        <Sidebar>
          <Title>나의 수결첩</Title>
          <Subtitle>한옥을 찾아가 찍은 나만의 여행 기록</Subtitle>

          <CountRow>
            <Count>{String(unlockedCount).padStart(2, '0')}</Count>
            <CountTotal>/ {totalCount}개</CountTotal>
            <ProgressPercent>{progressPercent}%</ProgressPercent>
          </CountRow>
          <ProgressSegments aria-label={`인장 ${totalCount}개 중 ${unlockedCount}개 획득`}>
            {Array.from({ length: totalCount }, (_, index) => (
              <ProgressSegment key={index} $active={index < unlockedCount} />
            ))}
          </ProgressSegments>

          <SidebarSectionTitle>다음 목표</SidebarSectionTitle>
          <GoalRow>
            <GoalName>팔도 유람 팔도어보</GoalName>
            <GoalProgress>{visitedRegionCount} / {requiredRegionCount} 권역</GoalProgress>
          </GoalRow>
          <GoalDescription>
            {remainingRegions > 0
              ? `서로 다른 권역의 한옥을 찾아보세요.\n새 권역 ${remainingRegions}곳을 더 방문하면 돼요.`
              : '다섯 권역 방문을 모두 달성했어요.\n팔도어보 획득 여부를 확인해 보세요.'}
          </GoalDescription>

          <SidebarDivider />
          <GiftCard href="/mypage">
            <GiftLead>누적 방문 선물 확인하기 ›</GiftLead>
            <GiftProgressTrack aria-hidden="true" />
            <GiftOni src="/images/stamps/smile-oni.png" alt="" width={60} height={60} />
            <GiftPrimary>30일　눈웃음온이 프로필</GiftPrimary>
            <GiftSecondary>90일　한옥마을 표지　·　120일　풍류 엽서</GiftSecondary>
          </GiftCard>

          <ConditionButton type="button" onClick={openNightConditions} disabled={!nightStamp}>
            달빛 야행인 획득 조건 보기
          </ConditionButton>
        </Sidebar>

        <MainContent>
          <Hero>
            <HeroBackground
              src="/images/stamps/night-hanok-hero.png"
              alt="달빛 아래 전주 한옥마을"
              fill
              sizes="(max-width: 1120px) 100vw, 800px"
              priority
            />
            <HeroShade />
            <HeroOni
              src="/images/stamps/lantern-oni.png"
              alt="청사초롱을 든 온이"
              width={540}
              height={540}
              priority
            />
            <HeroCopy>
              <HeroTitle>전주에 달이 뜨면</HeroTitle>
              <HeroDescription>청사초롱온이와 달빛 야행인을 모아 보세요.</HeroDescription>
              <HeroButton type="button" onClick={openNightConditions} disabled={!nightStamp}>
                획득 조건 보기
              </HeroButton>
            </HeroCopy>
          </Hero>

          <CollectionHeader>
            <CollectionTitle>인장 모음</CollectionTitle>
          </CollectionHeader>
          <StampsGrid>
            {stamps.map((stamp) => (
              <StampCard
                key={stamp.id}
                stamp={stamp}
                collected={stamp.collected ?? undefined}
                onClick={() => onOpenStamp(stamp)}
              />
            ))}
          </StampsGrid>
        </MainContent>
      </Layout>

      <StampSealAnimation
        stamp={activeModalStamp}
        collected={activeModalCollected}
        onClose={onCloseStamp}
      />
    </Root>
  );
}

interface StampBookProps {
  initialCatalog: StampCatalogResponse | null;
}

export default function StampBook({ initialCatalog }: StampBookProps) {
  const { isLoading: authLoading, isLoggedIn } = useAuth();
  const activeModalStamp = useStampStore((state) => state.activeStampModal);
  const openStampModal = useStampStore((state) => state.openStampModal);
  const closeStampModal = useStampStore((state) => state.closeStampModal);
  const {
    catalog,
    book,
    catalogError,
    bookError,
    refreshCatalog,
    refreshBook,
  } = useStampSession({ authLoading, loggedIn: isLoggedIn, initialCatalog });

  const effectiveCatalog = catalog ?? initialCatalog;
  const viewState = resolveStampBookViewState({
    authLoading,
    loggedIn: isLoggedIn,
    hasCatalog: Boolean(effectiveCatalog),
    hasBook: Boolean(book),
    catalogError: Boolean(catalogError),
    bookError: Boolean(bookError),
  });

  if (viewState === 'loading') return <StampBookSkeleton />;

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
    <StampBookView
      collection={collection}
      activeModalStamp={activeModalStamp}
      onOpenStamp={openStampModal}
      onCloseStamp={closeStampModal}
    />
  );
}
