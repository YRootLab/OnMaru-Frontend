'use client';

import { memo, useEffect, useState } from 'react';
import { useRouter } from '@/i18n/navigation';
import { HugeiconsIcon } from '@hugeicons/react';
import { Bookmark01Icon, Music01Icon, SparklesIcon, MapPinIcon, Compass01Icon, Comment01Icon } from '@hugeicons/core-free-icons';
import type { SavedJourneyDetail } from '@/features/journey-curator';
import { useAuth } from '@/features/auth';
import { useAuthSessionStore } from '@/features/auth/public/session';
import { CHARACTER_IDS, BACKGROUND_IDS, PROFILE_BACKGROUNDS, PROFILE_CHARACTER_NAMES } from '@/features/profile';
import { defaultMemberRepository } from '@/features/auth/public/member';
import { useBookmarkStore, useBookmarkSync } from '@/features/map/public/stores';
import { loadWarmth } from '@/features/map/public/warmth';
import { formatRelativeTime } from '@/features/map/public/geometry';
import { useOnmaruTheme } from '@/design-system/ThemeProvider';
import {
  useSavedJourneyStore,
  useJourneyStore,
  useSavedExplorationStore,
} from '@/features/journey-curator/public/saved';
import MonthlyTimeline from '@/features/member-timeline/components/MonthlyTimeline';
import { useSorimaruAudioStore } from '@/features/sorimaru-audio/public/player';
import { defaultJourneyThreadsRepository } from '@/features/journey-curator/public/history';
import { defaultVisitReviewRepository } from '@/features/visit-review';
import { useMyActivity } from './useMyActivity';
import { useProfileEditor } from './useProfileEditor';
import { ProfileSidebar, useProfileSidebar } from './ProfileSidebar';
import { SavedJourneys, SavedExplorations } from './SavedJourneys';
import { CollectionStart } from './EmptyState';
import { SavedSounds, SavedPlaces } from './SavedPlacesAndSounds';
import { CommunityActivity } from './CommunityActivity';
import { MyPageSkeleton } from './MyPageSkeleton';
import {
  PageContainer, PageHeader, HeaderTitle, HeaderDescription, MainGrid,
  ContentWrapper, TabContainer, TabButton,
} from './MyPage.styles';

type FilterTab = 'ALL' | 'TIMELINE' | 'EXPLORATION' | 'JOURNEY' | 'SOUND' | 'BOOKMARK' | 'COMMUNITY';

const assets = { CHARACTER_IDS, BACKGROUND_IDS, PROFILE_BACKGROUNDS, PROFILE_CHARACTER_NAMES };
const loadThreads = () => defaultJourneyThreadsRepository.listThreads({ limit: 10 }).then(r => r.items);
const loadReviews = () => defaultVisitReviewRepository.listReviews({ scope: 'MY', limit: 10 }).then(r => r.items);

function useMyCollections(userId?: string) {
  useBookmarkSync();
  const bookmarks = useBookmarkStore((s) => s.bookmarks);
  const removeBookmark = useBookmarkStore((s) => s.removeBookmark);

  const savedJourneys = useSavedJourneyStore((s) => s.savedJourneys);
  const removeJourney = useSavedJourneyStore((s) => s.removeJourney);
  const loadSavedJourneys = useSavedJourneyStore((s) => s.loadSaved);

  const savedExplorations = useSavedExplorationStore((s) => s.details);
  const removeSavedExploration = useSavedExplorationStore((s) => s.removeSaved);
  const renameSavedExploration = useSavedExplorationStore((s) => s.renameSaved);
  const loadSavedExplorations = useSavedExplorationStore((s) => s.loadSaved);

  const savedSounds = useSorimaruAudioStore((s) => s.savedStories);
  const hydrateSounds = useSorimaruAudioStore((s) => s.hydrateSavedStories);
  const removeSavedSound = useSorimaruAudioStore((s) => s.removeSavedStory);

  const activity = useMyActivity(userId, {
    loadSavedJourneys, loadSavedExplorations, hydrateSounds, loadWarmth, loadThreads, loadReviews,
  });
  return {
    ...activity, bookmarks, removeBookmark, savedJourneys, removeJourney, savedExplorations,
    removeSavedExploration, renameSavedExploration, savedSounds, removeSavedSound,
  };
}

