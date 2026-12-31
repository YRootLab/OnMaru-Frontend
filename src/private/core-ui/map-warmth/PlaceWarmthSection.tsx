'use client';

import { useLocale } from 'next-intl';
import ReviewTranslation from '@/shared/components/ReviewTranslation';
import React, { useState } from 'react';
import styled from '@emotion/styled';
import { HugeiconsIcon } from '@hugeicons/react'
import { FlameIcon, Leaf01Icon, UsersIcon, PlusSignIcon, MessageCircleIcon } from '@hugeicons/core-free-icons'
import { palette, meok, surface, typographyRole } from '@/design-system/tokens';
import { usePlaceVisitReviews } from '@/features/visit-review/public/forms';
import WriteWarmthModal from './WriteWarmthModal';
import MoodSelector from './MoodSelector';
import { hasAuthenticatedUser, showLoginRequiredToast } from '@/features/auth/public/session';

interface PlaceWarmthSectionProps {
  placeId: string;
  placeName: string;
  lat: number;
  lng: number;
}

const SectionContainer = styled.section`
  margin-top: 20px;
  padding: 16px;
`;

const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
`;

const TitleBox = styled.div`
  display: flex;
  align-items: center;
  gap: 7px;
`;

const SectionTitle = styled.h3`
  margin: 0;
  font-size: ${typographyRole.bodySm.fontSize};
  font-weight: 500;
  color: ${meok[900]};

  [data-theme='dark'] & {
    color: #ffffff;
  }
`;

const CountBadge = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 9999px;
  background: ${palette.juhong[50]};
  color: ${palette.juhong[700]};
  font-size: ${typographyRole.caption.fontSize};
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  border: none;

  [data-theme='dark'] & {
    background: rgba(255, 106, 16, 0.18);
    color: ${palette.juhong[300]};
  }
`;

const WriteButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 30px;
  padding: 0 12px;
  border: none;
  border-radius: 9999px;
  background: ${palette.juhong[50]};
  color: ${palette.juhong[700]};
  font-family: inherit;
  font-size: ${typographyRole.label.fontSize};
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover {
    background: ${palette.juhong[500]};
    color: #ffffff;
  }

  &:active {
    transform: scale(0.96);
  }

  [data-theme='dark'] & {
    background: rgba(255, 106, 16, 0.14);
    color: ${palette.juhong[300]};

    &:hover {
      background: ${palette.juhong[500]};
      color: #ffffff;
    }
  }
`;

const WarmthList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const WarmthCard = styled.div`
  padding: 14px 16px;
  border-radius: 18px;
  background: #f8f8f7;
  border: none;
  transition: transform 0.15s ease;

  &:hover {
    transform: translateY(-1px);
  }

  [data-theme='dark'] & {
    background: ${surface.dark.surface};
  }
`;

const CardTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
`;

const LeftBadges = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
`;

const MoodBadge = styled.span<{ $mood?: '한적' | '북적' }>`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2.5px 7px;
  border-radius: 6px;
  font-size: ${typographyRole.caption.fontSize};
  font-weight: 700;
  color: ${palette.juhong[800]};
  background: ${palette.juhong[50]};

  [data-theme='dark'] & {
    background: rgba(255, 255, 255, 0.08);
    color: #e2e8f0;
  }
`;

const TimeAndMine = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
`;

const MineBadge = styled.span`
  padding: 1.5px 6px;
  border-radius: 4px;
  background: ${meok[900]};
  color: #ffffff;
  font-size: ${typographyRole.caption.fontSize};
  font-weight: 700;
`;

const TimeText = styled.span`
  font-size: ${typographyRole.caption.fontSize};
  color: ${meok[400]};
`;

const MoodSelectorWrap = styled.div`
  margin: 6px 0 10px;
`;

const TagList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-bottom: 8px;
`;

const TagItem = styled.span`
  padding: 2px 8px;
  border-radius: 6px;
  background: rgba(255, 106, 16, 0.08);
  color: ${palette.juhong[800]};
  font-size: ${typographyRole.caption.fontSize};
  font-weight: 500;

  [data-theme='dark'] & {
    background: rgba(255, 106, 16, 0.16);
    color: ${palette.juhong[300]};
  }
`;

const WarmthText = styled.p`
  margin: 0;
  font-size: ${typographyRole.bodySm.fontSize};
  font-weight: 500;
  line-height: 1.55;
  color: ${meok[900]};
  word-break: keep-all;

  [data-theme='dark'] & {
    color: #f1f5f9;
  }
`;

const EmptyBox = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px 16px;
  border-radius: 16px;
  background: #f8f8f7;
  text-align: center;

  [data-theme='dark'] & {
    background: ${surface.dark.surface};
  }
`;

const EmptyIconBox = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: ${palette.juhong[50]};
  color: ${palette.juhong[600]};
  margin-bottom: 10px;

  [data-theme='dark'] & {
    background: rgba(255, 106, 16, 0.18);
    color: ${palette.juhong[300]};
  }
`;

const EmptyTitle = styled.div`
  font-size: ${typographyRole.bodySm.fontSize};
  font-weight: 500;
  color: ${meok[900]};
  margin-bottom: 4px;

  [data-theme='dark'] & {
    color: #ffffff;
  }
