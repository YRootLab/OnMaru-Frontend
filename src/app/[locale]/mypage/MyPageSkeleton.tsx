'use client';

import { useTranslations } from 'next-intl';
import { PageContainer, PageHeader, SkeletonBox, MainGrid, SidebarWrapper, SurfaceCard, ContentWrapper, RecordGrid, CardListRow } from './MyPage.styles';

export function MyPageSkeleton() {
  const t = useTranslations('routeLoading');
  return (
    <PageContainer role="status" aria-label={t('page')} aria-busy="true">
      <PageHeader>
        <SkeletonBox style={{ width: 'min(300px, 75%)', height: 44 }} />
        <SkeletonBox style={{ width: 'min(340px, 90%)', height: 20 }} />
      </PageHeader>
      <MainGrid aria-hidden="true">
        <SidebarWrapper>
          <SurfaceCard $bg="var(--color-bg-surface, #f8f8f7)">
            <div style={{ padding: '24px 18px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
              <SkeletonBox style={{ width: 76, height: 76, borderRadius: '50%' }} />
              <SkeletonBox style={{ width: 80, height: 14 }} />
              <SkeletonBox style={{ width: 140, height: 28 }} />
              <SkeletonBox style={{ width: '100%', height: 44 }} />
              <SkeletonBox style={{ width: '100%', height: 90 }} />
              <SkeletonBox style={{ width: '100%', height: 32 }} />
            </div>
          </SurfaceCard>
          <div style={{ minHeight: 242, padding: 20, display: 'grid', gap: 24, alignContent: 'center' }}>
            <SkeletonBox style={{ width: 80, height: 38 }} /><SkeletonBox style={{ height: 52 }} /><SkeletonBox style={{ height: 4 }} />
          </div>
        </SidebarWrapper>
        <ContentWrapper>
          <div style={{ display: 'flex', gap: 16, height: 46, alignItems: 'center', overflow: 'hidden' }}>
            {[32, 66, 66, 56, 66, 56, 66].map((w, i) => <SkeletonBox key={i} style={{ width: w, height: 16, flexShrink: 0 }} />)}
          </div>
          <SkeletonBox style={{ width: '100%', minHeight: 232, borderRadius: 16 }} />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: 18 }}>
            {[280, 340, 240, 260].map((height, i) => <SkeletonBox key={i} style={{ height, borderRadius: 16 }} />)}
          </div>
        </ContentWrapper>
      </MainGrid>
    </PageContainer>
  );
}

export function CollectionRowsSkeleton({ label }: { label: string }) {
  return <RecordGrid role="status" aria-label={`${label} 불러오는 중`} aria-busy="true">
    {[0, 1, 2, 3].map(i => <CardListRow key={i} $hoverBg="transparent" aria-hidden="true">
      <SkeletonBox style={{ width: 44, height: 44, flexShrink: 0 }} />
      <div style={{ flex: 1, display: 'grid', gap: 8 }}><SkeletonBox style={{ width: '72%', height: 16 }} /><SkeletonBox style={{ width: '42%', height: 13 }} /></div>
      <SkeletonBox style={{ width: 20, height: 20 }} />
    </CardListRow>)}
  </RecordGrid>;
}
