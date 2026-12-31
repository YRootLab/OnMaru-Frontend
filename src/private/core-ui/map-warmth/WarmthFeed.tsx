'use client';

import { useLocale } from 'next-intl';
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { HugeiconsIcon } from '@hugeicons/react'
import { FlameIcon, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, MessageCircleIcon, LandmarkIcon, Home01Icon, UtensilsIcon, Coffee01Icon, ShoppingBag01Icon } from '@hugeicons/core-free-icons'
import { meok } from '@/design-system/tokens';
import { useMapStore, DEFAULT_CENTER } from '@/features/map/public/stores';
import { countByPlace, toReview, filterByPeriod, selectTopHeatSpot } from '@/features/map/public/warmth';
import { useVisitReviewFeed } from '@/features/visit-review/presentation/useVisitReviewFeed';
import { useVisitReviewRegions } from '@/features/visit-review/public/forms';
import DateScrubber from './DateScrubber';
import WarmthCard from './WarmthCard';
import { WarmthFeedSkeletonList } from './WarmthCardSkeleton';
import { OniSearchEmpty } from '@/shared/components/OniSearchEmpty';
import {
  FeedContainer,
  StickyTop,
  SectionHeader,
  SectionTitleGroup,
  SectionTitle,
  RegionCarouselWrapper,
  RegionScroller,
  RegionChip,
  RegionArrowBtn,
  FeaturedPlaceArea,
  ScrubberSection,
  FeaturedCard,
  FeaturedLeft,
  FeaturedIconBox,
  FeaturedInfo,
  FeaturedRank,
  FeaturedName,
  FeaturedMeta,
  MoreBtn,
  ReviewSectionHeader,
  ReviewSectionTitle,
  SortWrapper,
  SortSelect,
  SortChevron,
  FeedScroll,
  PaginationWrapper,
  PageNavBtn,
  PageNumberGroup,
  PageNumberBtn,
  OniBannerArea,
  OniBannerCard,
  OniBannerTextCol,
  OniBannerTitle,
  OniBannerDesc,
  OniBannerMascotWrapper,
  OniBannerMascot,
  OniBannerShadow,
} from './WarmthFeed.styles';



function renderPlaceIcon(type: string) {
  if (type.includes('스테이') || type.includes('숙소') || type.includes('고택')) {
    return <HugeiconsIcon icon={Home01Icon} size={20} strokeWidth={2} />;
  }
  if (type.includes('음식') || type.includes('식당')) {
    return <HugeiconsIcon icon={UtensilsIcon} size={20} strokeWidth={2} />;
  }
  if (type.includes('카페') || type.includes('다원')) {
    return <HugeiconsIcon icon={Coffee01Icon} size={20} strokeWidth={2} />;
  }
  if (type.includes('시장')) {
    return <HugeiconsIcon icon={ShoppingBag01Icon} size={20} strokeWidth={2} />;
  }
  return <HugeiconsIcon icon={LandmarkIcon} size={20} strokeWidth={2} />;
}

