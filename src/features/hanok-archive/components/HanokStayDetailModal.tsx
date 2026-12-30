'use client';

import TripPocket from '@/features/trip-pocket/presentation/TripPocket';
import React, { useMemo } from 'react';
import { mapLink } from '@/features/map/domain/mapLink';
import { useLocale, useTranslations } from 'next-intl';
import HanokDetailFrame, { SeasonIcon } from './HanokDetailFrame';
import { cleanTourApiHtml, extractHomepageUrl } from '../services/hanokDetailContent';
import { HugeiconsIcon } from '@hugeicons/react'
import { Car01Icon, ChevronRightIcon, Clock01Icon, Coffee01Icon, ExternalLinkIcon, GlobeIcon, Home01Icon, Layers01Icon, MapPinIcon, Navigation01Icon, PhoneIcon, SparklesIcon } from '@hugeicons/core-free-icons';
import { meok, surface, typographyRole } from '@/design-system/tokens';
import { useBookmarkStore } from '@/features/map/hooks/useBookmarkStore';
import type { Village } from '@/features/hanok-archive/types';
import { useStayDetail } from '@/features/hanok-archive/hooks/useStayDetail';
import { inferSeasonTags } from '@/features/hanok-archive/utils/villageInsights';
import ContentTagChips from '@/shared/components/ContentTagChips';
import {
  MetaRow,
  TypeBadge,
  AddrText,
  CuratorsNoteSection,
  NoteHeader,
  HeaderBadge,
  StoryContainer,
  StoryParagraph,
  SectionTitle,
  InfoGrid,
  InfoCard,
  InfoIconBox,
  InfoContentBox,
  InfoLabel,
  InfoVal,
  InsightRow,
  InsightBadge,
  MapPreviewCard,
  MapDotGrid,
  MapPreviewContent,
  MapPreviewLabel,
  MapPreviewName,
  MapPreviewAddr,
  MapPreviewAction,
} from './VillageDetailModal.styles';
import styled from '@emotion/styled';

interface HanokStayDetailModalProps {
  stay: Village;
  onClose: () => void;
}