export default function MyPage() {
  const router = useRouter();
  const { theme } = useOnmaruTheme();
  const { user, isLoading, isLoggedIn, logout, deleteAccount } = useAuth();
  const sidebar = useProfileSidebar();
  const [activeTab, setActiveTab] = useState<FilterTab>('ALL');
  const collections = useMyCollections(user?.id);
  const { savedExplorations, bookmarks, savedSounds } = collections;
  const editor = useProfileEditor(user, {
    checkNicknameAvailability: defaultMemberRepository.checkNicknameAvailability,
    updateMyProfile: defaultMemberRepository.updateMyProfile,
    applyProfile: updated => useAuthSessionStore.getState().applyProfile(updated),
    login: () => router.push('/auth/login'),
  });

  useEffect(() => {
    if (!isLoading && !isLoggedIn) {
      router.replace('/auth/login');
    }
  }, [isLoading, isLoggedIn, router]);

  if (isLoading) return <MyPageSkeleton />;
  if (!user) return null;


  return (
    <PageContainer>
      {/* 상단 타이틀 & 뱃지 영역 */}
      <PageHeader>
        <HeaderTitle>마이페이지</HeaderTitle>
        <HeaderDescription>
          {user.displayName || '길손'}님의 여정 기록, 저장한 풍경과 소리, 그리고 발자취가 모인 공간입니다.
        </HeaderDescription>
      </PageHeader>

      <MainGrid>
        <ProfileSidebar
          user={user} theme={theme} editor={editor} assets={assets} sidebar={sidebar}
          logout={logout} deleteAccount={deleteAccount}
          counts={{ explorations: savedExplorations.length, bookmarks: bookmarks.length, sounds: savedSounds.length }}
        />

        <ActivityContent {...collections} activeTab={activeTab} setActiveTab={setActiveTab} />
      </MainGrid>
    </PageContainer>
  );
}

type ActivityProps = ReturnType<typeof useMyCollections> & {
  activeTab: FilterTab;
  setActiveTab: (tab: FilterTab) => void;
};

