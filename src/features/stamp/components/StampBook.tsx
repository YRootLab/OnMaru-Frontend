'use client';

import { useTranslations } from 'next-intl';
import React, { useState } from 'react';
import styled from '@emotion/styled';
import { HugeiconsIcon } from '@hugeicons/react';
import { RefreshCwIcon } from '@hugeicons/core-free-icons';
import { useAuth } from '@/features/auth';
import OniSearchEmpty from '@/shared/components/OniSearchEmpty/OniSearchEmpty';
import { useStampStore } from '../presentation/useStampStore';
import { useStampSession } from '../presentation/useStampSession';
import { useStampRewards } from '../presentation/useStampRewards';
import { useStampRanking } from '../presentation/useStampRanking';
import { mergeStampCatalog, resolveStampBookViewState } from '../domain/stampRules';
import type { StampCatalogResponse, StampCollectionView, StampDef, StampRewardProgress } from '../domain/models';
import { STAMP_CODES } from '../presentation/stampArtwork';
import { stampBookModel } from '../presentation/stampBookModel';
import { StampBookSidebar } from './StampBookSidebar';
import { StampBookCollection } from './StampBookCollection';
import { STAMP_TONE, TEXT, RetryButton } from './StampBook.styles';
import { StampRewardDialog } from './StampRewardDialog';
import StampLeaderboard from './StampLeaderboard';
import { StampFlow, StampLinks, type StampPanel } from '../presentation/StampFlow';
import { StampGuestLoginDialog } from './StampGuestLoginDialog';

const Root = styled.main`
  ${STAMP_TONE}
  width: 100%;
  min-height: 100dvh;
  overflow-x: clip;
  background: var(--color-bg-app);
  color: ${TEXT};
  font-family: var(--font-ui);
  /* Clears the shared floating header. */
  padding-top: 68px;
  /* Same side margins as the shared header. */
  --stamp-width: min(100% - 40px, 1140px);
  @media (max-width: 1024px) { --stamp-width: calc(100% - 28px); }
  /* On phones the shared logo row (44px plus its 32px margin) comes first in the flow. Start behind it so the background has no seam. */
  @media (max-width: 767px) {
    --row: max(16px, env(safe-area-inset-top));
    --stamp-width: calc(100% - 32px);
    margin-top: calc(-76px - var(--row));
    padding: calc(52px + var(--row)) 0 calc(82px + env(safe-area-inset-bottom));
  }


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
      padding: 0 0 40px;
    }
    [data-stamp-sidebar], [data-stamp-main] { display: contents; }
    [data-stamp-links] { grid-row: 1; }
    [data-stamp-intro] {
      grid-row: 2;
      margin-top: 19px;
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      align-items: baseline;
      gap: 8px;
    }
    h1 { font-size: 26px; }
    [data-stamp-subtitle], [data-stamp-goal], [data-stamp-gift-detail], [data-stamp-divider] { display: none; }
    [data-stamp-count] { min-height: 38px; margin: 0; gap: 4px; align-self: center; align-items: center; white-space: nowrap; }
    [data-stamp-count] > button { height: 38px; }
    [data-stamp-count] > * { font-size: 15px; color: var(--color-action-primary-text); }
    [data-stamp-count] > :last-child:not(:first-child) { margin-left: 5px; }
    [data-stamp-segments] { grid-column: 1 / -1; margin: 5px 0 19px; gap: 3px; }
    [data-stamp-segments] > * { height: 5px; }
    [data-stamp-hero] { grid-row: 3; min-height: 163px; aspect-ratio: 358 / 163; border-radius: var(--radius-xl); }
    [data-stamp-hero-oni] { right: -8px; bottom: -8px; width: min(45.25%, 280px); opacity: 1; }
    [data-stamp-hero-copy] { width: 68%; padding: 16px 0 16px 15px; }
    [data-stamp-hero-copy] h2 { font-size: 21px; }
    [data-stamp-hero-copy] p { font-size: 14px; line-height: 21px; }
    [data-stamp-hero-copy] [data-stamp-hero-desktop] { display: none; }
    [data-stamp-hero-copy] [data-stamp-hero-mobile] { display: inline; }
    [data-stamp-hero-copy] button { width: 164px; height: 45px; margin-top: 21px; font-size: 15px; }
    [data-stamp-gift] { grid-row: 4; min-height: 64px; margin: 5px 0 0; padding: 8px 16px; }
    [data-stamp-gift] strong { font-size: 15px; line-height: 22px; }
    [data-stamp-gift] img { top: 2px; right: 12px; }
    [data-stamp-gift] [data-stamp-gift-track] { width:calc(100% - 66px); margin-top: 12px; }
    [data-stamp-collection] { grid-row: 5; }
    [data-stamp-collection] header { margin: 13px 0 0; padding: 0; border-bottom: 0; }
    [data-stamp-collection] h2 { font-size: 20px; line-height: 28px; }
    [data-stamp-grid] { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 5px 6px; padding-top: 15px; }
    [data-stamp-condition] { grid-row: 6; margin-top: 13px; }
  }

`;

const Layout = styled.div`
  width: var(--stamp-width);
  min-height: 876px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 340px minmax(0, 1fr);

  @media (max-width: 1120px) {
    grid-template-columns: 1fr;
  }
`;

const ErrorShell = styled.div`
  width: min(100% - 32px, 900px);
  min-height: 640px;
  margin: 0 auto;
  padding-top: 100px;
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
  const model = stampBookModel(collection, rewardProgress);
  const [panel, setPanel] = useState<StampPanel>(null);
  const gifts = () => onOpenRewards && !personalStateLocked ? onOpenRewards() : setPanel('gifts');
  const openNightConditions = () => {
    if (model.nightStamp) setPanel('night');
  };
  const actions = { night: openNightConditions, gifts, areas: () => setPanel('areas') };

  return (
    <Root aria-busy={loading || undefined}>
      <StampFlow panel={panel} setPanel={setPanel} collection={collection} activeStamp={activeModalStamp}
        celebrate={celebrate} closeStamp={onCloseStamp} guest={personalStateLocked} onLogin={onRequestLogin}
        onGifts={gifts} ranking={ranking} />
      <Layout data-stamp-layout>
        <StampBookSidebar
          model={model}
          loading={loading}
          personalStateLocked={personalStateLocked}
          onRequestLogin={onRequestLogin}
          gifts={gifts}
          links={<StampLinks applied={model.applied} gifts={gifts} menu={() => setPanel('menu')} />}
          onCondition={actions[model.condition.target]}
        />
        <StampBookCollection
          model={model}
          loading={loading}
          personalStateLocked={personalStateLocked}
          onOpenStamp={onOpenStamp}
          openNightConditions={openNightConditions}
        />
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

function StampBookError({ titleKey, retry }: { titleKey: 'loadCatalogError' | 'loadBookError'; retry: () => Promise<unknown> }) {
  const t = useTranslations('visit');
  return (
    <Root>
      <ErrorShell>
        <OniSearchEmpty
          size="md"
          title={t(titleKey)}
          description={t('retryDesc')}
          action={
            <RetryButton type="button" onClick={() => void retry().catch(() => undefined)}>
              <HugeiconsIcon icon={RefreshCwIcon} size={15} /> {t('retry')}
            </RetryButton>
          }
        />
      </ErrorShell>
    </Root>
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
    return <StampBookError titleKey="loadCatalogError" retry={refreshCatalog} />;
  }
  if (viewState === 'book-error') {
    return <StampBookError titleKey="loadBookError" retry={refreshBook} />;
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
