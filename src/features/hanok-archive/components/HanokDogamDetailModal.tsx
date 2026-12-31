'use client';

import React, { useMemo, useState, useRef } from 'react';
import { mapLink } from '@/features/map/public/geometry';
import { useLocale, useTranslations } from 'next-intl';
import HanokDetailFrame, { SeasonIcon } from './HanokDetailFrame';
import { cleanTourApiHtml, extractHomepageUrl } from '../services/hanokDetailContent';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight01Icon, Award01Icon, BookOpen01Icon, Building01Icon, Calendar01Icon, Car01Icon, CheckIcon, ChevronDownIcon, ChevronRightIcon, Clock01Icon, Copy01Icon, GlobeIcon, InformationCircleIcon, LandmarkIcon, Layers01Icon, MapPinIcon, Navigation01Icon, PhoneIcon, SparklesIcon } from '@hugeicons/core-free-icons';
import { inferStructureTags, extractHeritageGrade, inferSeasonTags } from '@/features/hanok-archive/utils/villageInsights';
import { palette, typographyRole } from '@/design-system/tokens';
import { useBookmarkStore } from '@/features/map/public/stores';
import type { Village } from '@/features/hanok-archive/types';
import { filterLabel } from '@/features/hanok-archive/filterLabels';
import { useHanokAudioGuide } from '@/features/hanok-archive/hooks/useHanokAudioGuide';
import { useHanokTranquility } from '@/features/hanok-archive/hooks/useHanokTranquility';
import { useHanokDetail } from '@/features/hanok-archive/hooks/useHanokDetail';
import ContentTagChips from '@/shared/components/ContentTagChips';
import SoriMaruBridgeCard from './SoriMaruBridgeCard';
import TranquilityGauge from './TranquilityGauge';
import {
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
  OverviewSkeleton,
  SkeletonLine,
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

gsap.registerPlugin(ScrollTrigger);

interface HanokDogamDetailModalProps {
  village: Village;
  onClose: () => void;
}

export default function HanokDogamDetailModal({ village, onClose }: HanokDogamDetailModalProps) {
  const tDogam = useTranslations('hanok.dogam');
  const locale=useLocale();
  const tCommon = useTranslations('hanok.common');
  const tFilterLabels = useTranslations('hanok.filterLabels');
  const storyRef = useRef<HTMLDivElement>(null);
  const { detailData, isLoadingOverview } = useHanokDetail(village);
  const address = detailData?.addr || village.addr;
  const label = (tag: string) => tag && tFilterLabels.has(tag) ? tFilterLabels(tag) : tag;
  const [isExpanded, setIsExpanded] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);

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
    <HanokDetailFrame
      kind="dogam"
      place={village}
      photos={detailData?.images}
      bookmarked={bookmarked}
      onBookmark={handleBookmarkToggle}
      onClose={onClose}
      actions={
        <>
          <NaverDirectionsBtn
            href={`https://map.naver.com/v5/search/${encodeURIComponent(village.name)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <HugeiconsIcon icon={Navigation01Icon} size={15} strokeWidth={2} /> {tCommon('directions')}
          </NaverDirectionsBtn>
        </>
      }
    >
      <MetaRow>
        <TypeBadge>
          {tFilterLabels.has(village.type as any)
            ? tFilterLabels(village.type as any)
            : filterLabel(village.type)}
        </TypeBadge>
        <AddrText>
          <HugeiconsIcon icon={MapPinIcon} size={13} strokeWidth={2} style={{ display: 'inline', marginRight: 4 }} />
          {address}
        </AddrText>
      </MetaRow>

      <ContentTagChips tags={detailData?.contentTags} />

      <InsightRow>
        {heritageGrade && (
          <InsightBadge $color="#c0392b">
            <HugeiconsIcon icon={Award01Icon} size={12} strokeWidth={2} />
            {heritageGrade}
          </InsightBadge>
        )}
        <InsightBadge $color="#7c5c2e">
          <HugeiconsIcon icon={Layers01Icon} size={12} strokeWidth={2} />
          {label(structureTags[0])}
        </InsightBadge>
        {structureTags.slice(1).map((tag) => (
          <InsightBadge key={tag} $color="#595550">
            <HugeiconsIcon icon={Layers01Icon} size={12} strokeWidth={2} />
            {label(tag)}
          </InsightBadge>
        ))}
        {seasonTags.map((tag) => (
          <InsightBadge key={tag} $color="#8a6538">
            <SeasonIcon tag={tag} />
            {label(tag)}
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
                {address || tDogam('addressPending')}
                {address && (
                  <CopyBtn
                    type="button"
                    onClick={() => handleCopyAddress(address)}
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
          <MapPreviewAddr>{address}</MapPreviewAddr>
        </MapPreviewContent>
        <MapPreviewAction>
          {mapLabel} <HugeiconsIcon icon={ChevronRightIcon} size={14} strokeWidth={2.5} />
        </MapPreviewAction>
      </MapPreviewCard>

      <SoriMaruBridgeCard stories={audioGuideStories} hanokName={village.name} />

      <TranquilityGauge data={tranquilityData} loading={isLoadingTranquility} />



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
    </HanokDetailFrame>
  );
}

const NaverDirectionsBtn = styled.a`
  flex: 1.5;
  height: 48px;
  border-radius: 9999px;
  background: ${palette.juhong[700]};
  color: #ffffff;
  font-size: ${typographyRole.bodySm.fontSize};
  font-weight: 500;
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
    background: ${palette.juhong[700]};
    color: #ffffff;
    &:hover {
      background: ${palette.juhong[800]};
    }
  }
`;
