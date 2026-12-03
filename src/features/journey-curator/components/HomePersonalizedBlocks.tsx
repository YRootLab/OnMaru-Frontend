'use client';

import { useEffect, useState } from 'react';
import styled from '@emotion/styled';
import { Link } from '@/i18n/navigation';
import SharedSectionHeading from '@/shared/components/SectionHeading';
import { surface } from '@/design-system/tokens';
import { useBookmarkStore } from '@/features/map/hooks/useBookmarkStore';
import { useRecentPlacesStore } from '@/features/map/hooks/useRecentPlacesStore';
import { useRecentExplorations } from '../presentation/hooks/useRecentExplorations';

const SectionHeader = styled(SharedSectionHeading)`
  margin-bottom: 16px;
`;

const Scroller = styled.div`
  display: flex;
  gap: 14px;
  overflow-x: auto;
  padding: 4px 2px 8px;
  scroll-snap-type: x proximity;
  scrollbar-width: none;

  &::-webkit-scrollbar { display: none; }

  & > * { scroll-snap-align: start; }
`;

const JourneyCard = styled(Link)`
  flex: 0 0 min(280px, 78vw);
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px 18px;
  border-radius: 16px;
  border: 1px solid #ececea;
  background: linear-gradient(180deg, #fff7f2 0%, #ffffff 100%);
  text-decoration: none;
  color: inherit;
  transition: transform 0.15s ease, box-shadow 0.15s ease;

  &:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(0, 0, 0, 0.06); }

  [data-theme='dark'] & {
    border-color: rgba(255, 255, 255, 0.1);
    background: ${surface.dark.card};
  }
`;

const JourneyHint = styled.span`
  align-self: flex-start;
  padding: 2px 8px;
  border-radius: 999px;
  background: #FFE9DC;
  color: #CC4300;
  font-size: 11px;
  font-weight: 600;

  [data-theme='dark'] & { background: rgba(255, 106, 16, 0.18); color: #FFB380; }
`;

const JourneyTitle = styled.span`
  font-size: 14.5px;
  font-weight: 700;
  line-height: 1.4;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
`;

const JourneyPreview = styled.span`
  color: #777;
  font-size: 12.5px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;

  [data-theme='dark'] & { color: rgba(216, 229, 255, 0.6); }
`;

const PlaceCard = styled(Link)`
  flex: 0 0 160px;
  display: flex;
  flex-direction: column;
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid #ececea;
  background: #fff;
  text-decoration: none;
  color: inherit;
  transition: transform 0.15s ease, box-shadow 0.15s ease;

  &:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(0, 0, 0, 0.06); }

  [data-theme='dark'] & { border-color: rgba(255, 255, 255, 0.1); background: ${surface.dark.card}; }
`;

const PlaceThumb = styled.div<{ $image?: string }>`
  aspect-ratio: 16 / 10;
  background: ${({ $image }) => ($image
    ? `center / cover no-repeat url(${$image})`
    : 'linear-gradient(135deg, #ffd9c0 0%, #f4a98a 100%)')};
`;

const PlaceBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 10px 12px 12px;
`;

const PlaceName = styled.span`
  font-size: 13px;
  font-weight: 600;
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
  const bookmarks = useBookmarkStore((s) => s.bookmarks);
  const recent = useRecentPlacesStore((s) => s.recent);

  if (!mounted) return null;

  const journeys = explorations.slice(0, 6);
  const savedPlaces = bookmarks.slice(0, 10);
  // 저장한 장소는 "저장한 장소" 블록에서 이미 보이므로 최근 본 목록에서는 제외해 중복을 줄인다.
  const savedIds = new Set(savedPlaces.map((b) => b.id));
  const recentPlaces = recent.filter((p) => !savedIds.has(p.id)).slice(0, 10);

  if (journeys.length === 0 && savedPlaces.length === 0 && recentPlaces.length === 0) {
    return null;
  }

  return (
    <>
      {journeys.length > 0 && (
        <section>
          <SectionHeader title="이어서 볼 여정" subtitle="최근 나눈 대화를 이어가 보세요." />
          <Scroller>
            {journeys.map((journey) => (
              <JourneyCard key={journey.explorationId} href={`/journey?exploration=${encodeURIComponent(journey.explorationId)}`}>
                <JourneyHint>이어서</JourneyHint>
                <JourneyTitle>{journey.title}</JourneyTitle>
                <JourneyPreview>{journey.lastUserQueryPreview ?? '여정 대화'}</JourneyPreview>
              </JourneyCard>
            ))}
          </Scroller>
        </section>
      )}

      {savedPlaces.length > 0 && (
        <section>
          <SectionHeader title="저장한 장소" subtitle="다시 보고 싶었던 곳들이에요." actionLabel="전체 보기" actionHref="/discover" />
          <Scroller>
            {savedPlaces.map((place) => (
              <PlaceCard key={place.id} href={`/discover/places/${encodeURIComponent(place.id)}`}>
                <PlaceThumb $image={place.image} />
                <PlaceBody>
                  <PlaceName>{place.name}</PlaceName>
                  {place.addr && <PlaceAddr>{place.addr}</PlaceAddr>}
                </PlaceBody>
              </PlaceCard>
            ))}
          </Scroller>
        </section>
      )}

      {recentPlaces.length > 0 && (
        <section>
          <SectionHeader title="최근 본 장소" subtitle="방금 둘러본 곳으로 다시 가볼까요." />
          <Scroller>
            {recentPlaces.map((place) => (
              <PlaceCard key={place.id} href={`/discover/places/${encodeURIComponent(place.id)}`}>
                <PlaceThumb $image={place.image} />
                <PlaceBody>
                  <PlaceName>{place.name}</PlaceName>
                  {place.addr && <PlaceAddr>{place.addr}</PlaceAddr>}
                </PlaceBody>
              </PlaceCard>
            ))}
          </Scroller>
        </section>
      )}
    </>
  );
}