`;

const EmptySub = styled.div`
  font-size: ${typographyRole.label.fontSize};
  color: ${meok[500]};
  margin-bottom: 12px;

  [data-theme='dark'] & {
    color: #cbd5e1;
  }
`;

const EmptyActionBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 32px;
  padding: 0 14px;

  border: none;
  border-radius: 9999px;
  background: ${palette.juhong[500]};
  color: #ffffff;
  font-family: inherit;
  font-size: ${typographyRole.label.fontSize};
  font-weight: 500;
  cursor: pointer;

  transition: background 0.15s ease;

  &:hover {
    background: ${palette.juhong[600]};
  }

  [data-theme='dark'] & {
    background: ${palette.juhong[500]};

    &:hover {
      background: ${palette.juhong[400]};
    }
  }
`;

function formatRelativeTime(isoString: string): string {
  try {
    const diff = Date.now() - new Date(isoString).getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    if (minutes < 5) return '방금 전';
    if (minutes < 60) return `${minutes}분 전`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}시간 전`;
    const days = Math.floor(hours / 24);
    if (days === 1) return '어제';
    if (days < 30) return `${days}일 전`;
    return '최근';
  } catch {
    return '최근';
  }
}


export default function PlaceWarmthSection({
  placeId,
  placeName,
  lat,
  lng,
}: PlaceWarmthSectionProps) {
  const english = useLocale() === 'en';
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { data: matchedWarmths, loading, error, prepend } = usePlaceVisitReviews(placeId);

  const handleOpenModal = () => {
    if (!hasAuthenticatedUser()) { showLoginRequiredToast(); return; }
    setIsModalOpen(true);
  };

  return (
    <>
      <SectionContainer id="place-warmth-section">
        <SectionHeader>
          <TitleBox>
            <HugeiconsIcon icon={FlameIcon} size={16} strokeWidth={2} color={palette.juhong[500]} />
            <SectionTitle>{english ? 'Traveler reviews' : '머문 이들의 온기'}</SectionTitle>
            <CountBadge>{matchedWarmths.length}</CountBadge>
          </TitleBox>
          <WriteButton type="button" onClick={handleOpenModal}>
            <HugeiconsIcon icon={PlusSignIcon} size={14} strokeWidth={2} />
            <span>{english ? 'Write a review' : '온기 남기기'}</span>
          </WriteButton>
        </SectionHeader>

        {matchedWarmths.length > 0 ? (
          <WarmthList>
            {matchedWarmths.map((item) => (
              <WarmthCard key={item.id}>
                <CardTop>
                  <LeftBadges>
                    <MoodBadge $mood={item.mood}>
                      {item.mood === '한적' ? <HugeiconsIcon icon={Leaf01Icon} size={12} strokeWidth={2} /> : <HugeiconsIcon icon={UsersIcon} size={12} strokeWidth={2} />}
                      <span>{english ? (item.mood === '한적' ? 'Quiet' : 'Busy') : item.mood}</span>
                    </MoodBadge>
                  </LeftBadges>
                  <TimeAndMine>
                    {item.mine && <MineBadge>{english ? 'My review' : '내가 남김'}</MineBadge>}
                    <TimeText>{english ? new Date(item.createdAt).toLocaleDateString('en') : formatRelativeTime(item.createdAt)}</TimeText>
                  </TimeAndMine>
                </CardTop>

                {}
                {item.score && (
                  <MoodSelectorWrap>
                    <MoodSelector value={item.score} readonly />
                  </MoodSelectorWrap>
                )}

                {}
                {item.tags && item.tags.length > 0 && (
                  <TagList>
                    {item.tags.map((t, idx) => (
                      <TagItem key={idx}>{t}</TagItem>
                    ))}
                  </TagList>
                )}

                <WarmthText>{item.text}</WarmthText>
            <ReviewTranslation key={item.text} text={item.text} />
              </WarmthCard>
            ))}
          </WarmthList>
        ) : !loading ? (
          <EmptyBox>
            <EmptyIconBox>
              <HugeiconsIcon icon={MessageCircleIcon} size={20} strokeWidth={2} />
            </EmptyIconBox>
            <EmptyTitle>{english ? 'No reviews yet' : '아직 남긴 온기가 없어요'}</EmptyTitle>
            <EmptySub>{english ? (error ? 'Unable to load reviews' : 'Share the first review.') : error ? '후기를 불러오지 못했습니다.' : '첫 번째 이야기를 남겨보세요.'}</EmptySub>
            <EmptyActionBtn type="button" onClick={handleOpenModal}>
              <HugeiconsIcon icon={PlusSignIcon} size={14} strokeWidth={2} />
              <span>{english ? 'Share a story' : '이야기 남기기'}</span>
            </EmptyActionBtn>
          </EmptyBox>
        ) : null}
      </SectionContainer>

      <WriteWarmthModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        defaultPlace={{
          id: placeId,
          name: placeName,
          lat,
          lng,
        }}
        onCreated={prepend}
      />
    </>
  );
}
