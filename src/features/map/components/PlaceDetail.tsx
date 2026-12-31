'use client';

import { useExploreCopy } from '@/i18n/useExploreCopy';
import { useLocale, useTranslations } from 'next-intl';
import { usePlanMap } from '../hooks/usePlanMap';
import WalkPanel from './WalkPanel';
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { HugeiconsIcon } from '@hugeicons/react'
import { AlertCircleIcon, Award01Icon, Bookmark01Icon, Camera01Icon, Cancel01Icon, Car01Icon, CheckIcon, CheckmarkCircle01Icon, ChevronDownIcon, ChevronLeftIcon, ChevronUpIcon, Compass01Icon, FlameIcon, HeadphonesIcon, Navigation01Icon, RotateCcwIcon, Share01Icon, Ticket01Icon } from '@hugeicons/core-free-icons'
import { logger } from '@/lib/log';
import { lightPalette, palette, meok } from '@/design-system/tokens';
import { useSorimaruPlaceStory } from '@/features/sorimaru-audio/public/explore';
import { useSorimaruAudioStore } from '@/features/sorimaru-audio/public/player';
import { useMapStore } from '@/features/map/hooks/useMapStore';
import { useBookmarkStore } from '@/features/map/hooks/useBookmarkStore';
import { usePlaceDetail } from '@/features/map/hooks/usePlaceDetail';
import {
  mapInfoPlaceToItem,
  mapInfoCategoryToPlaceCategory,
  selectInfoMarkerItems,
} from '@/features/map/services/infoMarker.service';
import { useStampStore, useStampCheckIn, useStampEligibility } from '@/features/stamp/public/activity';
import { calculateTravelEstimate, formatTravelEstimate, isTraditionalPlace } from '@/features/map/utils/geo';
import { containsHangul, localizeKoreanAddress, localizeKoreanPlaceName } from '@/shared/utils/romanizeKorean';
import { createKakaoNavigationLinks } from '@/features/map/utils/navigation';
import PlaceDetailCarousel from './detail/PlaceDetailCarousel';
import PlaceWarmthSection from '@/private/core-ui/map-warmth/PlaceWarmthSection';
import ContentTagChips from '@/shared/components/ContentTagChips/ContentTagChips';
import RoadviewModal from './detail/RoadviewModal';
import { focusMapOnPlace } from '@/features/map/presentation/mapPlaceFocus';
import {
  DetailWrapper,
  HeaderBar,
  HeaderBadge,
  BackToPopularBtn,
  HeaderActionGroup,
  CloseButton,
  ScrollBody,
  TitleSection,
  PlaceTitle,
  PlaceAddress,
  BadgeRow,
  Badge,
  SmartFeatureRow,
  SmartFeatureChip,
  LiveWarmthMeter,
  LiveWarmthStatus,
  LiveWarmthMascot,
  LiveWarmthCount,
  HeroActionGrid,
  HeroActionTile,
  HeroActionLink,
  StampCheckInBanner,
  StampBannerLeft,
  StampBannerText,
  StampBannerTitle,
  StampBannerSub,
  StampActionBtn,
  CoreInfoBox,
  CoreRow,
  CoreLabel,
  CoreValue,
  BuildingSpecValue,
  OverviewSection,
  SectionTitle,
  OverviewText,
  ToggleMoreBtn,
  BottomActionArea,
  BookmarkButton,
  ShareButton,
  NavButton,
  SkeletonBox,
  SkeletonImg,
  SkeletonLine,
  ErrorBox,
  RelatedSection,
  RelatedScroller,
  RelatedCard,
  RelatedCardName,
} from './detail/PlaceDetail.styles';
import { isHanok } from '@/features/map/utils/isHanok';
import { EmphasisBadge } from './EmphasisBadge';

const log = logger('map');

