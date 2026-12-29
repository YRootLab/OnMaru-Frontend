'use client';

import React, { useMemo, useState, useRef, useEffect } from 'react';
import { mapLink } from '@/features/map/domain/mapLink';
import { useLocale, useTranslations } from 'next-intl';
import { AnimatePresence } from 'framer-motion';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight01Icon, Award01Icon, BookOpen01Icon, Bookmark01Icon, Building01Icon, Calendar01Icon, Cancel01Icon, Car01Icon, CheckIcon, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, Clock01Icon, Copy01Icon, Flower01Icon, GlobeIcon, Image02Icon, InformationCircleIcon, LandmarkIcon, Layers01Icon, Leaf01Icon, MapPinIcon, Navigation01Icon, PhoneIcon, SnowflakeIcon, SparklesIcon, SproutIcon, WindIcon, ZoomInIcon } from '@hugeicons/core-free-icons'
import { inferStructureTags, extractHeritageGrade, inferSeasonTags } from '@/features/hanok-archive/utils/villageInsights';
import { palette, typographyRole } from '@/design-system/tokens';
import { useBookmarkStore } from '@/features/map/hooks/useBookmarkStore';
import type { Village } from '@/features/hanok-archive/types';
import { filterLabel } from '@/features/hanok-archive/filterLabels';
import { useHanokAudioGuide } from '@/features/hanok-archive/hooks/useHanokAudioGuide';
import { useHanokTranquility } from '@/features/hanok-archive/hooks/useHanokTranquility';
import { useHanokDetail } from '@/features/hanok-archive/hooks/useHanokDetail';
import ContentTagChips from '@/shared/components/ContentTagChips';
import { livelyModalSpring, livelyBottomSheetSpring, modalOverlayTransition } from '@/shared/motion/modalMotion';
import SoriMaruBridgeCard from './SoriMaruBridgeCard';
import TranquilityGauge from './TranquilityGauge';
import {
  Overlay,
  ModalCard,
  ModalScrollContent,
  ImageHero,
  CloseBtn,
  HeroContent,
  HeroRegion,
  HeroTitle,
  Body,
  MetaRow,
  TypeBadge,
  AddrText,
  CuratorsNoteSection,
  NoteHeader,
  HeaderBadge,
  SourceTag,
  StoryContainer,
  StoryParagraph,
  ExpandBtn,
  SectionTitle,
  RepeatList,
  RepeatItemCard,
  RepeatTitleText,
  RepeatContentText,
  GallerySection,
  GalleryGrid,
  GalleryThumb,
  OverviewSkeleton,
  SkeletonLine,
  ActionRow,
  MapBtn,
  BookmarkActionBtn,
  HeroZoomBadge,
  LightboxOverlay,
  LightboxCloseBtn,
  LightboxImageWrapper,
  LightboxImg,
  LightboxNavBtn,
  LightboxFooter,
  LightboxCounter,
  InsightRow,
  InsightBadge,
  MapPreviewCard,
  MapDotGrid,
  MapPreviewContent,
  MapPreviewLabel,
  MapPreviewName,
  MapPreviewAddr,
  MapPreviewAction,
  QuickInfoContainer,
  QuickInfoHeader,
  QuickInfoTitle,
  QuickInfoGrid,
  QuickInfoCard,
  QuickInfoIcon,
  QuickInfoBody,
  QuickInfoItemLabel,
  QuickInfoItemValue,
  CopyBtn,
} from './VillageDetailModal.styles';
import styled from '@emotion/styled';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

const SEASON_ICON: Record<string, React.ReactElement> = {
  '봄꽃': <HugeiconsIcon icon={Flower01Icon} size={12} strokeWidth={2} />,
  '단풍': <HugeiconsIcon icon={Leaf01Icon} size={12} strokeWidth={2} />,
  '설경': <HugeiconsIcon icon={SnowflakeIcon} size={12} strokeWidth={2} />,
  '억새': <HugeiconsIcon icon={SproutIcon} size={12} strokeWidth={2} />,
  '여름녹음': <HugeiconsIcon icon={WindIcon} size={12} strokeWidth={2} />,
};