// A nickname change should not rebuild the timeline and every saved item.
const ActivityContent = memo(function ActivityContent({
  activeTab, setActiveTab,
  journeyThreads, myVisitReviews, myWarmths, bookmarks, removeBookmark, savedJourneys, removeJourney,
  savedExplorations, removeSavedExploration, renameSavedExploration, savedSounds, removeSavedSound,
}: ActivityProps) {
  const router = useRouter();
  const { theme } = useOnmaruTheme();
  const c = theme.colors;

  const sounds = useSorimaruAudioStore(s => s.soundStatus);
  const places = useBookmarkStore(s => s.placeStatus);
  const retrySounds = useSorimaruAudioStore(s => s.hydrateSavedStories);
  const retryPlaces = useBookmarkStore(s => s.retryPlaces);
  const noCollections = !savedJourneys.length && !savedExplorations.length && !bookmarks.length && !savedSounds.length;

  function openExploration(item: SavedJourneyDetail) {
    useJourneyStore
      .getState()
      .hydrateBoard(
        item.board,
        item.pinnedRefs,
        { hanokDogan: [], nearbyAudio: [], nearbyFood: [] },
        item.savedAt,
      );
    router.push('/');
  }

  function openJourney(item: (typeof savedJourneys)[number]) {
    useJourneyStore.setState({ currentPlan: item.plan, hasSearched: true });
    router.push('/');
  }

  return (
    <ContentWrapper>
      {/* 탭 필터 바 */}
      <TabContainer aria-label="기록 유형 필터">
        {[
          { id: 'ALL', label: '전체', icon: Compass01Icon, count: null },
          { id: 'TIMELINE', label: '월간 기록', icon: SparklesIcon, count: null },
          { id: 'EXPLORATION', label: '저장 여정', icon: MapPinIcon, count: savedExplorations.length },
          { id: 'JOURNEY', label: 'AI 코스', icon: SparklesIcon, count: savedJourneys.length },
          { id: 'SOUND', label: '담은 소리', icon: Music01Icon, count: savedSounds.length },
          { id: 'BOOKMARK', label: '북마크', icon: Bookmark01Icon, count: bookmarks.length },
          { id: 'COMMUNITY', label: '질문 & 온기', icon: Comment01Icon, count: journeyThreads.length + myWarmths.length + myVisitReviews.length },
        ].map((t) => (
          <TabButton
            key={t.id}
            $active={activeTab === t.id}
            $activeBg={c.action.primary}
            $activeColor={c.text.inverse}
            $inactiveColor={c.text.secondary}
            $cardBg={c.bg.surface}
            onClick={() => setActiveTab(t.id as FilterTab)}
          >
            <HugeiconsIcon icon={t.icon} size={14} />
            {t.label}
            {t.count !== null && t.count > 0 && (
              <span style={{ fontSize: '11px', opacity: 0.85, fontWeight: 700 }}>({t.count})</span>
            )}
          </TabButton>
        ))}
      </TabContainer>

      {([
        ['SOUND', sounds, '담은 소리', retrySounds, savedSounds.length],
        ['BOOKMARK', places, '저장한 장소', retryPlaces, bookmarks.length],
      ] as const).map(([tab, status, title, retry, count]) => {
        if (activeTab !== 'ALL' && activeTab !== tab) return null;
        if (status === 'error') return (
          <div role="alert" key={tab}>
            {title} 목록을 불러오지 못했어요.{' '}
            <button type="button" onClick={() => void retry()} style={{ minHeight: 44, textDecoration: 'underline' }}>다시 시도</button>
          </div>
        );
        if (!count && status === 'loading') return <div role="status" key={tab}>{title} 목록을 불러오고 있어요.</div>;
        return null;
      })}
      {activeTab === 'ALL' && noCollections && sounds === 'ready' && places === 'ready' && <CollectionStart theme={theme} />}

      {/* 1. 월간 여정 타임라인 */}
      {(activeTab === 'ALL' || activeTab === 'TIMELINE') && (
        <MonthlyTimeline />
      )}

      {/* 2. 저장한 여정 */}
      {((activeTab === 'ALL' && savedExplorations.length > 0) || activeTab === 'EXPLORATION') && (
        <SavedExplorations
          theme={theme} savedExplorations={savedExplorations} openExploration={openExploration}
          removeSavedExploration={removeSavedExploration} renameSavedExploration={renameSavedExploration}
        />
      )}

      {/* 3. 보관한 AI 여정 코스 */}
      {((activeTab === 'ALL' && savedJourneys.length > 0) || activeTab === 'JOURNEY') && (
        <SavedJourneys
          theme={theme} savedJourneys={savedJourneys} openJourney={openJourney} removeJourney={removeJourney}
        />
      )}

      {/* 4. 마음에 담은 소리 */}
      {((activeTab === 'ALL' && savedSounds.length > 0) || (activeTab === 'SOUND' && (savedSounds.length > 0 || sounds === 'ready'))) && (
        <SavedSounds theme={theme} savedSounds={savedSounds} removeSavedSound={removeSavedSound} />
      )}

      {/* 5. 북마크한 장소 */}
      {((activeTab === 'ALL' && bookmarks.length > 0) || (activeTab === 'BOOKMARK' && (bookmarks.length > 0 || places === 'ready'))) && (
        <SavedPlaces theme={theme} bookmarks={bookmarks} removeBookmark={removeBookmark} />
      )}

      {/* 6. 질문 & 커뮤니티 (질문 기록, 방문후기, 온기) */}
      {((activeTab === 'ALL' && journeyThreads.length + myVisitReviews.length + myWarmths.length > 0) || activeTab === 'COMMUNITY') && (
        <CommunityActivity
          theme={theme} journeyThreads={journeyThreads} myVisitReviews={myVisitReviews}
          myWarmths={myWarmths} formatRelativeTime={formatRelativeTime}
        />
      )}
    </ContentWrapper>
  );
});