export default function PlaceDetail() {
  const locale = useLocale();
  const english = locale !== 'ko';
  const t = useTranslations('map.detail');
  const tGeo = useTranslations('map.geo');
  const copy = useExploreCopy();
  const detailId = useMapStore((s) => s.detailId);
  const mode = useMapStore((s) => s.mode);
  const setDetailId = useMapStore((s) => s.setDetailId);
  const setSelectedId = useMapStore((s) => s.setSelectedId);
  const fromPopularRanking = useMapStore((s) => s.fromPopularRanking);
  const goBackToPopularRanking = useMapStore((s) => s.goBackToPopularRanking);
  const items = useMapStore((s) => s.items);
  const listItems = useMapStore((s) => s.listItems);
  const viewportItems = useMapStore((s) => s.viewportItems);
  const viewportRenderMode = useMapStore((s) => s.viewportRenderMode);
  const warmths = useMapStore((s) => s.warmths);
  const map = useMapStore((s) => s.map);
  const panelOpen = useMapStore((s) => s.panelOpen);

  const [isRoadviewOpen, setIsRoadviewOpen] = useState(false);

  const currentItem = useMemo(() => {
    if (mode === 'info') {
      const listItem = listItems.find((item) => item.placeId === detailId);
      if (listItem) return mapInfoPlaceToItem(listItem);
      return selectInfoMarkerItems(viewportRenderMode, viewportItems)
        .find((item) => item.id === detailId) ?? items.find(item=>item.id===detailId);
    }
    return items.find((item) => item.id === detailId);
  }, [mode, listItems, viewportItems, viewportRenderMode, items, detailId]);

  // Panning to a selection can replace the current list page while its detail is open.
  const [lastItem, remember] = useState(currentItem);
  useEffect(() => {
    if (currentItem || !detailId) remember(currentItem);
  }, [currentItem, detailId]);
  const selectedItem = currentItem ?? (lastItem?.id === detailId ? lastItem : undefined);

  const { data, loading, error, reload } = usePlaceDetail(
    detailId,
    selectedItem?.category === 'stay'
      ? '32'
      : selectedItem?.category === 'experience'
        ? '28'
        : selectedItem?.category === 'culture'
          ? '14'
          : selectedItem?.category === 'festival'
            ? '15'
            : selectedItem?.category === 'food' || selectedItem?.category === 'cafe'
              ? '39'
              : selectedItem?.category === 'market'
                ? '38'
                : '12',
    mode === 'info' ? 'canonical' : 'legacy',
  );

  const [isOverviewExpanded, setIsOverviewExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (detailId && titleRef.current) {
      titleRef.current.focus();
    }
    setIsOverviewExpanded(false);
  }, [detailId]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDetailId(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setDetailId]);

  const handleShare = async () => {
    if (typeof window === 'undefined') return;
    if (navigator.share) {
      try {
        await navigator.share({
          title: data?.title || selectedItem?.name || '온마루',
          url: window.location.href,
        });
        return;
      } catch {

      }
    }
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const images = useMemo(() => {
    const list: string[] = [];
    if (data?.images && data.images.length > 0) list.push(...data.images);
    if (selectedItem?.image && !list.includes(selectedItem.image)) {
      list.push(selectedItem.image);
    }
    return list
      .map((src) => (src.startsWith('http://') ? src.replace('http://', 'https://') : src))
      .filter(Boolean);
  }, [data?.images, selectedItem?.image]);

  const rawTitle = data?.title;
  const isGenericTitle = !rawTitle || rawTitle === '한옥 명소 상세' || rawTitle === '상세 정보';
  const title = localizeKoreanPlaceName(isGenericTitle ? selectedItem?.name || rawTitle || t('placeDetailFallback') : rawTitle, locale);
  const rawAddr = data?.addr1 || selectedItem?.addr || '';
  const addr = locale !== 'ko' && rawAddr && containsHangul(rawAddr)
    ? localizeKoreanAddress(rawAddr, locale)
    : rawAddr;
  const tel = data?.tel || selectedItem?.tel;

  const placeIsHanok = useMemo(() => {
    return selectedItem?.isTraditional || isHanok(selectedItem || data);
  }, [selectedItem, data]);

  const bldStructure =
    (selectedItem as any)?.strctCdNm?.toString() ||
    (selectedItem as any)?.strct?.toString() ||
    data?.intro?.['구조'] ||
    data?.intro?.['건축구조'] ||
    (selectedItem as any)?.structure?.toString();

  const bldRoof =
    (selectedItem as any)?.roofCdNm?.toString() ||
    (selectedItem as any)?.roof?.toString() ||
    data?.intro?.['지붕'] ||
    data?.intro?.['지붕형태'] ||
    (selectedItem as any)?.roofType?.toString();

  const bldYear =
    (selectedItem as any)?.archYear?.toString() ||
    (selectedItem as any)?.buildYear?.toString() ||
    data?.intro?.['건축연도'] ||
    data?.intro?.['건축시기'] ||
    data?.intro?.['건립시기'] ||
    data?.intro?.['건축년도'];

  const isRealTraditional = placeIsHanok || isTraditionalPlace(title);

  const userLocation = useMapStore((s) => s.userLocation);
  const center = useMapStore((s) => s.center);

  const travelEstimate = useMemo(() => {
    return calculateTravelEstimate(selectedItem, userLocation, center);
  }, [selectedItem, userLocation, center]);

  const formattedTravel = useMemo(
    () =>
      formatTravelEstimate(travelEstimate, {
        walkMin: (min) => tGeo('walkMin', { min }),
        driveMin: (min) => tGeo('driveMin', { min }),
        fromYou: tGeo('fromYou'),
        fromMapCenter: tGeo('fromMapCenter'),
      }),
    [travelEstimate, tGeo],
  );

  const badges = useMemo(() => {
    const list: string[] = [];
    if (!placeIsHanok) {
      list.push(t('nearbyFacility'));
    }

    if (selectedItem?.category === 'stay') list.push(placeIsHanok ? t('hanokStay') : t('nearbyStay'));
    else if (selectedItem?.category === 'experience') list.push(t('traditionalExp'));
    else if (selectedItem?.category === 'culture') list.push(t('culturalHeritage'));
    else if (selectedItem?.category === 'festival') list.push(t('festival'));
    else if (selectedItem?.category === 'food') list.push(placeIsHanok ? t('traditionalFood') : t('generalFood'));
    else if (selectedItem?.category === 'cafe') list.push(placeIsHanok ? t('hanokCafe') : t('generalCafe'));
    else if (selectedItem?.category === 'market') list.push(t('traditionalMarket'));
    else list.push(placeIsHanok ? t('historicHouse') : t('touristSpot'));

    if (formattedTravel.fullLabel) {
      list.push(formattedTravel.fullLabel);
    }
    return list;
  }, [selectedItem, placeIsHanok, formattedTravel.fullLabel, t]);

  let lat = Number(data?.mapy) || selectedItem?.lat || 0;
  let lng = Number(data?.mapx) || selectedItem?.lng || 0;
  if (lat > 100 && lng < 100) {
    const tmp = lat;
    lat = lng;
    lng = tmp;
  }

  const hasValidCoords =
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= 33 &&
    lat <= 39 &&
    lng >= 124 &&
    lng <= 132;

  const navLinks = createKakaoNavigationLinks(title, lat, lng);

  const linkedStory = useSorimaruAudioStore(s => s.availableStories.find(story => !!detailId && story.linkedPlaceId === detailId));
  const { story: suggestedStory } = useSorimaruPlaceStory(
    title,
    hasValidCoords ? lat : undefined,
    hasValidCoords ? lng : undefined,
  );

  const matchedSorimaruStory = linkedStory ?? suggestedStory;
  const planId = usePlanMap(s => s.id);
  const smartFeatures = useMemo(() => {
    const list: { label: string; type: 'free' | 'parking' | 'audio' | 'general' }[] = [];
    if (matchedSorimaruStory) {
      list.push({ label: t('audioGuide'), type: 'audio' });
    }
    const fee = data?.intro?.['이용요금'] || '';
    if (fee.includes('무료') || (!fee && selectedItem?.category === 'spot')) {
      list.push({ label: t('freeAdmission'), type: 'free' });
    } else if (fee) {
      list.push({ label: t('admissionInfo'), type: 'general' });
    }
    const parking = data?.intro?.['주차시설'] || '';
    if (parking.includes('가능') || parking.includes('있음') || parking.includes('주차장')) {
      list.push({ label: t('parkingAvailable'), type: 'parking' });
    }
    if (tel) {
      list.push({ label: t('phoneInquiry'), type: 'general' });
    }
    return list;
  }, [matchedSorimaruStory, data?.intro, selectedItem?.category, tel, t]);

  const selectAndLoadStory = useSorimaruAudioStore((s) => s.selectAndLoadStory);

  const handlePlayAudio = async () => {
    if (!matchedSorimaruStory) return;
    await selectAndLoadStory(matchedSorimaruStory, 'play');
    const store = useMapStore.getState();
    if (store.sheetSnap === 'full') {
      store.setSheetSnap('peek');
    }
  };

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    log.log('길찾기 실행', { name: title, lat, lng, url: navLinks.webUrl });
    if (typeof window === 'undefined') return;

    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (isMobile) {
      e.preventDefault();
      const t0 = Date.now();
      window.location.href = navLinks.appScheme;
      setTimeout(() => {
        if (Date.now() - t0 < 1500) {
          window.open(navLinks.webUrl, '_blank');
        }
      }, 1000);
    }
  };

  const placeWarmths = useMemo(() => {
    return warmths.filter((w) => w.placeId === detailId || w.placeName === title);
  }, [warmths, detailId, title]);

  const warmthCount = placeWarmths.length;
  const busyCount = placeWarmths.filter((w) => w.mood === '북적').length;
  const isBusy = busyCount >= Math.max(1, warmthCount - busyCount);

  const warmthMetrics = useMemo(() => {
    if (warmthCount === 0) {
      return {
        temp: '36.5℃',
        label: '방문객 온기를 기다리는 고즈넉한 쉼터',
        countLabel: '첫 온기 남기기',
      };
    }
    const temp = (36.5 + (isBusy ? 1.2 : 0.6) + Math.min(warmthCount * 0.2, 1.2)).toFixed(1);

    return {
      temp: `${temp}℃`,
      label: isBusy ? `체감 ${temp}℃ · 북적이고 활기찬 온기` : `체감 ${temp}℃ · 고즈넉하고 따뜻한 쉼`,
      countLabel: `머문 온기 ${warmthCount}건`,
    };
  }, [warmthCount, isBusy]);

  const nearbyItems = useMemo(() => {
    if (!selectedItem?.category) return [];
    return listItems
      .filter((item) => item.placeId !== detailId && mapInfoCategoryToPlaceCategory(item.category) === selectedItem.category)
      .slice(0, 4)
      .map(mapInfoPlaceToItem);
  }, [listItems, detailId, selectedItem?.category]);

  const isBookmarked = useBookmarkStore((s) => s.isBookmarked(detailId || ''));
  const toggleBookmark = useBookmarkStore((s) => s.toggleBookmark);

  const journeyPlaces = useMapStore((s) => s.journeyPlaces);
  const addToJourney = useMapStore((s) => s.addToJourney);
  const removeFromJourney = useMapStore((s) => s.removeFromJourney);
  const isInJourney = journeyPlaces.some((p) => p.id === detailId);

  const isPlaceVisited = useStampStore((s) => s.isPlaceVisited(detailId || ''));
  const { checkIn, checkingIn, retryAt, isUnavailable } = useStampCheckIn();
  const stampPlaceId = mode === 'info' ? detailId : null;
  const stampEligibility = useStampEligibility(stampPlaceId);
  const stampUnavailable = stampPlaceId !== null && isUnavailable(stampPlaceId);

  const handleToggleBookmark = () => {
    if (!detailId) return;
    toggleBookmark({
      id: detailId,
      name: title,
      category: selectedItem?.category,
      addr,
      image: images[0],
      lat: hasValidCoords ? lat : undefined,
      lng: hasValidCoords ? lng : undefined,
    });
  };

  const handleToggleJourney = () => {
    if (!detailId || !hasValidCoords) return;
    if (isInJourney) {
      removeFromJourney(detailId);
    } else {
      addToJourney({ id: detailId, name: title, lat, lng });
    }
  };

  return (
    <DetailWrapper tabIndex={-1} role="region" aria-label="장소 상세 정보">
      <HeaderBar>
        {fromPopularRanking ? (
          <BackToPopularBtn
            type="button"
            onClick={goBackToPopularRanking}
            aria-label="실시간 인기 순위 목록으로 돌아가기"
            title="실시간 인기 순위 목록으로 뒤로가기"
          >
            <HugeiconsIcon icon={ChevronLeftIcon} size={16} strokeWidth={2} />
            <span>인기 순위</span>
          </BackToPopularBtn>
        ) : (
          <HeaderBadge>
            <HugeiconsIcon icon={Award01Icon} size={13} strokeWidth={2} />
            <span>추천명소</span>
          </HeaderBadge>
        )}
        <HeaderActionGroup>
          <CloseButton
            type="button"
            onClick={handleToggleBookmark}
            aria-label={isBookmarked ? '마음에 둔 장소 저장 해제' : '마음에 둔 장소로 저장'}
            title={isBookmarked ? '저장됨 (마음에 둔 장소)' : '마음에 담기 (북마크)'}
            style={{
              color: isBookmarked ? lightPalette.juhong[500] : meok[700],
              background: isBookmarked ? 'rgba(232, 90, 24, 0.1)' : undefined,
            }}
          >
            <HugeiconsIcon icon={Bookmark01Icon} size={16} strokeWidth={2} fill={isBookmarked ? 'currentColor' : 'none'} />
          </CloseButton>
          <CloseButton
            type="button"
            onClick={() => setDetailId(null)}
            aria-label="상세 정보 닫기"
            title="닫기 (ESC)"
          >
            <HugeiconsIcon icon={Cancel01Icon} size={20} strokeWidth={2} />
          </CloseButton>
        </HeaderActionGroup>
      </HeaderBar>

      <ScrollBody key={detailId}>
        {loading && !data && !selectedItem ? (
          <SkeletonBox aria-busy="true">
            <SkeletonImg />
            <SkeletonLine $w="75%" $h="22px" />
            <SkeletonLine $w="40%" $h="14px" />
            <SkeletonLine $w="100%" $h="90px" />
          </SkeletonBox>
        ) : error && !data && !selectedItem ? (
          <ErrorBox role="alert">
            <HugeiconsIcon icon={AlertCircleIcon} size={32} color="var(--color-action-secondary)" strokeWidth={1.8} style={{ marginBottom: 12 }} />
            <p style={{ margin: '0 0 16px', fontSize: 14, color: meok[700] }}>{error}</p>
            <ShareButton type="button" onClick={reload}>
              <HugeiconsIcon icon={RotateCcwIcon} size={14} strokeWidth={2} />
              <span>다시 시도</span>
            </ShareButton>
          </ErrorBox>
        ) : (
          <>
            <PlaceDetailCarousel
              key={`${detailId}:${images.join('|')}`}
              images={images}
              title={title}
              category={selectedItem?.category}
              loading={loading}
            />

            <TitleSection>
              <PlaceTitle ref={titleRef} tabIndex={-1}>
                {title}
              </PlaceTitle>
              {addr && <PlaceAddress>{addr}</PlaceAddress>}

              {badges.length > 0 && (
                <BadgeRow>
                  {placeIsHanok && (
                    <EmphasisBadge size="sm" showIcon>{copy('Hanok')}</EmphasisBadge>
                  )}
                  {badges.map((badge, idx) => (
                    <Badge key={idx}>{badge}</Badge>
                  ))}
                </BadgeRow>
              )}
              <ContentTagChips
                tags={data?.contentTags}
                max={5}
              />
              {smartFeatures.length > 0 && (
                <SmartFeatureRow>
                  {smartFeatures.map((feat, idx) => (
                    <SmartFeatureChip key={idx} $type={feat.type}>
                      {feat.type === 'audio' && <HugeiconsIcon icon={HeadphonesIcon} size={12} strokeWidth={2} />}
                      {feat.type === 'free' && <HugeiconsIcon icon={Ticket01Icon} size={12} strokeWidth={2} />}
                      {feat.type === 'parking' && <HugeiconsIcon icon={Car01Icon} size={12} strokeWidth={2} />}
                      <span>{feat.label}</span>
                    </SmartFeatureChip>
                  ))}
                </SmartFeatureRow>
              )}
            </TitleSection>

            {detailId && hasValidCoords && mode==='info' && (
              <WalkPanel key={detailId} start={{id:detailId,name:title,lat,lng}} />
            )}
            {/* 실시간 체감 온기도 */}
            <LiveWarmthMeter>
              <LiveWarmthStatus>
                <LiveWarmthMascot
                  src={isBusy ? '/images/character/Oni_sogo.png' : '/images/character/Oni_tea.png'}
                  alt={isBusy ? '북적이는 소고 온이' : '고즈넉한 찻잔 온이'}
                  width={22}
                  height={22}
                />
                <span>{english ? copy('travelerReviews') : warmthMetrics.label}</span>
              </LiveWarmthStatus>
              <LiveWarmthCount>{english ? copy('addReview') : warmthMetrics.countLabel}</LiveWarmthCount>
            </LiveWarmthMeter>

            {}
            <HeroActionGrid>
              {matchedSorimaruStory && (
                <HeroActionTile
                  type="button"
                  $highlight
                  onClick={handlePlayAudio}
                  title="현장 오디오 해설 듣기"
                >
                  <HugeiconsIcon icon={HeadphonesIcon} size={18} strokeWidth={2} />
                  <span>오디오 해설</span>
                </HeroActionTile>
              )}

              <HeroActionTile
                type="button"
                onClick={() => setIsRoadviewOpen(true)}
                title="현장 360도 로드뷰 둘러보기"
              >
                <HugeiconsIcon icon={Camera01Icon} size={18} strokeWidth={2} />
                <span>{copy('StreetView')}</span>
              </HeroActionTile>

              {hasValidCoords ? (
                <HeroActionLink
                  href={navLinks.webUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleNavClick}
                  title="카카오맵 길찾기"
                >
                  <HugeiconsIcon icon={Navigation01Icon} size={18} strokeWidth={2} />
                  <span>{copy('Directions')}</span>
                </HeroActionLink>
              ) : (
                <HeroActionTile type="button" disabled title="좌표 정보 없음">
                  <HugeiconsIcon icon={Navigation01Icon} size={18} strokeWidth={2} />
                  <span>{copy('Directions')}</span>
                </HeroActionTile>
              )}

              <HeroActionTile
                type="button"
                $isWarmth
                onClick={() => {
                  const el = document.getElementById('place-warmth-section');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                title="온기 남기기"
              >
                <HugeiconsIcon icon={FlameIcon} size={18} strokeWidth={2} />
                <span>{copy('WriteAReview')}</span>
              </HeroActionTile>
            </HeroActionGrid>

            {stampEligibility.error && (
              <StampBannerSub role="status">방문 인증 가능 여부를 확인할 수 없어요.</StampBannerSub>
            )}
            {(stampEligibility.item?.eligible === false || stampUnavailable) && (
              <StampBannerSub role="status">해당 장소는 인증 대상이 아니에요</StampBannerSub>
            )}
            {stampEligibility.item?.eligible === true && stampPlaceId && !stampUnavailable && (
              <StampCheckInBanner $isVisited={isPlaceVisited}>
                <StampBannerLeft>
                  <HugeiconsIcon icon={Award01Icon} size={18} color={isPlaceVisited ? '#059669' : palette.juhong[500]} />
                  <StampBannerText>
                    <StampBannerTitle>
                      {isPlaceVisited ? '도장첩에 기록된 한옥' : '한옥 도장첩 방문 기록'}
                    </StampBannerTitle>
                    <StampBannerSub>
                      {isPlaceVisited
                        ? '이 한옥의 방문 기록이 있어요'
                        : '현장에서 위치를 확인하고 도장을 남겨요'}
                    </StampBannerSub>
                  </StampBannerText>
                </StampBannerLeft>
                <StampActionBtn
                  type="button"
                  $isVisited={isPlaceVisited}
                  disabled={checkingIn || Boolean(retryAt)}
                  onClick={() => void checkIn(stampPlaceId, () => {
                    const url = new URL(window.location.href);
                    url.searchParams.set('stampPlace', stampPlaceId);
                    window.history.replaceState(null, '', url);
                  })}
                >
                  {retryAt ? (
                    <span>{new Date(retryAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })} 이후 가능</span>
                  ) : checkingIn ? (
                    <span>{t('checkingLocation')}</span>
                  ) : isPlaceVisited ? (
                    <>
                      <HugeiconsIcon icon={CheckmarkCircle01Icon} size={13} strokeWidth={2.5} />
                      <span>{t('visitComplete')}</span>
                    </>
                  ) : (
                    <>
                      <HugeiconsIcon icon={Award01Icon} size={13} strokeWidth={2} />
                      <span>{t('stampIt')}</span>
                    </>
                  )}
                </StampActionBtn>
              </StampCheckInBanner>
            )}

            <CoreInfoBox>
              <CoreRow>
                <CoreLabel>{copy('PlaceType')}</CoreLabel>
                <CoreValue>
                  {isRealTraditional ? t('traditionalSpace') : t('nearbySpace')}
                </CoreValue>
              </CoreRow>

              <CoreRow>
                <CoreLabel>{copy('Category')}</CoreLabel>
                <CoreValue>
                  {selectedItem?.category === 'stay'
                    ? isRealTraditional ? t('catHanokStay') : t('catNearbyStay')
                    : selectedItem?.category === 'experience'
                      ? t('catTraditionalExp')
                      : selectedItem?.category === 'culture'
                        ? t('catCulturalHeritage')
                        : selectedItem?.category === 'festival'
                          ? t('catFestival')
                          : selectedItem?.category === 'food'
                            ? isRealTraditional ? t('catTraditionalFood') : t('catGeneralFood')
                            : selectedItem?.category === 'cafe'
                              ? isRealTraditional ? t('catHanokCafe') : t('catGeneralCafe')
                              : selectedItem?.category === 'market'
                                ? t('catTraditionalMarket')
                                : isRealTraditional ? t('catHistoricHouse') : t('catTouristSpot')}
                </CoreValue>
              </CoreRow>

              {bldStructure && (
                <CoreRow>
                  <CoreLabel>{copy('Structure')}</CoreLabel>
                  <BuildingSpecValue>{bldStructure}</BuildingSpecValue>
                </CoreRow>
              )}

              {bldRoof && (
                <CoreRow>
                  <CoreLabel>{copy('Roof')}</CoreLabel>
                  <BuildingSpecValue>{bldRoof}</BuildingSpecValue>
                </CoreRow>
              )}

              {bldYear && (
                <CoreRow>
                  <CoreLabel>{copy('YearBuilt')}</CoreLabel>
                  <BuildingSpecValue>{bldYear}</BuildingSpecValue>
                </CoreRow>
              )}

              {data?.intro?.['이용시간'] && (
                <CoreRow>
                  <CoreLabel>{copy('Hours')}</CoreLabel>
                  <CoreValue>{data.intro['이용시간']}</CoreValue>
                </CoreRow>
              )}

              {data?.intro?.['쉬는날'] && (
                <CoreRow>
                  <CoreLabel>{copy('Closed')}</CoreLabel>
                  <CoreValue>{data.intro['쉬는날']}</CoreValue>
                </CoreRow>
              )}

              {data?.intro?.['주차시설'] && (
                <CoreRow>
                  <CoreLabel>{copy('Parking')}</CoreLabel>
                  <CoreValue>{data.intro['주차시설']}</CoreValue>
                </CoreRow>
              )}

              {data?.intro?.['이용요금'] && (
                <CoreRow>
                  <CoreLabel>{copy('Admission')}</CoreLabel>
                  <CoreValue>{data.intro['이용요금']}</CoreValue>
                </CoreRow>
              )}

              {tel && (
                <CoreRow>
                  <CoreLabel>{copy('Contact')}</CoreLabel>
                  <CoreValue>{tel}</CoreValue>
                </CoreRow>
              )}
            </CoreInfoBox>

            {data?.overview && (() => {
              const displayOverview =
                locale !== 'ko' && containsHangul(data.overview)
                  ? (isRealTraditional ? t('traditionalSpace') : t('nearbySpace'))
                  : data.overview;
              return (
              <OverviewSection>
                <SectionTitle>{copy('About')}</SectionTitle>
                <OverviewText $expanded={isOverviewExpanded}>{displayOverview}</OverviewText>
                {displayOverview !== data.overview && (
                  <details>
                    <summary>{t('originalKorean')}</summary>
                    <p lang="ko">{data.overview}</p>
                  </details>
                )}
                {displayOverview.length > 120 && (
                  <ToggleMoreBtn
                    type="button"
                    onClick={() => setIsOverviewExpanded((prev) => !prev)}
                  >
                    <span>{isOverviewExpanded ? t('collapse') : t('showMore')}</span>
                    {isOverviewExpanded ? (
                      <HugeiconsIcon icon={ChevronUpIcon} size={12} strokeWidth={2} />
                    ) : (
                      <HugeiconsIcon icon={ChevronDownIcon} size={12} strokeWidth={2} />
                    )}
                  </ToggleMoreBtn>
                )}
              </OverviewSection>
              );
            })()}

            {nearbyItems.length > 0 && (
              <RelatedSection>
                <SectionTitle>{copy('Nearby')}</SectionTitle>
                <RelatedScroller>
                  {nearbyItems.map((item) => (
                    <RelatedCard
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSelectedId(item.id);
                        setDetailId(item.id);
                        if (map && item.lat && item.lng) {
                          focusMapOnPlace(map, item.lat, item.lng, panelOpen);
                        }
                      }}
                    >
                      <RelatedCardName>{item.name}</RelatedCardName>
                    </RelatedCard>
                  ))}
                </RelatedScroller>
              </RelatedSection>
            )}

            {detailId && (
              <PlaceWarmthSection
                placeId={detailId}
                placeName={title}
                lat={lat}
                lng={lng}
              />
            )}
          </>
        )}
      </ScrollBody>

      <BottomActionArea>
        <BookmarkButton
          type="button"
          $active={isBookmarked}
          onClick={handleToggleBookmark}
          aria-label={isBookmarked ? '저장 해제' : '장소 저장'}
          title={isBookmarked ? '저장 해제' : '장소 저장'}
        >
          <HugeiconsIcon icon={Bookmark01Icon} size={16} strokeWidth={2} fill={isBookmarked ? 'currentColor' : 'none'} />
          <span>{isBookmarked ? '저장됨' : '저장'}</span>
        </BookmarkButton>

        {hasValidCoords && !planId && (
          <BookmarkButton
            type="button"
            $active={isInJourney}
            onClick={handleToggleJourney}
            aria-label={isInJourney ? '코스에서 제거' : '코스에 추가'}
            title={isInJourney ? '코스에서 제거' : '코스에 추가'}
            style={{ color: isInJourney ? '#2F68FF' : undefined, background: isInJourney ? 'rgba(47,104,255,0.08)' : undefined }}
          >
            <HugeiconsIcon icon={Compass01Icon} size={16} strokeWidth={2} />
            <span>{isInJourney ? '코스에 있음' : '코스 추가'}</span>
          </BookmarkButton>
        )}

        <ShareButton type="button" onClick={handleShare} aria-label="장소 링크 공유하기" title="장소 링크 공유하기">
          {copied ? <HugeiconsIcon icon={CheckIcon} size={16} color="var(--color-action-secondary)" strokeWidth={2} /> : <HugeiconsIcon icon={Share01Icon} size={16} strokeWidth={2} />}
          <span>{copied ? '복사됨' : '공유'}</span>
        </ShareButton>

        {hasValidCoords && (
          <NavButton
            href={navLinks.webUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleNavClick}
            aria-label="카카오맵으로 길찾기"
          >
            <HugeiconsIcon icon={Navigation01Icon} size={16} strokeWidth={2} />
            <span>{copy('Directions')}</span>
          </NavButton>
        )}
      </BottomActionArea>

      <RoadviewModal
        isOpen={isRoadviewOpen}
        onClose={() => setIsRoadviewOpen(false)}
        placeName={title}
        lat={lat}
        lng={lng}
      />
    </DetailWrapper>
  );
}