gsap.registerPlugin(ScrollTrigger);

interface HanokDogamDetailModalProps {
  village: Village;
  onClose: () => void;
}

const HTML_ENTITY_MAP: Record<string, string> = {
  '&nbsp;': ' ',
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
};

function cleanTourApiHtml(str?: string | null): string {
  if (!str) return '';
  let text = str.replace(/<br\s*\/?>/gi, '\n');
  let previous: string;
  do {
    previous = text;
    text = text.replace(/<[^>]*>/g, '');
  } while (text !== previous);

  return text
    .replace(/&(?:nbsp|amp|lt|gt|quot|#39);/g, (entity) => HTML_ENTITY_MAP[entity] ?? entity)
    .trim();
}

function extractHomepageUrl(homepageHtml?: string | null, fallbackLabel: string = '공식 누리집 바로가기'): { url: string | null; label: string } {
  if (!homepageHtml) return { url: null, label: '' };
  const hrefMatch = homepageHtml.match(/href=["']([^"']+)["']/i);
  if (hrefMatch && hrefMatch[1]) {
    const rawUrl = hrefMatch[1].trim();
    try {
      const parsed = new URL(rawUrl);
      return { url: rawUrl, label: parsed.hostname.replace(/^www\./, '') };
    } catch {
      return { url: rawUrl, label: fallbackLabel };
    }
  }
  return { url: null, label: '' };
}

export default function HanokDogamDetailModal({ village, onClose }: HanokDogamDetailModalProps) {
  const tDogam = useTranslations('hanok.dogam');
  const locale=useLocale();
  const tCommon = useTranslations('hanok.common');
  const tFilterLabels = useTranslations('hanok.filterLabels');
  const modalRef = useRef<HTMLDivElement>(null);
  const storyRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const { detailData, isLoadingOverview } = useHanokDetail(village);
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeImageIdx, setActiveImageIdx] = useState<number | null>(null);
  const [zoomedImageIdx, setZoomedImageIdx] = useState<number | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);

  useEffect(() => {
    setIsMobile(window.innerWidth <= 640);
  }, []);

  const handleCopyAddress = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 2000);
    } catch {
      // fallback
    }
  };

  const isStayType = village.type === 'stay' || village.type === '한옥스테이';

  const { isBookmarked, toggleBookmark } = useBookmarkStore();
  const bookmarked = isBookmarked(village.id);

  const { stories: audioGuideStories } = useHanokAudioGuide(village.name, village.lat, village.lng, false);

  const { data: tranquilityData, loading: isLoadingTranquility } = useHanokTranquility(
    village.lat,
    village.lng,
    village.addr
  );

  const handleBookmarkToggle = () => {
    toggleBookmark({
      id: village.id,
      name: village.name,
      category: village.type,
      addr: village.addr,
      image: village.image || undefined,
      lat: village.lat ?? undefined,
      lng: village.lng ?? undefined,
    });
  };

  const fetchedOverview = detailData?.overview ? cleanTourApiHtml(detailData.overview) : null;

  const currentStoryText = useMemo(() => {
    if (fetchedOverview) return fetchedOverview;
    if (village.overview) return village.overview;
    if (village.summary) {
      if (village.summary.endsWith('…')) {
        return village.summary.replace(/[\s\.]+…$/, ' 전해지는 유서 깊은 한국의 대표적인 전통 공간입니다.');
      }
      return village.summary;
    }
    return tDogam('archivePending', { name: village.name });
  }, [fetchedOverview, village, tDogam]);

  const paragraphs = useMemo(() => {
    if (!currentStoryText) return [];
    return currentStoryText
      .split('\n')
      .map((p) => p.trim())
      .filter(Boolean);
  }, [currentStoryText]);

  const isLongContent = currentStoryText.length > 280;

  useGSAP(() => {
    const story = storyRef.current;
    if (!story) return;

    // Keep story text crisp, high-contrast, and completely readable without blur
    const paragraphsInView = gsap.utils.toArray<HTMLElement>('[data-reading-paragraph]', story);
    gsap.set(paragraphsInView, { opacity: 1, filter: 'none' });
  }, {
    scope: storyRef,
    dependencies: [paragraphs, isExpanded],
    revertOnUpdate: true,
  });

  const galleryImages = useMemo(() => {
    const imgs = new Set<string>();
    const addImage = (value: unknown) => {
      if (typeof value !== 'string') return;
      const image = value.trim();
      if (image) imgs.add(image);
    };
    if (village.hasImage) addImage(village.image);
    if (detailData?.images) {
      detailData.images.forEach(addImage);
    }
    return Array.from(imgs);
  }, [village, detailData]);

  const currentHeroImage = useMemo(() => {
    if (activeImageIdx !== null && galleryImages[activeImageIdx]) {
      return galleryImages[activeImageIdx];
    }
    return village.hasImage ? village.image : galleryImages[0] || null;
  }, [activeImageIdx, galleryImages, village]);

  const homepageInfo = useMemo(
    () => extractHomepageUrl(detailData?.homepage, tDogam('officialWebsiteFallback')),
    [detailData, tDogam]
  );

  const structureTags = useMemo(() => inferStructureTags(village), [village]);
  const heritageGrade = useMemo(() => extractHeritageGrade(village), [village]);
  const seasonTags = useMemo(() => inferSeasonTags(village), [village]);

  const localMap=village.lat && village.lng ? '/'+locale+mapLink({id:String(village.id),name:village.name,lat:village.lat,lng:village.lng,category:'spot',hanok:true}):null;
  const mapLabel=localMap ? (locale==='ko'?'지도마루에서 보기':'Onmaru Map'):tCommon('viewOnKakaoMap');
  const kakaoMapUrl = village.lat && village.lng
    ? `https://map.kakao.com/link/map/${encodeURIComponent(village.name)},${village.lat},${village.lng}`
    : `https://map.kakao.com/link/search/${encodeURIComponent(village.name)}`;

  return (
    <AnimatePresence>
      <Overlay
        key="hanok-dogam-detail"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={modalOverlayTransition}
        onClick={onClose}
      >
        <ModalCard
          ref={modalRef}
          initial={isMobile ? { y: '100%', opacity: 1 } : { scale: 0.93, opacity: 0, y: 16 }}
          animate={isMobile ? { y: 0, opacity: 1 } : { scale: 1, opacity: 1, y: 0 }}
          exit={isMobile ? { y: '100%', opacity: 1 } : { scale: 0.95, opacity: 0, y: 12 }}
          transition={isMobile ? livelyBottomSheetSpring : livelyModalSpring}
          onClick={(e) => e.stopPropagation()}
        >
          <CloseBtn onClick={onClose} aria-label={tCommon('close')}>
            <HugeiconsIcon icon={Cancel01Icon} size={18} strokeWidth={2.5} />
          </CloseBtn>

          <ModalScrollContent>
          {}
          <ImageHero $bg={currentHeroImage}>
            <HeroContent>
              <HeroRegion>{village.region} · {tDogam('heroRegionSuffix')}</HeroRegion>
              <HeroTitle>{village.name}</HeroTitle>
            </HeroContent>

            {currentHeroImage && (
              <HeroZoomBadge
                type="button"
                onClick={() => setZoomedImageIdx(activeImageIdx ?? 0)}
                title={tCommon('zoomPhoto')}
              >
                <HugeiconsIcon icon={ZoomInIcon} size={13} strokeWidth={2} /> {tCommon('zoomPhoto')}
              </HeroZoomBadge>
            )}
          </ImageHero>

          <Body>
            {}
            <MetaRow>
              <TypeBadge>
                {tFilterLabels.has(village.type as any)
                  ? tFilterLabels(village.type as any)
                  : filterLabel(village.type)}
              </TypeBadge>
              <AddrText>
                <HugeiconsIcon icon={MapPinIcon} size={13} strokeWidth={2} style={{ display: 'inline', marginRight: 4 }} />
                {village.addr}
              </AddrText>
            </MetaRow>

            {}
            <ContentTagChips tags={detailData?.contentTags} />

            {}
            <InsightRow>
              {heritageGrade && (
                <InsightBadge $color="#c0392b">
                  <HugeiconsIcon icon={Award01Icon} size={12} strokeWidth={2} />
                  {heritageGrade}
                </InsightBadge>
              )}
              <InsightBadge $color="#7c5c2e">
                <HugeiconsIcon icon={Layers01Icon} size={12} strokeWidth={2} />
                {structureTags[0]}
              </InsightBadge>
              {structureTags.slice(1).map((tag) => (
                <InsightBadge key={tag} $color="#595550">
                  <HugeiconsIcon icon={Layers01Icon} size={12} strokeWidth={2} />
                  {tag}
                </InsightBadge>
              ))}
              {seasonTags.map((tag) => (
                <InsightBadge key={tag} $color="#8a6538">
                  {SEASON_ICON[tag] ?? <HugeiconsIcon icon={Leaf01Icon} size={12} strokeWidth={2} />}
                  {tag}
                </InsightBadge>
              ))}
            </InsightRow>

            {/* 한눈에 보는 기본 정보 (Quick Essential InformationCircleIcon) */}
            <QuickInfoContainer>
              <QuickInfoHeader>
                <QuickInfoTitle>
                  <HugeiconsIcon icon={InformationCircleIcon} size={16} strokeWidth={2.2} /> {tDogam('quickInfo')}
                </QuickInfoTitle>
              </QuickInfoHeader>

              <QuickInfoGrid>
                {/* 1. 소재지 / 주소 */}
                <QuickInfoCard $fullWidth>
                  <QuickInfoIcon>
                    <HugeiconsIcon icon={MapPinIcon} size={16} strokeWidth={2} />
                  </QuickInfoIcon>
                  <QuickInfoBody>
                    <QuickInfoItemLabel>{tDogam('addressLabel')}</QuickInfoItemLabel>
                    <QuickInfoItemValue>
                      {village.addr || tDogam('addressPending')}
                      {village.addr && (
                        <CopyBtn
                          type="button"
                          onClick={() => handleCopyAddress(village.addr)}
                          title={tDogam('copyAddress')}
                          aria-label={tDogam('copyAddress')}
                        >
                          {copiedAddress ? (
                            <>
                              <HugeiconsIcon icon={CheckIcon} size={12} strokeWidth={2.5} /> {tDogam('copied')}
                            </>
                          ) : (
                            <>
                              <HugeiconsIcon icon={Copy01Icon} size={12} strokeWidth={2} /> {tDogam('copy')}
                            </>
                          )}
                        </CopyBtn>
                      )}
                    </QuickInfoItemValue>
                  </QuickInfoBody>
                </QuickInfoCard>

                {/* 2. 주차 시설 */}
                <QuickInfoCard>
                  <QuickInfoIcon>
                    <HugeiconsIcon icon={Car01Icon} size={16} strokeWidth={2} />
                  </QuickInfoIcon>
                  <QuickInfoBody>
                    <QuickInfoItemLabel>{tDogam('parkingLabel')}</QuickInfoItemLabel>
                    <QuickInfoItemValue>
                      {detailData?.parking
                        ? cleanTourApiHtml(detailData.parking)
                        : (isStayType ? tDogam('parkingStayDefault') : tDogam('parkingDefault'))}
                    </QuickInfoItemValue>
                  </QuickInfoBody>
                </QuickInfoCard>

                {/* 3. 이용 / 운영 시간 */}
                <QuickInfoCard>
                  <QuickInfoIcon>
                    <HugeiconsIcon icon={Clock01Icon} size={16} strokeWidth={2} />
                  </QuickInfoIcon>
                  <QuickInfoBody>
                    <QuickInfoItemLabel>
                      {isStayType ? tDogam('timeStayLabel') : tDogam('timeVisitLabel')}
                    </QuickInfoItemLabel>
                    <QuickInfoItemValue>
                      {isStayType
                        ? (detailData?.checkin
                            ? tDogam('timeStayValue', { checkin: detailData.checkin, checkout: detailData.checkout || '11:00' })
                            : tDogam('timeStayDefault'))
                        : (detailData?.usetime
                            ? cleanTourApiHtml(detailData.usetime)
                            : tDogam('timeVisitDefault'))}
                    </QuickInfoItemValue>
                  </QuickInfoBody>
                </QuickInfoCard>

                {/* 4. 쉬는 날 / 휴무 */}
                <QuickInfoCard>
                  <QuickInfoIcon>
                    <HugeiconsIcon icon={Calendar01Icon} size={16} strokeWidth={2} />
                  </QuickInfoIcon>
                  <QuickInfoBody>
                    <QuickInfoItemLabel>{tDogam('closedDayLabel')}</QuickInfoItemLabel>
                    <QuickInfoItemValue>
                      {detailData?.restdate
                        ? cleanTourApiHtml(detailData.restdate)
                        : tDogam('closedDayDefault')}
                    </QuickInfoItemValue>
                  </QuickInfoBody>
                </QuickInfoCard>

                {/* 5. 문의처 */}
                <QuickInfoCard>
                  <QuickInfoIcon>
                    <HugeiconsIcon icon={PhoneIcon} size={16} strokeWidth={2} />
                  </QuickInfoIcon>
                  <QuickInfoBody>
                    <QuickInfoItemLabel>{tDogam('contactLabel')}</QuickInfoItemLabel>
                    <QuickInfoItemValue>
                      {detailData?.tel ? (
                        <a href={`tel:${detailData.tel.replace(/[^0-9-]/g, '')}`}>
                          {cleanTourApiHtml(detailData.tel)}
                        </a>
                      ) : (
                        tDogam('contactDefault')
                      )}
                    </QuickInfoItemValue>
                  </QuickInfoBody>
                </QuickInfoCard>

                {/* 6. 관람료 / 체험 안내 */}
                {detailData?.expguide && (
                  <QuickInfoCard $fullWidth>
                    <QuickInfoIcon>
                      <HugeiconsIcon icon={SparklesIcon} size={16} strokeWidth={2} />
                    </QuickInfoIcon>
                    <QuickInfoBody>
                      <QuickInfoItemLabel>{tDogam('experienceLabel')}</QuickInfoItemLabel>
                      <QuickInfoItemValue>
                        {cleanTourApiHtml(detailData.expguide)}
                      </QuickInfoItemValue>
                    </QuickInfoBody>
                  </QuickInfoCard>
                )}

                {/* 7. 공식 누리집 */}
                {homepageInfo.url && (
                  <QuickInfoCard $fullWidth>
                    <QuickInfoIcon>
                      <HugeiconsIcon icon={GlobeIcon} size={16} strokeWidth={2} />
                    </QuickInfoIcon>
                    <QuickInfoBody>
                      <QuickInfoItemLabel>{tDogam('officialWebsite')}</QuickInfoItemLabel>
                      <QuickInfoItemValue>
                        <a href={homepageInfo.url} target="_blank" rel="noopener noreferrer">
                          {homepageInfo.label} <HugeiconsIcon icon={ArrowRight01Icon} size={12} strokeWidth={2} style={{ display: 'inline' }} />
                        </a>
                      </QuickInfoItemValue>
                    </QuickInfoBody>
                  </QuickInfoCard>
                )}

                {/* 8. 객실 및 부대시설 (한옥스테이) */}
                {isStayType && (detailData?.subfacility || detailData?.roomcount || detailData?.chkcooking) && (
                  <QuickInfoCard $fullWidth>
                    <QuickInfoIcon>
                      <HugeiconsIcon icon={Building01Icon} size={16} strokeWidth={2} />
                    </QuickInfoIcon>
                    <QuickInfoBody>
                      <QuickInfoItemLabel>{tDogam('roomFacilities')}</QuickInfoItemLabel>
                      <QuickInfoItemValue>
                        {[
                          detailData?.roomcount ? tDogam('roomCount', { count: detailData.roomcount }) : null,
                          detailData?.subfacility ? cleanTourApiHtml(detailData.subfacility) : null,
                          detailData?.chkcooking ? tDogam('cooking', { value: cleanTourApiHtml(detailData.chkcooking) }) : null,
                          detailData?.barbecue ? tDogam('bbq', { value: cleanTourApiHtml(detailData.barbecue) }) : null,
                        ].filter(Boolean).join(' · ')}
                      </QuickInfoItemValue>
                    </QuickInfoBody>
                  </QuickInfoCard>
                )}
              </QuickInfoGrid>
            </QuickInfoContainer>

            {}
            {isLoadingOverview && !fetchedOverview ? (
              <OverviewSkeleton>
                <SkeletonLine style={{ width: '100%' }} />
                <SkeletonLine style={{ width: '92%' }} />
                <SkeletonLine style={{ width: '96%' }} />
                <SkeletonLine style={{ width: '78%' }} />
              </OverviewSkeleton>
            ) : (
              <CuratorsNoteSection>
                <NoteHeader>
                  <HeaderBadge>
                    <HugeiconsIcon icon={BookOpen01Icon} size={16} strokeWidth={2} />
                    <span>{tDogam('architectureNarration')}</span>
                  </HeaderBadge>
                  {fetchedOverview && (
                    <SourceTag>{tDogam('tourApiSource')}</SourceTag>
                  )}
                </NoteHeader>

                <StoryContainer ref={storyRef} $isExpanded={!isLongContent || isExpanded}>
                  {paragraphs.length > 0 ? (
                    paragraphs.map((p, idx) => (
                      <StoryParagraph data-reading-paragraph key={idx}>{p}</StoryParagraph>
                    ))
                  ) : (
                    <StoryParagraph data-reading-paragraph>
                      {tDogam('archivePending', { name: village.name })}
                    </StoryParagraph>
                  )}
                </StoryContainer>

                {isLongContent && (
                  <ExpandBtn onClick={() => setIsExpanded(!isExpanded)}>
                    {isExpanded ? tDogam('collapse') : tDogam('readFull')}{' '}
                    <HugeiconsIcon icon={ChevronDownIcon}
                      size={14}
                      strokeWidth={2}
                      style={{
                        transform: isExpanded ? 'rotate(180deg)' : 'none',
                      }}
                    />
                  </ExpandBtn>
                )}
              </CuratorsNoteSection>
            )}

            {}
            <MapPreviewCard
              href={localMap || kakaoMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${village.name} ${mapLabel}`}
            >
              <MapDotGrid aria-hidden="true" />
              <MapPreviewContent>
                <MapPreviewLabel>
                  <HugeiconsIcon icon={MapPinIcon} size={13} strokeWidth={2} /> {tCommon('location')}
                </MapPreviewLabel>
                <MapPreviewName>{village.name}</MapPreviewName>
                <MapPreviewAddr>{village.addr}</MapPreviewAddr>
              </MapPreviewContent>
              <MapPreviewAction>
                {mapLabel} <HugeiconsIcon icon={ChevronRightIcon} size={14} strokeWidth={2.5} />
              </MapPreviewAction>
            </MapPreviewCard>

            {}
            <SoriMaruBridgeCard stories={audioGuideStories} hanokName={village.name} />

            {}
            <TranquilityGauge data={tranquilityData} loading={isLoadingTranquility} />



            {}
            {!isLoadingOverview && detailData?.repeatInfo && detailData.repeatInfo.length > 0 && (
              <>
                <SectionTitle>
                  <HugeiconsIcon icon={LandmarkIcon} size={16} strokeWidth={2} /> {tDogam('keySpaces')}
                </SectionTitle>
                <RepeatList>
                  {detailData.repeatInfo.map((item, idx) => (
                    <RepeatItemCard key={idx}>
                      <RepeatTitleText>{cleanTourApiHtml(item.title)}</RepeatTitleText>
                      <RepeatContentText>{cleanTourApiHtml(item.content)}</RepeatContentText>
                    </RepeatItemCard>
                  ))}
                </RepeatList>
              </>
            )}

            {}
            {galleryImages.length > 1 && (
              <GallerySection>
                <SectionTitle>
                  <HugeiconsIcon icon={Image02Icon} size={16} strokeWidth={2} /> {tDogam('browsePhotos', { count: galleryImages.length })}
                </SectionTitle>
                <GalleryGrid>
                  {galleryImages.map((img, idx) => (
                    <GalleryThumb
                      key={idx}
                      type="button"
                      $active={activeImageIdx === idx}
                      onClick={() => {
                        setActiveImageIdx(idx);
                        setZoomedImageIdx(idx);
                      }}
                      title={tCommon('zoomPhoto')}
                    >
                      { }
                      <img src={img} alt={tDogam('photoAlt', { name: village.name, index: idx + 1 })} loading="lazy" />
                    </GalleryThumb>
                  ))}
                </GalleryGrid>
              </GallerySection>
            )}

            {}
            <ActionRow>
              <NaverDirectionsBtn
                href={`https://map.naver.com/v5/search/${encodeURIComponent(village.name)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <HugeiconsIcon icon={Navigation01Icon} size={15} strokeWidth={2} /> {tCommon('directions')}
              </NaverDirectionsBtn>

              <BookmarkActionBtn
                type="button"
                $bookmarked={bookmarked}
                onClick={handleBookmarkToggle}
                title={bookmarked ? tDogam('removeFromSaved') : tDogam('saveToDogam')}
              >
                <HugeiconsIcon icon={Bookmark01Icon} size={15} strokeWidth={2} fill={bookmarked ? 'currentColor' : 'none'} />
                {bookmarked ? tCommon('saved') : tCommon('save')}
              </BookmarkActionBtn>
            </ActionRow>
          </Body>
          </ModalScrollContent>
        </ModalCard>
      </Overlay>

      {}
      {zoomedImageIdx !== null && galleryImages[zoomedImageIdx] && (
        <LightboxOverlay
          key="hanok-dogam-lightbox"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setZoomedImageIdx(null)}
        >
          <LightboxCloseBtn
            type="button"
            onClick={() => setZoomedImageIdx(null)}
            aria-label={tCommon('closePhoto')}
          >
            <HugeiconsIcon icon={Cancel01Icon} size={20} strokeWidth={2.5} />
          </LightboxCloseBtn>

          {galleryImages.length > 1 && (
            <LightboxNavBtn
              type="button"
              $dir="left"
              onClick={(e) => {
                e.stopPropagation();
                setZoomedImageIdx((prev) =>
                  prev !== null ? (prev - 1 + galleryImages.length) % galleryImages.length : 0
                );
              }}
              aria-label={tCommon('prevPhoto')}
            >
              <HugeiconsIcon icon={ChevronLeftIcon} size={24} strokeWidth={2.5} />
            </LightboxNavBtn>
          )}

          <LightboxImageWrapper onClick={(e) => e.stopPropagation()}>
            { }
            <LightboxImg
              src={galleryImages[zoomedImageIdx]}
              alt={tDogam('enlargedPhoto', { name: village.name })}
            />
          </LightboxImageWrapper>

          {galleryImages.length > 1 && (
            <LightboxNavBtn
              type="button"
              $dir="right"
              onClick={(e) => {
                e.stopPropagation();
                setZoomedImageIdx((prev) =>
                  prev !== null ? (prev + 1) % galleryImages.length : 0
                );
              }}
              aria-label={tCommon('nextPhoto')}
            >
              <HugeiconsIcon icon={ChevronRightIcon} size={24} strokeWidth={2.5} />
            </LightboxNavBtn>
          )}

          <LightboxFooter onClick={(e) => e.stopPropagation()}>
            <LightboxCounter>
              {zoomedImageIdx + 1} / {galleryImages.length}
            </LightboxCounter>
          </LightboxFooter>
        </LightboxOverlay>
      )}
    </AnimatePresence>
  );
}

const NaverDirectionsBtn = styled.a`
  flex: 1.5;
  height: 48px;
  border-radius: 9999px;
  background: ${palette.juhong[500]};
  color: #ffffff;
  font-size: ${typographyRole.bodySm.fontSize};
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  text-decoration: none;
  transition: all 0.2s ease;

  &:hover {
    background: ${palette.juhong[700]};
    transform: translateY(-1px);
  }

  [data-theme='dark'] & {
    background: ${palette.juhong[500]};
    color: #ffffff;
    &:hover {
      background: ${palette.juhong[400]};
    }
  }
`;
