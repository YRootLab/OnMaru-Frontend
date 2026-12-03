'use client';

import { useEffect, useState, type ReactNode } from 'react';
import styled from '@emotion/styled';
import { Link } from '@/i18n/navigation';
import SharedSectionHeading from '@/shared/components/SectionHeading';
import { palette, ringShadow, surface } from '@/design-system/tokens';
import { useDragScroll } from '@/shared/hooks/useDragScroll';
import { useRecentPlacesStore } from '@/features/map/hooks/useRecentPlacesStore';
import { useRecentExplorations } from '../presentation/hooks/useRecentExplorations';
import { useSavedPlaces } from '../presentation/hooks/useSavedPlaces';

const SectionHeader = styled(SharedSectionHeading)`
  margin-bottom: 16px;
`;

const ScrollerBase = styled.div<{ $dragging: boolean }>`
  display: flex;
  gap: 16px;
  overflow-x: auto;
  padding: 6px 2px 10px;
  scrollbar-width: none;
  cursor: ${({ $dragging }) => ($dragging ? 'grabbing' : 'grab')};
  user-select: ${({ $dragging }) => ($dragging ? 'none' : 'auto')};

  &::-webkit-scrollbar { display: none; }
`;

function DragScroller({ children, ariaLabel }: { children: ReactNode; ariaLabel: string }) {
  const { ref, dragging, handlers } = useDragScroll<HTMLDivElement>();
  return (
    <ScrollerBase ref={ref} $dragging={dragging} role="list" aria-label={ariaLabel} {...handlers}>
      {children}
    </ScrollerBase>
  );
}

const JourneyCard = styled(Link)`
  flex: 0 0 min(280px, 78vw);
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 18px 20px;
  border-radius: 18px;
  background: #ffffff;
  box-shadow: ${ringShadow.light.card};
  text-decoration: none;
  color: inherit;
  transition: all 0.28s cubic-bezier(0.16, 1, 0.3, 1);

  &:hover { transform: translateY(-2px); box-shadow: ${ringShadow.light.cardHoverGlow}; }

  [data-theme='dark'] & {
    background: ${surface.dark.surface};
    box-shadow: ${ringShadow.dark.card};
    &:hover { box-shadow: ${ringShadow.dark.cardHoverGlow}; }
  }
`;

const JourneyHint = styled.span`
  align-self: flex-start;
  padding: 3px 9px;
  border-radius: 999px;
  background: ${palette.juhong[50]};
  color: ${palette.juhong[700]};
  font-size: 11px;
  font-weight: 700;

  [data-theme='dark'] & { background: ${palette.juhong[950]}; color: ${palette.juhong[200]}; }
`;

const JourneyTitle = styled.span`
  font-size: 15px;
  font-weight: 700;
  line-height: 1.4;
  letter-spacing: -0.01em;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
`;

const JourneyPreview = styled.span`
  color: #8b95a1;
  font-size: 13px;
  line-height: 1.5;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;

  [data-theme='dark'] & { color: #a1a1aa; }
`;

const PlaceCard = styled(Link)`
  flex: 0 0 168px;
  display: flex;
  flex-direction: column;
  border-radius: 16px;
  overflow: hidden;
  background: #ffffff;
  box-shadow: ${ringShadow.light.card};
  text-decoration: none;
  color: inherit;
  transition: all 0.28s cubic-bezier(0.16, 1, 0.3, 1);

  &:hover { transform: translateY(-2px); box-shadow: ${ringShadow.light.cardHoverGlow}; }

  [data-theme='dark'] & {
    background: ${surface.dark.surface};
    box-shadow: ${ringShadow.dark.card};
    &:hover { box-shadow: ${ringShadow.dark.cardHoverGlow}; }
  }
`;

const PlaceThumb = styled.div<{ $image?: string }>`
  aspect-ratio: 16 / 10;
  background: ${({ $image }) => ($image
    ? `center / cover no-repeat url(${$image})`
    : `linear-gradient(135deg, ${palette.juhong[100]} 0%, ${palette.juhong[200]} 100%)`)};
`;

const PlaceBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 11px 13px 13px;
`;

const PlaceName = styled.span`
  font-size: 13.5px;
  font-weight: 600;
  letter-spacing: -0.01em;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const PlaceAddr = styled.span`
  color: #8b95a1;
  font-size: 11.5px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;

  [data-theme='dark'] & { color: #71717a; }
`;

export default function HomePersonalizedBlocks() {
  // localStorage·세션 기반 개인화라 SSR 결과와 달라 하이드레이션 불일치를 피하려 마운트 후에만 렌더.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const explorations = useRecentExplorations(6);
  const savedPlaces = useSavedPlaces(10);
  const recent = useRecentPlacesStore((s) => s.recent);

  if (!mounted) return null;

  const journeys = explorations.slice(0, 6);
  // 저장한 장소는 "저장한 장소" 블록에서 이미 보이므로 최근 본 목록에서는 제외해 중복을 줄인다.
  const savedIds = new Set(savedPlaces.map((p) => p.id));
  const recentPlaces = recent.filter((p) => !savedIds.has(p.id)).slice(0, 10);

  if (journeys.length === 0 && savedPlaces.length === 0 && recentPlaces.length === 0) {
    return null;
  }

  return (
    <>
      {journeys.length > 0 && (
        <section>
          <SectionHeader title="이어서 볼 여정" subtitle="최근 나눈 대화를 이어가 보세요." />
          <DragScroller ariaLabel="이어서 볼 여정">
            {journeys.map((journey) => (
              <JourneyCard key={journey.explorationId} href={`/journey?exploration=${encodeURIComponent(journey.explorationId)}`} role="listitem" draggable={false}>
                <JourneyHint>이어서</JourneyHint>
                <JourneyTitle>{journey.title}</JourneyTitle>
                <JourneyPreview>{journey.lastUserQueryPreview ?? '여정 대화'}</JourneyPreview>
              </JourneyCard>
            ))}
          </DragScroller>
        </section>
      )}

      {savedPlaces.length > 0 && (
        <section>
          <SectionHeader title="저장한 장소" subtitle="다시 보고 싶었던 곳들이에요." actionLabel="전체 보기" actionHref="/mypage" />
          <DragScroller ariaLabel="저장한 장소">
            {savedPlaces.map((place) => (
              <PlaceCard key={place.id} href={`/discover/places/${encodeURIComponent(place.id)}`} role="listitem" draggable={false}>
                <PlaceThumb $image={place.image} />
                <PlaceBody>
                  <PlaceName>{place.name}</PlaceName>
                  {place.addr && <PlaceAddr>{place.addr}</PlaceAddr>}
                </PlaceBody>
              </PlaceCard>
            ))}
          </DragScroller>
        </section>
      )}

      {recentPlaces.length > 0 && (
        <section>
          <SectionHeader title="최근 본 장소" subtitle="방금 둘러본 곳으로 다시 가볼까요." />
          <DragScroller ariaLabel="최근 본 장소">
            {recentPlaces.map((place) => (
              <PlaceCard key={place.id} href={`/discover/places/${encodeURIComponent(place.id)}`} role="listitem" draggable={false}>
                <PlaceThumb $image={place.image} />
                <PlaceBody>
                  <PlaceName>{place.name}</PlaceName>
                  {place.addr && <PlaceAddr>{place.addr}</PlaceAddr>}
                </PlaceBody>
              </PlaceCard>
            ))}
          </DragScroller>
        </section>
      )}
    </>
  );
}