function getBookingUrl(item: Village): string {
  if (item.overview) {
    const match = item.overview.match(/https?:\/\/[^\s"']+/i);
    if (match) return match[0];
  }
  return `https://search.naver.com/search.naver?query=${encodeURIComponent(item.name + ' 예약')}`;
}

export default function HanokStayDetailModal({ stay, onClose }: HanokStayDetailModalProps) {
  const tStay = useTranslations('hanok.stay');
  const locale=useLocale();
  const tCommon = useTranslations('hanok.common');
  const detailData = useStayDetail(stay.id);

  const { isBookmarked, toggleBookmark } = useBookmarkStore();
  const bookmarked = isBookmarked(stay.id);

  const handleBookmarkToggle = () => {
    toggleBookmark({
      id: stay.id,
      name: stay.name,
      category: '한옥스테이',
      addr: stay.addr,
      image: stay.image || undefined,
      lat: stay.lat ?? undefined,
      lng: stay.lng ?? undefined,
    });
  };

  const stayIntroText = useMemo(() => {
    const fetched = detailData?.overview ? cleanTourApiHtml(detailData.overview) : null;
    return fetched || stay.overview || stay.summary || '';
  }, [detailData, stay]);

  const homepageInfo = useMemo(
    () => extractHomepageUrl(detailData?.homepage, tStay('officialBookingSite')),
    [detailData, tStay]
  );
  const seasonTags = useMemo(() => inferSeasonTags(stay), [stay]);

  const localMap=stay.lat && stay.lng ? '/'+locale+mapLink({id:String(stay.id),name:stay.name,lat:stay.lat,lng:stay.lng,category:'stay',hanok:true}):null;
  const mapLabel=localMap ? (locale==='ko'?'지도마루에서 보기':'Onmaru Map'):tCommon('viewOnKakaoMap');
  const kakaoMapUrl = stay.lat && stay.lng
    ? `https://map.kakao.com/link/map/${encodeURIComponent(stay.name)},${stay.lat},${stay.lng}`
    : `https://map.kakao.com/link/search/${encodeURIComponent(stay.name)}`;

  return (
    <HanokDetailFrame
      kind="stay"
      place={stay}
      photos={detailData?.images}
      bookmarked={bookmarked}
      onBookmark={handleBookmarkToggle}
      onClose={onClose}
      actions={
        <>
          <DirectBookingButton
            href={getBookingUrl(stay)}
            target="_blank"
            rel="noopener noreferrer"
          >
            {tStay('checkBooking')} <HugeiconsIcon icon={ExternalLinkIcon} size={15} strokeWidth={2} />
          </DirectBookingButton>

          <MapGuideBtn
            href={`https://map.naver.com/v5/search/${encodeURIComponent(stay.name)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <HugeiconsIcon icon={Navigation01Icon} size={14} strokeWidth={2} /> {tCommon('directions')}
          </MapGuideBtn>
        </>
      }
    >
      <MetaRow>
        <TypeBadge>{tStay('hanokStayType')}</TypeBadge>
        <AddrText>
          <HugeiconsIcon icon={MapPinIcon} size={13} strokeWidth={2} style={{ display: 'inline', marginRight: 4 }} />
          {stay.addr}
        </AddrText>
      </MetaRow>
      <TripPocket item={{ name: stay.name, address: stay.addr }} />

      <ContentTagChips tags={detailData?.contentTags} />

      <InsightRow>
        <InsightBadge $color="#2e5f7c">
          <HugeiconsIcon icon={Home01Icon} size={12} strokeWidth={2} />
          {detailData?.roomtype
            ? cleanTourApiHtml(detailData.roomtype).split('/')[0].trim()
            : tStay('traditionalHanok')}
        </InsightBadge>
        <InsightBadge $color="#7c5c2e">
          <HugeiconsIcon icon={Layers01Icon} size={12} strokeWidth={2} />
          {tStay('ondolMaru')}
        </InsightBadge>
        {seasonTags.map((tag) => (
          <InsightBadge key={tag} $color="#2e7d5e">
            <SeasonIcon tag={tag} />
            {tag}
          </InsightBadge>
        ))}
      </InsightRow>

      <CuratorsNoteSection>
        <NoteHeader>
          <HeaderBadge>
            <HugeiconsIcon icon={SparklesIcon} size={16} color="var(--color-action-secondary)" />
            <span>{tStay('stayIntro')}</span>
          </HeaderBadge>
        </NoteHeader>
        <StoryContainer $isExpanded={true}>
          <StoryParagraph>
            {stayIntroText || tStay('stayIntroDefault')}
          </StoryParagraph>
        </StoryContainer>
      </CuratorsNoteSection>

      <MapPreviewCard
        href={localMap || kakaoMapUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${stay.name} ${mapLabel}`}
      >
        <MapDotGrid aria-hidden="true" />
        <MapPreviewContent>
          <MapPreviewLabel>
            <HugeiconsIcon icon={MapPinIcon} size={13} strokeWidth={2} /> {tCommon('location')}
          </MapPreviewLabel>
          <MapPreviewName>{stay.name}</MapPreviewName>
          <MapPreviewAddr>{stay.addr}</MapPreviewAddr>
        </MapPreviewContent>
        <MapPreviewAction>
          {mapLabel} <HugeiconsIcon icon={ChevronRightIcon} size={14} strokeWidth={2.5} />
        </MapPreviewAction>
      </MapPreviewCard>

      <SectionTitle>
        <HugeiconsIcon icon={SparklesIcon} size={16} strokeWidth={2} /> {tStay('usageGuide')}
      </SectionTitle>
      <InfoGrid>
        <InfoCard>
          <InfoIconBox>
            <HugeiconsIcon icon={Clock01Icon} size={16} strokeWidth={2} />
          </InfoIconBox>
          <InfoContentBox>
            <InfoLabel>{tStay('checkInOut')}</InfoLabel>
            <InfoVal>
              {detailData?.checkin || detailData?.checkout
                ? tStay('checkInOutValue', {
                    checkin: detailData.checkin || '15:00',
                    checkout: detailData.checkout || '11:00',
                  })
                : tStay('checkInOutDefault')}
            </InfoVal>
          </InfoContentBox>
        </InfoCard>

        <InfoCard>
          <InfoIconBox>
            <HugeiconsIcon icon={Home01Icon} size={16} strokeWidth={2} />
          </InfoIconBox>
          <InfoContentBox>
            <InfoLabel>{tStay('roomStructure')}</InfoLabel>
            <InfoVal>
              {detailData?.roomtype
                ? `${cleanTourApiHtml(detailData.roomtype)}${detailData?.roomcount ? ` (${cleanTourApiHtml(detailData.roomcount)})` : ''}`
                : tStay('roomDefault')}
            </InfoVal>
          </InfoContentBox>
        </InfoCard>

        <InfoCard>
          <InfoIconBox>
            <HugeiconsIcon icon={Car01Icon} size={16} strokeWidth={2} />
          </InfoIconBox>
          <InfoContentBox>
            <InfoLabel>{tStay('parking')}</InfoLabel>
            <InfoVal>
              {cleanTourApiHtml(detailData?.parking) || tStay('parkingDefault')}
            </InfoVal>
          </InfoContentBox>
        </InfoCard>

        <InfoCard>
          <InfoIconBox>
            <HugeiconsIcon icon={Coffee01Icon} size={16} strokeWidth={2} />
          </InfoIconBox>
          <InfoContentBox>
            <InfoLabel>{tStay('amenities')}</InfoLabel>
            <InfoVal>
              {cleanTourApiHtml(detailData?.subfacility) || tStay('amenitiesDefault')}
            </InfoVal>
          </InfoContentBox>
        </InfoCard>

        <InfoCard>
          <InfoIconBox>
            <HugeiconsIcon icon={PhoneIcon} size={16} strokeWidth={2} />
          </InfoIconBox>
          <InfoContentBox>
            <InfoLabel>{tStay('contactPhone')}</InfoLabel>
            <InfoVal>
              {cleanTourApiHtml(detailData?.tel) || tStay('contactDefault')}
            </InfoVal>
          </InfoContentBox>
        </InfoCard>

        <InfoCard>
          <InfoIconBox>
            <HugeiconsIcon icon={GlobeIcon} size={16} strokeWidth={2} />
          </InfoIconBox>
          <InfoContentBox>
            <InfoLabel>{tStay('bookingLink')}</InfoLabel>
            <InfoVal>
              {homepageInfo.url ? (
                <a href={homepageInfo.url} target="_blank" rel="noopener noreferrer">
                  {homepageInfo.label} <HugeiconsIcon icon={ExternalLinkIcon} size={12} style={{ display: 'inline' }} />
                </a>
              ) : (
                <a href={getBookingUrl(stay)} target="_blank" rel="noopener noreferrer">
                  {tStay('checkBooking')} <HugeiconsIcon icon={ExternalLinkIcon} size={12} style={{ display: 'inline' }} />
                </a>
              )}
            </InfoVal>
          </InfoContentBox>
        </InfoCard>
      </InfoGrid>
    </HanokDetailFrame>
  );
}

const DirectBookingButton = styled.a`
  flex: 1.5;
  height: 48px;
  border-radius: 9999px;
  background: var(--color-action-secondary);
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
    background: var(--color-action-secondary-pressed);
    transform: translateY(-1px);
  }
`;

const MapGuideBtn = styled.a`
  height: 48px;
  padding: 0 18px;
  border-radius: 9999px;
  background: #f5f5f4;
  color: ${meok[900]};
  font-size: ${typographyRole.bodySm.fontSize};
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  text-decoration: none;
  transition: all 0.2s ease;

  &:hover {
    background: #e5e5e3;
    transform: translateY(-1px);
  }

  [data-theme='dark'] & {
    background: ${surface.dark.surface};
    color: ${meok[100]};
    &:hover {
      background: #2E2A25;
    }
  }
`;

