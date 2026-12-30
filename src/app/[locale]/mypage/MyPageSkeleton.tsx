import { PageContainer, PageHeader, SkeletonBox, MainGrid, SidebarWrapper, SurfaceCard, ContentWrapper } from './MyPage.styles';

export function MyPageSkeleton() {
  return (
    <PageContainer>
      <PageHeader>
        <SkeletonBox style={{ width: 120, height: 24, borderRadius: 9999 }} />
        <SkeletonBox style={{ width: 220, height: 38 }} />
        <SkeletonBox style={{ width: 340, height: 18 }} />
      </PageHeader>

      <MainGrid>
        <SidebarWrapper>
          <SurfaceCard $bg="rgba(128,128,128,0.05)">
            <div style={{ padding: '32px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
              <SkeletonBox style={{ width: 96, height: 96, borderRadius: '50%' }} />
              <SkeletonBox style={{ width: 80, height: 14 }} />
              <SkeletonBox style={{ width: 140, height: 24 }} />
              <SkeletonBox style={{ width: 110, height: 36, borderRadius: 12 }} />
              <SkeletonBox style={{ width: '100%', height: 60, borderRadius: 16 }} />
            </div>
          </SurfaceCard>
        </SidebarWrapper>

        <ContentWrapper>
          <div style={{ display: 'flex', gap: '8px' }}>
            {[80, 90, 100, 80].map((w, i) => (
              <SkeletonBox key={i} style={{ width: w, height: 40, borderRadius: 9999 }} />
            ))}
          </div>
          {[220, 180, 240].map((h, i) => (
            <SurfaceCard key={i} $bg="rgba(128,128,128,0.05)">
              <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <SkeletonBox style={{ width: 120, height: 20 }} />
                <SkeletonBox style={{ width: '100%', height: h - 60, borderRadius: 12 }} />
              </div>
            </SurfaceCard>
          ))}
        </ContentWrapper>
      </MainGrid>
    </PageContainer>
  );
}
