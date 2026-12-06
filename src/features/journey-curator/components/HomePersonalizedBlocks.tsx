'use client';

import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowLeft01Icon, ArrowRight01Icon } from '@hugeicons/core-free-icons';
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

/** '이번 주 추천 코스'와 같은 방식: 넘칠 때만 좌우 버튼과 가장자리 흐림을 보여 준다. */
function DragScroller({ children, ariaLabel }: { children: ReactNode; ariaLabel: string }) {
  const { ref, dragging, handlers } = useDragScroll<HTMLDivElement>();
  const [edges, setEdges] = useState({ atStart: true, atEnd: true });
  const sync = useCallback(() => {
    const node = ref.current;
    if (!node) return;
    setEdges({ atStart: node.scrollLeft <= 2, atEnd: node.scrollLeft + node.clientWidth >= node.scrollWidth - 2 });
  }, [ref]);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    sync();
    node.addEventListener('scroll', sync, { passive: true });
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(sync) : null;
    observer?.observe(node);
    return () => {
      node.removeEventListener('scroll', sync);
      observer?.disconnect();
    };
  }, [ref, sync, children]);
  const move = (direction: 1 | -1) => {
    const node = ref.current;
    if (!node) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    node.scrollBy({ left: direction * node.clientWidth * 0.8, behavior: reduce ? 'auto' : 'smooth' });
  };
  const overflow = !(edges.atStart && edges.atEnd);
  return (
    <ScrollerStage $showLeading={!edges.atStart} $showTrailing={!edges.atEnd}>
      {overflow && (
        <ScrollerArrow type="button" data-direction="prev" aria-label={`${ariaLabel} 이전`} disabled={edges.atStart} onClick={() => move(-1)}>
          <HugeiconsIcon icon={ArrowLeft01Icon} size={17} aria-hidden="true" />
        </ScrollerArrow>
      )}
      <ScrollerBase ref={ref} $dragging={dragging} role="list" aria-label={ariaLabel} {...handlers}>
        {children}
      </ScrollerBase>
      {overflow && (
        <ScrollerArrow type="button" data-direction="next" aria-label={`${ariaLabel} 다음`} disabled={edges.atEnd} onClick={() => move(1)}>
          <HugeiconsIcon icon={ArrowRight01Icon} size={17} aria-hidden="true" />
        </ScrollerArrow>
      )}
    </ScrollerStage>
  );
}

const ScrollerStage = styled.div<{ $showLeading: boolean; $showTrailing: boolean }>`
  position: relative;
  &::before,
  &::after {
    position: absolute;
    top: 0;
    bottom: 10px;
    z-index: 10;
    width: 48px;
    pointer-events: none;
    content: '';
    transition: opacity 0.2s ease;
  }
  &::before {
    left: -2px;
    opacity: ${({ $showLeading }) => ($showLeading ? 1 : 0)};
    background: linear-gradient(90deg, #ffffff 0%, rgba(255, 255, 255, 0) 100%);
  }
  &::after {
    right: -2px;
    opacity: ${({ $showTrailing }) => ($showTrailing ? 1 : 0)};
    background: linear-gradient(270deg, #ffffff 0%, rgba(255, 255, 255, 0) 100%);
  }
  [data-theme='dark'] &::before { background: linear-gradient(90deg, ${surface.dark.surface} 0%, rgba(23, 30, 43, 0) 100%); }
  [data-theme='dark'] &::after { background: linear-gradient(270deg, ${surface.dark.surface} 0%, rgba(23, 30, 43, 0) 100%); }
`;

const ScrollerArrow = styled.button`
  position: absolute;
  z-index: 30;
  top: calc(50% - 4px);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border: 1px solid rgba(25, 31, 40, 0.1);
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.94);
  color: #191f28;
  box-shadow: 0 4px 10px rgba(25, 31, 40, 0.08);
  cursor: pointer;
  transform: translate(-50%, -50%);
  &:disabled { opacity: 0.3; cursor: default; }
  &[data-direction='prev'] { left: 0; }
  &[data-direction='next'] { right: 0; transform: translate(50%, -50%); }
  [data-theme='dark'] & { border-color: rgba(255, 255, 255, 0.12); background: rgba(23, 30, 43, 0.94); color: #f8f9fa; }
  @media (max-width: 640px) { display: none; }
`;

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
