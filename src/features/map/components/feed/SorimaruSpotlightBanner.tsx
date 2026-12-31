'use client';

import React from 'react';
import styled from '@emotion/styled';
import { useLocale, useTranslations } from 'next-intl';
import { HugeiconsIcon } from '@hugeicons/react';
import { PlayIcon } from '@hugeicons/core-free-icons';
import { lightPalette, meok, surface, typographyRole } from '@/design-system/tokens';

import { useSorimaruAudioStore } from '@/features/sorimaru-audio/public/player';
import { useMapStore } from '@/features/map/hooks/useMapStore';
import { distanceInMeters } from '@/features/map/utils/geo';
import { containsHangul, localizeKoreanPlaceName } from '@/shared/utils/romanizeKorean';

// useMapNearbyStories의 조회 반경과 같다. 저장소에는 지나온 지역의 이야기도 쌓여 있다.
const NEARBY_RADIUS_M = 5000;

const CardContainer = styled.div`
  position: relative;
  margin: 0 14px 14px;
  padding: 16px 18px;
  border-radius: 18px;
  background: linear-gradient(135deg, ${lightPalette.jangmi[50]} 0%, ${surface.light.card} 100%);
  overflow: hidden;
  transition: transform 0.18s ease, box-shadow 0.18s ease;

  &:hover {
    transform: translateY(-1px);
  }

  [data-theme='dark'] & {
    background: ${surface.dark.card};
    border: 1px solid rgba(255, 255, 255, 0.08);
  }
`;

const SectionHeading = styled.h3`
  margin: 10px 14px 10px;
  font-size: 0.9375rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: ${meok[900]};

  [data-theme='dark'] & { color: ${meok[100]}; }
`;

const TopRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
`;

const DurationText = styled.span`
  flex: none;
  font-size: ${typographyRole.caption.fontSize};
  font-weight: 500;
  color: ${meok[500]};
`;

const StoryTitle = styled.h4`
  margin: 0;
  font-size: ${typographyRole.bodySm.fontSize};
  font-weight: 700;
  color: ${meok[900]};
  letter-spacing: -0.01em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  [data-theme='dark'] & {
    color: ${meok[100]};
  }
`;

const StoryExcerpt = styled.p`
  margin: 0 0 12px;
  font-size: ${typographyRole.label.fontSize};
  line-height: 1.4;
  color: ${meok[500]};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  [data-theme='dark'] & {
    color: ${meok[400]};
  }
`;

const ActionRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
`;

const DocentTag = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: ${typographyRole.label.fontSize};
  font-weight: 500;
  color: ${lightPalette.jangmi[700]};
`;

const StartBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 32px;
  padding: 0 14px;
  border-radius: 9999px;

  background: ${lightPalette.jangmi[500]};
  color: ${surface.light.card};
  font-family: inherit;
  font-size: ${typographyRole.label.fontSize};
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s cubic-bezier(0.16, 1, 0.3, 1);

  &:hover {
    background: ${lightPalette.jangmi[400]};
    transform: translateY(-1px);

  }

  &:active {
    transform: scale(0.96);
  }
`;

const OriginalTitleDetails = styled.details`
  margin: -6px 0 10px;
  font-size: ${typographyRole.caption.fontSize};
  color: ${meok[500]};
  [data-theme='dark'] & { color: ${meok[400]}; }
  summary {
    cursor: pointer;
    user-select: none;
  }
  p {
    margin: 4px 0 0;
    line-height: 1.4;
    color: ${meok[700]};
    [data-theme='dark'] & { color: ${meok[300]}; }
  }
`;

export default function SorimaruSpotlightBanner() {
  const locale = useLocale();
  const t = useTranslations('map.feed');
  const tDetail = useTranslations('map.detail');
  const availableStories = useSorimaruAudioStore((s) => s.availableStories);
  const selectAndLoadStory = useSorimaruAudioStore((s) => s.selectAndLoadStory);
  const center = useMapStore((s) => s.center);

  const spotlightStory = React.useMemo(() => {
    let closest: (typeof availableStories)[number] | null = null;
    let minDistance = NEARBY_RADIUS_M;
    for (const story of availableStories) {
      if (!story.coordinates) continue;
      const distance = distanceInMeters(center, story.coordinates);
      if (distance <= minDistance) {
        minDistance = distance;
        closest = story;
      }
    }
    return closest;
  }, [availableStories, center]);

  if (!spotlightStory) return null;

  const translatedTitle = spotlightStory.title && !containsHangul(spotlightStory.title)
    ? spotlightStory.title
    : null;
  const sourceTitle = spotlightStory.audioTitle || spotlightStory.title;
  const displayTitle = locale !== 'ko' && containsHangul(sourceTitle)
    ? translatedTitle || localizeKoreanPlaceName(spotlightStory.title, locale)
    : sourceTitle;
  const showOriginalAudioTitle = Boolean(
    locale !== 'ko'
    && spotlightStory.audioTitle
    && containsHangul(spotlightStory.audioTitle)
    && displayTitle !== spotlightStory.audioTitle,
  );

  return (
    <section>
      <SectionHeading>{t('sorimaruHeading')}</SectionHeading>
      <CardContainer>
        <TopRow>
          <StoryTitle>{displayTitle}</StoryTitle>
          {spotlightStory.durationSeconds > 0 && (
            <DurationText>{t('durationMinutes', { min: Math.ceil(spotlightStory.durationSeconds / 60) })}</DurationText>
          )}
        </TopRow>
        {showOriginalAudioTitle && (
          <OriginalTitleDetails>
            <summary>{tDetail('originalKorean')}</summary>
            <p lang="ko">{spotlightStory.audioTitle}</p>
          </OriginalTitleDetails>
        )}
        <StoryExcerpt>{spotlightStory.region.name}</StoryExcerpt>
        <ActionRow>
          <DocentTag><span>{t('audioGuideLabel')}</span></DocentTag>
          <StartBtn type="button" onClick={() => void selectAndLoadStory(spotlightStory, 'play')}>
            <HugeiconsIcon icon={PlayIcon} size={13} fill="currentColor" className="ml-0.5" />
            <span>{t('tourStart')}</span>
          </StartBtn>
        </ActionRow>
      </CardContainer>
    </section>
  );
}
