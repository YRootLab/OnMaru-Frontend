'use client';

import { useLocale, useTranslations } from 'next-intl';
import RailNavigation from '@/shared/components/RailNavigation';
import { useEffect, useState, type ReactNode } from 'react';
import styled from '@emotion/styled';
import { Link } from '@/i18n/navigation';
import SharedSectionHeading from '@/shared/components/SectionHeading';
import { palette, ringShadow, surface } from '@/design-system/tokens';
import { useDragScroll } from '@/shared/hooks/useDragScroll';
import { localizeKoreanAddress, localizeKoreanPlaceName } from '@/shared/utils/romanizeKorean';
import { useRecentPlacesStore } from '@/features/map/public/stores';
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
  return (
    <RailNavigation label={ariaLabel}>
      <ScrollerBase data-rail-viewport ref={ref} $dragging={dragging} role="list" aria-label={ariaLabel} {...handlers}>
        {children}
      </ScrollerBase>
    </RailNavigation>
  );
}

const JourneyHeading = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 12px;
  a {
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    color: inherit;
  }
  a:hover, a:focus-visible { background: rgba(128,128,128,.1); }
`;

const JourneyGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;

  @media (max-width: 610px) { grid-template-columns: minmax(0, 1fr); gap: 8px; }
`;

const JourneyCard = styled(Link)`
  display: grid;
  grid-template-columns: minmax(0, 1fr) 18px;
  align-items: center;
  gap: 7px 14px;
  padding: 17px 20px;
  border: 1px solid #e9e6e2;
  border-radius: var(--radius-lg);
  background: #fff;
  text-decoration: none;
  color: inherit;
  transition: background 180ms ease, border-color 180ms ease;
  strong {
    font-size: 16px;
    line-height: 1.45;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  span { font-size: 13px; color: #65615e; line-height: 1.5; }
  svg { grid-column: 2; grid-row: 1 / 3; color: #88796d; }
  &:hover, &:focus-visible { background: #fff9f3; border-color: #debfab; }
  &:focus-visible { outline: 2px solid #98522f; outline-offset: 2px; }
  [data-theme='dark'] & {
    background: ${surface.dark.surface};
    border-color: #404044;
    span, svg { color: #c3bfba; }
    &:hover { border-color: #be947a; }
  }
  @media(max-width:610px) { padding: 13px 16px; gap: 4px 12px; }
`;

const PlaceCard = styled(Link)`
  flex: 0 0 168px;
  display: flex;
  flex-direction: column;
  border-radius: var(--radius-lg);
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
  font-weight: 500;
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
  const t = useTranslations('home');
  const locale = useLocale();
  const dateFormat = new Intl.DateTimeFormat(locale, {month:'short', day:'numeric'});
  // localStorage·세션 기반 개인화라 SSR 결과와 달라 하이드레이션 불일치를 피하려 마운트 후에만 렌더.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const explorations = useRecentExplorations(2);
  const savedPlaces = useSavedPlaces(10);
  const recent = useRecentPlacesStore((s) => s.recent);

  if (!mounted) return null;

  const journeys = explorations.slice(0, 2);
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
          <JourneyHeading>
            <SectionHeader title={t('recentJourneys')} subtitle={t('recentJourneysSubtitle')} />
            <Link href="/journey?history=open" aria-label={t('historyLabel')} title={t('historyLabel')}>
              <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 12h16m-7-7 7 7-7 7" />
              </svg>
            </Link>
          </JourneyHeading>
          <JourneyGrid>
            {journeys.map((journey) => {
              const question = journey.lastUserQueryPreview?.trim() || journey.title || t('pastJourney');
              const updated = Date.parse(journey.updatedAt);
              const detail = journey.latestRunStatus === 'FAILED' ? t('failedJourney')
                : journey.candidateCount > 0 ? t('recommendedPlaces', {count: journey.candidateCount}) : null;
              return (
                <JourneyCard key={journey.explorationId} title={question}
                  href={`/journey?exploration=${encodeURIComponent(journey.explorationId)}`}>
                  <strong>{question}</strong>
                  <span>{[Number.isFinite(updated) && dateFormat.format(updated), detail].filter(Boolean).join(' · ')}</span>
                  <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <path d="m7 4 6 6-6 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </JourneyCard>
              );
            })}
          </JourneyGrid>
        </section>
      )}

      {savedPlaces.length > 0 && (
        <section>
          <SectionHeader title={t('savedPlaces')} subtitle={t('savedSubtitle')} actionLabel={t('seeAll')} actionHref="/mypage" />
          <DragScroller ariaLabel={t('savedPlaces')}>
            {savedPlaces.map((place) => (
              <PlaceCard key={place.id} href={`/discover/places/${encodeURIComponent(place.id)}`} role="listitem" draggable={false}>
                <PlaceThumb $image={place.image} />
                <PlaceBody>
                  <PlaceName>{localizeKoreanPlaceName(place.name, locale)}</PlaceName>
                  {place.addr && <PlaceAddr>{localizeKoreanAddress(place.addr, locale)}</PlaceAddr>}
                </PlaceBody>
              </PlaceCard>
            ))}
          </DragScroller>
        </section>
      )}

      {recentPlaces.length > 0 && (
        <section>
          <SectionHeader title={t('recentPlaces')} subtitle={t('recentSubtitle')} />
          <DragScroller ariaLabel={t('recentPlaces')}>
            {recentPlaces.map((place) => (
              <PlaceCard key={place.id} href={`/discover/places/${encodeURIComponent(place.id)}`} role="listitem" draggable={false}>
                <PlaceThumb $image={place.image} />
                <PlaceBody>
                  <PlaceName>{localizeKoreanPlaceName(place.name, locale)}</PlaceName>
                  {place.addr && <PlaceAddr>{localizeKoreanAddress(place.addr, locale)}</PlaceAddr>}
                </PlaceBody>
              </PlaceCard>
            ))}
          </DragScroller>
        </section>
      )}
    </>
  );
}