export default function WarmthFeed() {
  const english = useLocale() === 'en';
  const map = useMapStore((s) => s.map);
  const items = useMapStore((s) => s.items);
  const setSelectedId = useMapStore((s) => s.setSelectedId);
  const setDetailId = useMapStore((s) => s.setDetailId);
  const setPopularPanelOpen = useMapStore((s) => s.setPopularPanelOpen);
  const setHoveredId = useMapStore((s) => s.setHoveredId);
  const setSheetSnap = useMapStore((s) => s.setSheetSnap);
  const setWarmths = useMapStore((s) => s.setWarmths);
  const heatSpots = useMapStore((s) => s.heatSpots);
  const warmthCongestionFilter = useMapStore((s) => s.warmthCongestionFilter);







  const storedWarmths = useMapStore((s) => s.warmths);
  const period = useMapStore((s) => s.warmthPeriod);
  const [selectedRegion, setSelectedRegion] = useState('all');
  const serverRegions = useVisitReviewRegions();
  const {
    data: serverWarmths,
    loading: reviewsLoading,
    error: reviewsError,
    reload: reloadReviews,
  } = useVisitReviewFeed(selectedRegion === 'all' ? undefined : selectedRegion);
  const regionOptions = useMemo(
    () => [
      { id: 'all', label: '전국' },
      ...serverRegions.map((item) => ({
        id: item.region.regionCode,
        label: item.region.name,
      })),
    ],
    [serverRegions],
  );
  const selectedRegionLabel = regionOptions.find((item) => item.id === selectedRegion)?.label ?? '선택 지역';
  const allWarmths = serverWarmths ?? storedWarmths;
  const warmths = useMemo(() => filterByPeriod(allWarmths, period), [allWarmths, period]);
  const [sortOrder, setSortOrder] = useState<'recent' | 'place'>('recent');
  const [currentPage, setCurrentPage] = useState(1);
  const feedTopRef = useRef<HTMLDivElement>(null);
  const regionScrollerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const curatorInfo = useMemo(() => {
    switch (warmthCongestionFilter) {
      case 'busy':
        return {
          title: '흥겨운 온기가 모이는 곳',
    
          desc: '사람들의 발길과 정겨운 소리가 가득한 활기찬 한옥이에요!',
          image: '/images/character/Oni_sogo.png',
        };
      case 'quiet':
        return {
          title: '차분하게 사색하기 좋은 시간',
       
          desc: '따뜻한 차 한잔과 함께 호젓하게 툇마루에 머물러 보세요.',
          image: '/images/character/Oni_tea.png',
        };
      case 'today':
        return {
          title: '오늘 전해진 생생한 온기',
          
          desc: '방문객들이 방금 남겨준 따스한 후기들을 만나보세요.',
          image: '/images/character/Oni_today.png',
        };
      case 'mine':
        return {
          title: '내가 남긴 소중한 기억',
          desc: '장소에 머물며 남겨둔 나의 온기 기록들이에요.',
          image: '/images/character/Oni_myStory.png',
        };
      default:
        return {
          title: (english ? 'Follow travelers’ stories' : '온기 따라 걷는 한옥 여행'),
          desc: '방문객 관측과 이곳에 남긴 이야기를 안내해 드릴게요!',
          image: '/images/character/Oni_total.png',
        };
    }
  }, [warmthCongestionFilter]);

  useEffect(() => {
    if (serverWarmths !== null) setWarmths(serverWarmths);
  }, [serverWarmths, setWarmths]);

  const checkScrollArrows = () => {
    const el = regionScrollerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 6);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 6);
  };

  useEffect(() => {
    checkScrollArrows();
    const el = regionScrollerRef.current;
    if (!el) return;
    const handleResize = () => checkScrollArrows();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleRegionScroll = (direction: 'left' | 'right') => {
    const el = regionScrollerRef.current;
    if (!el) return;
    const delta = direction === 'left' ? -200 : 200;
    el.scrollBy({ left: delta, behavior: 'smooth' });
    setTimeout(checkScrollArrows, 320);
  };

  const handleRegionClick = (regionId: string) => {
    setSelectedRegion(regionId);
    if (regionId === 'all' && map && window.kakao?.maps?.LatLng) {
      map.panTo(new window.kakao.maps.LatLng(DEFAULT_CENTER.lat, DEFAULT_CENTER.lng));
      map.setLevel?.(11);
    }
  };

  const reviews = useMemo(() => warmths.map(toReview), [warmths]);


  const topPlace = useMemo(() => {
    const spot = selectTopHeatSpot(heatSpots);
    if (!spot) return null;
    return {
      placeId: spot.placeId,
      placeName: spot.name,
      visitorCount: spot.visitorCount,
      region: spot.district,
      lat: spot.lat,
      lng: spot.lng,
    };
  }, [heatSpots]);

  const filteredReviews = useMemo(() => {
    let list = reviews;


    if (warmthCongestionFilter === 'busy') {
      list = list.filter((r) => r.crowdMood === '북적' || r.mood >= 4);
    } else if (warmthCongestionFilter === 'quiet') {
      list = list.filter((r) => r.crowdMood === '한적' || r.mood <= 2);
    } else if (warmthCongestionFilter === 'today') {
      const ONE_DAY = 86_400_000;
      const now = Date.now();
      list = list.filter((r) => now - Date.parse(r.createdAt) < ONE_DAY);
    } else if (warmthCongestionFilter === 'mine') {
      list = list.filter((r) => r.mine === true);
    }

    if (sortOrder === 'place') {
      const counts = countByPlace(warmths);
      return [...list].sort((a, b) => {
        const ca = counts.get(a.placeId)?.count ?? 0;
        const cb = counts.get(b.placeId)?.count ?? 0;
        if (cb !== ca) return cb - ca;
        return Date.parse(b.createdAt) - Date.parse(a.createdAt);
      });
    }

    return [...list].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  }, [reviews, warmths, selectedRegion, sortOrder, warmthCongestionFilter]);

  const REVIEWS_PER_PAGE = 6;


  useEffect(() => {
    setCurrentPage(1);
  }, [selectedRegion, sortOrder, warmthCongestionFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredReviews.length / REVIEWS_PER_PAGE));
  const validPage = Math.min(currentPage, totalPages);

  const paginatedReviews = useMemo(() => {
    const start = (validPage - 1) * REVIEWS_PER_PAGE;
    return filteredReviews.slice(start, start + REVIEWS_PER_PAGE);
  }, [filteredReviews, validPage]);

  const pageNumbers = useMemo(() => {
    const maxVisible = 5;
    let start = Math.max(1, validPage - Math.floor(maxVisible / 2));
    let end = start + maxVisible - 1;
    if (end > totalPages) {
      end = totalPages;
      start = Math.max(1, end - maxVisible + 1);
    }
    const pages: number[] = [];
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  }, [validPage, totalPages]);

  const handlePageChange = (page: number) => {
    const target = Math.max(1, Math.min(page, totalPages));
    setCurrentPage(target);
    if (feedTopRef.current) {
      feedTopRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handlePlaceClick = (placeId: string, placeName: string, lat?: number, lng?: number) => {
    const matched = items.find(
      (i) => i.id === placeId || i.name.includes(placeName) || placeName.includes(i.name),
    );

    if (matched) {
      setSelectedId(matched.id);
      setDetailId(matched.id);
      if (map && window.kakao?.maps?.LatLng) {
        map.panTo(new window.kakao.maps.LatLng(matched.lat, matched.lng));
      }
    } else if (lat !== undefined && lng !== undefined && map && window.kakao?.maps?.LatLng) {
      setSelectedId(placeId);
      map.panTo(new window.kakao.maps.LatLng(lat, lng));
    }

    setSheetSnap('half');
  };

  return (
    <FeedContainer>
      <StickyTop>
        <SectionHeader>
          <SectionTitleGroup>
            <HugeiconsIcon icon={FlameIcon} size={18} strokeWidth={2} color="#FF6B00" />
            <SectionTitle>{(english ? 'Popular places now' : '실시간 방문객 집중 명소')}</SectionTitle>
          </SectionTitleGroup>
        </SectionHeader>

        {}
        <RegionCarouselWrapper>
          {canScrollLeft && (
            <RegionArrowBtn
              type="button"
              $direction="left"
              onClick={() => handleRegionScroll('left')}
              aria-label="이전 지역 보기"
              title="이전 지역 보기"
            >
              <HugeiconsIcon icon={ChevronLeftIcon} size={17} strokeWidth={2} />
            </RegionArrowBtn>
          )}

          <RegionScroller
            ref={regionScrollerRef}
            onScroll={checkScrollArrows}
            role="tablist"
            aria-label="지역별 필터"
          >
            {regionOptions.map((reg) => {
              const active = selectedRegion === reg.id;
              return (
                <RegionChip
                  key={reg.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  $active={active}
                  onClick={() => handleRegionClick(reg.id)}
                >
                  {reg.label}
                </RegionChip>
              );
            })}
          </RegionScroller>

          {canScrollRight && (
            <RegionArrowBtn
              type="button"
              $direction="right"
              onClick={() => handleRegionScroll('right')}
              aria-label="다음 지역 보기"
              title="다음 지역 보기"
            >
              <HugeiconsIcon icon={ChevronRightIcon} size={17} strokeWidth={2} />
            </RegionArrowBtn>
          )}
        </RegionCarouselWrapper>
      </StickyTop>

      {/* 도슨트 온이 실시간 큐레이션 배너 */}
      <OniBannerArea>
        <OniBannerCard>
          <OniBannerTextCol>
            <OniBannerTitle>{curatorInfo.title}</OniBannerTitle>
            <OniBannerDesc>{curatorInfo.desc}</OniBannerDesc>
          </OniBannerTextCol>
          <OniBannerMascotWrapper>
            <OniBannerMascot
              key={curatorInfo.image}
              src={curatorInfo.image}
              alt={curatorInfo.title}
              width={72}
              height={72}
            />
            <OniBannerShadow />
          </OniBannerMascotWrapper>
        </OniBannerCard>
      </OniBannerArea>

      {topPlace && (
        <FeaturedPlaceArea>
          <FeaturedCard>
            <FeaturedLeft
              type="button"
              onClick={() =>
                handlePlaceClick(topPlace.placeId, topPlace.placeName, topPlace.lat, topPlace.lng)
              }
              title="장소 상세 보기"
            >
              <FeaturedIconBox>{renderPlaceIcon(topPlace.placeName)}</FeaturedIconBox>
              <FeaturedInfo>
                <FeaturedRank>
                  <HugeiconsIcon icon={FlameIcon} size={12} strokeWidth={2} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 4 }} />
                  <span>{(english ? 'Most visited now' : '지금 가장 많은 분이 찾은 곳')}</span>
                </FeaturedRank>
                <FeaturedName>{topPlace.placeName}</FeaturedName>
                <FeaturedMeta>
                  {[topPlace.region, `방문 ${topPlace.visitorCount.toLocaleString()}명`].filter(Boolean).join(' · ')}
                </FeaturedMeta>
              </FeaturedInfo>
            </FeaturedLeft>

            <MoreBtn
              type="button"
              onClick={() => {
                setPopularPanelOpen(true);
                setSheetSnap('half');
              }}
              title="인기 장소 순위 보기"
            >
              <span>{(english ? 'More' : '더보기')}</span>
              <HugeiconsIcon icon={ChevronRightIcon} size={13} strokeWidth={2} />
            </MoreBtn>
          </FeaturedCard>
        </FeaturedPlaceArea>
      )}

      {}
      <ScrubberSection>
        <DateScrubber embedded />
      </ScrubberSection>


      <ReviewSectionHeader>
        <ReviewSectionTitle>
          <HugeiconsIcon icon={MessageCircleIcon} size={16} strokeWidth={2} color={meok[700]} />
          <span>{(english ? 'Traveler reviews' : '다녀간 분들의 온기 이야기')}</span>
        </ReviewSectionTitle>

        <SortWrapper>
          <SortSelect
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as 'recent' | 'place')}
            aria-label="온기 정렬 방식"
          >
            <option value="recent">{(english ? 'Newest' : '최신순')}</option>
            <option value="place">{(english ? 'Most reviewed' : '이야기 많은 곳')}</option>
          </SortSelect>
          <SortChevron icon={ChevronDownIcon} size={14} strokeWidth={2} />
        </SortWrapper>
      </ReviewSectionHeader>

      <FeedScroll>
        <div ref={feedTopRef} />
        {reviewsLoading && allWarmths.length === 0 ? (
          <WarmthFeedSkeletonList count={3} />
        ) : reviewsError && filteredReviews.length === 0 ? (
          <OniSearchEmpty
            size="md"
            title="온기 이야기를 불러오지 못했어요"
            description="네트워크 연결을 확인하거나 다시 시도해 주세요."
            action={
              <button
                type="button"
                onClick={reloadReviews}
                style={{
                  marginTop: 12,
                  padding: '8px 18px',
                  borderRadius: 9999,
                  border: 'none',
                  background: 'rgba(78, 89, 104, 0.08)',
                  color: meok[800],
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                {(english ? 'Retry' : '다시 시도')}
              </button>
            }
          />
        ) : filteredReviews.length === 0 ? (
          <OniSearchEmpty
            size="md"
            title={
              warmthCongestionFilter === 'mine'
                ? '아직 남긴 온기가 없어요'
                : selectedRegion === 'all'
                  ? '조건에 맞는 이야기가 아직 없어요'
                  : `${selectedRegionLabel}에 남겨진 온기가 아직 없어요`
            }
            description={(english ? 'Share the first story.' : '첫 번째 이야기를 남겨보세요.')}
          />
        ) : (
          <>
            {paginatedReviews.map((review) => (
              <WarmthCard
                key={review.id}
                review={review}
                onHover={(id) => setHoveredId(id)}
              />
            ))}

            {totalPages > 1 && (
              <PaginationWrapper role="navigation" aria-label="온기 피드 페이지네이션">
                <PageNavBtn
                  type="button"
                  onClick={() => handlePageChange(validPage - 1)}
                  disabled={validPage <= 1}
                  aria-label="이전 페이지로 이동"
                >
                  <HugeiconsIcon icon={ChevronLeftIcon} size={15} strokeWidth={2} />
                  <span>{(english ? 'Previous' : '이전')}</span>
                </PageNavBtn>

                <PageNumberGroup>
                  {pageNumbers.map((p) => (
                    <PageNumberBtn
                      key={p}
                      type="button"
                      $active={p === validPage}
                      onClick={() => handlePageChange(p)}
                      aria-current={p === validPage ? 'page' : undefined}
                      aria-label={`${p} 페이지로 이동`}
                    >
                      {p}
                    </PageNumberBtn>
                  ))}
                </PageNumberGroup>

                <PageNavBtn
                  type="button"
                  onClick={() => handlePageChange(validPage + 1)}
                  disabled={validPage >= totalPages}
                  aria-label="다음 페이지로 이동"
                >
                  <span>{(english ? 'Next' : '다음')}</span>
                  <HugeiconsIcon icon={ChevronRightIcon} size={15} strokeWidth={2} />
                </PageNavBtn>
              </PaginationWrapper>
            )}
          </>
        )}
      </FeedScroll>
    </FeedContainer>
  );
}
