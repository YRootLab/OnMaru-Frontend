import { useLocale } from 'next-intl';
import React from 'react';
import Image from 'next/image';
import styled from '@emotion/styled';
import type { StampBookModel } from '../presentation/stampBookModel';
import { StampSkeleton } from './StampBookSkeleton';
import { ACCENT, PROGRESS, TEXT, TEXT_SUBTLE, DIVIDER, PrimaryActionButton, RetryButton } from './StampBook.styles';

const Sidebar = styled.aside`
  min-width: 0;
  padding: 47px 36px 48px;
  border-right: 1px solid ${DIVIDER};

  @media (max-width: 1120px) {
    padding: 40px clamp(20px, 5vw, 48px);
    border-right: 0;
    border-bottom: 1px solid ${DIVIDER};
  }
`;

const Title = styled.h1`
  margin: 0;
  color: ${TEXT};
  font-family: var(--font-display);
  font-size: clamp(30px, 3vw, 36px);
  font-weight: 400;
  line-height: 1.44;
  letter-spacing: 0;
`;

const Subtitle = styled.p`
  margin: 12px 0 0;
  color: ${TEXT_SUBTLE};
  font-size: 17px;
  font-weight: 500;
  line-height: 25px;
  letter-spacing: -0.03em;
`;

const CountRow = styled.div`
  margin-top: 39px;
  min-height: 67px; align-items: center;
  display: flex;
  gap: 14px;
`;

const Count = styled.strong`
  color: ${ACCENT};
  font-size: 52px;
  line-height: 1;
  letter-spacing: -0.03em;
`;

const CountTotal = styled.span`
  color: ${TEXT_SUBTLE};
  font-size: 21px;
  font-weight: 700;
`;

const ProgressPercent = styled.span`
  margin-left: auto;
  color: ${ACCENT};
  font-size: 16px;
  font-weight: 700;
`;

const ProgressSegments = styled.div`
  margin-top: 26px;
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 5px;
`;

const ProgressSegment = styled.span<{ $active: boolean }>`
  height: 8px;
  border-radius: 4px;
  background: ${({ $active }) => ($active ? PROGRESS : DIVIDER)};
`;

const SidebarSectionTitle = styled.h2`
  margin: 28px 0 0;
  color: ${TEXT};
  font-size: 21px;
  font-weight: 700;
  line-height: 30px;
  letter-spacing: -0.03em;
`;

const GoalRow = styled.div`
  margin-top: 15px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
`;

const GoalName = styled.strong`
  color: ${TEXT};
  font-size: 18px;
  line-height: 26px;
`;

const GoalProgress = styled.strong`
  color: ${ACCENT};
  font-size: 16px;
  line-height: 23px;
  white-space: nowrap;
`;

const GoalDescription = styled.p`
  margin: 11px 0 0;
  min-height: 46px;
  color: ${TEXT_SUBTLE};
  font-size: 16px;
  font-weight: 500;
  line-height: 23px;
  letter-spacing: -0.03em;
  white-space: pre-line;
`;

const SidebarDivider = styled.div`
  height: 1px;
  margin-top: 93px;
  background: ${DIVIDER};

  @media (max-width: 1120px) {
    margin-top: 36px;
  }
`;

const GiftCard = styled.button`
  position: relative;
  min-height: 190px;
  width: 100%;
  border: 0;
  font: inherit;
  text-align: left;
  cursor: pointer;
  margin-top: 27px;
  padding: 18px 16px; display: flex; flex-direction: column;
  overflow: hidden;
  border-radius: 14px;
  background: var(--color-action-primary-bg);
  color: ${TEXT};
  text-decoration: none;
`;

const GiftLead = styled.strong`
  display: block;
  padding-right: 70px;
  color: ${ACCENT};
  font-size: 20px;
  line-height: 29px;
`;

const GiftProgressTrack = styled.span<{ $ratio: number }>`
  position: relative;
  display: block;
  width: calc(100% - 78px);
  height: 6px;
  margin-top: 17px;
  overflow: hidden;
  border-radius: 3px;
  background: var(--color-border-default);

  &::after {
    content: '';
    position: absolute;
    inset: 0 auto 0 0;
    width: ${({ $ratio }) => $ratio * 100}%;
    border-radius: inherit;
    background: ${PROGRESS};
  }
`;

const GiftOni = styled(Image)`
  position: absolute;
  top: 8px;
  right: 24px;
  width: 60px;
  height: 60px;
  object-fit: contain;
`;

const GiftPrimary = styled.strong`
  display: block;
  margin-top: 16px;
  font-size: 17px;
  line-height: 25px;
`;

const GiftSecondary = styled.span`
  display: block;
  margin-top: 19px;
  color: ${TEXT_SUBTLE};
  font-size: 15px;
  line-height: 22px;
`;

const ConditionButton = styled(PrimaryActionButton)`
  &[data-applied="true"] { background: var(--color-bg-card); color: var(--color-action-primary-text); }
  width: 100%;
  min-height: 52px;
  margin-top: 35px;
`;

interface SidebarProps {
  model: StampBookModel;
  loading: boolean;
  personalStateLocked: boolean;
  onRequestLogin?: () => void;
  gifts: () => void;
  onCondition: () => void;
}

export function StampBookSidebar({ model, loading, personalStateLocked, onRequestLogin, gifts, onCondition }: SidebarProps) {
  const english = useLocale() === 'en';
  const { summary, goal, giftRatio, giftLead, condition, showApplied, nightStamp } = model;
  const { totalCount, collectedCount: unlockedCount, completionRate: progressPercent, visitedRegionCount } = summary;
  const { requiredRegionCount } = goal;
  return (
    <Sidebar data-stamp-sidebar>
      <div data-stamp-intro>
        <Title>{(english ? 'My stamp book' : '나의 수결첩')}</Title>
        <Subtitle data-stamp-subtitle>{(english ? 'A record of your hanok visits' : '한옥을 찾아가 찍은 나만의 여행 기록')}</Subtitle>

        <CountRow data-stamp-count>
          {loading ? <StampSkeleton $width={132} $height={32} /> : personalStateLocked ? (
            <RetryButton type="button" onClick={onRequestLogin}>{(english ? 'Log in' : '로그인')}</RetryButton>
          ) : (
            <>
              <Count>{String(unlockedCount).padStart(2, '0')}</Count>
              <CountTotal>/ {totalCount}<span>개</span></CountTotal>
              <ProgressPercent>{progressPercent}%</ProgressPercent>
            </>
          )}
        </CountRow>
        <ProgressSegments data-stamp-segments aria-hidden={loading || personalStateLocked || undefined}
          aria-label={loading || personalStateLocked ? undefined : `인장 ${totalCount}개 중 ${unlockedCount}개 획득`}>
          {Array.from({ length: totalCount }, (_, index) => (
            <ProgressSegment key={index} $active={!loading && !personalStateLocked && index < unlockedCount} />
          ))}
        </ProgressSegments>
      </div>

      <div data-stamp-goal>
        <SidebarSectionTitle>{(english ? 'Next goal' : '다음 목표')}</SidebarSectionTitle>
        <GoalRow>
          <GoalName>{(english ? 'Eight Provinces Seal' : '팔도 유람 팔도어보')}</GoalName>
          {!personalStateLocked && !loading && <GoalProgress>{visitedRegionCount} / {requiredRegionCount} 권역</GoalProgress>}
        </GoalRow>
        <GoalDescription>
          {loading ? <StampSkeleton $width={200} $height={46} /> : personalStateLocked
            ? (english ? 'Log in to see the regions you visited.' : '로그인하고 나의 방문 권역을 확인해 보세요.')
            : goal.description}
        </GoalDescription>
      </div>

      <SidebarDivider data-stamp-divider />
      <GiftCard id="stamp-rewards" data-stamp-gift type="button" onClick={gifts}>
        <GiftLead>{english ? 'Milestone gifts' : giftLead}</GiftLead>
        <GiftProgressTrack data-stamp-gift-track $ratio={giftRatio} aria-hidden="true" />
        <GiftOni src="/images/stamps/oni_present.png" alt="" width={60} height={60} />
        <GiftPrimary data-stamp-gift-detail>{(english ? '30 days · Smiling Oni profile' : '30일　눈웃음온이 프로필')}</GiftPrimary>
        <GiftSecondary data-stamp-gift-detail>{(english ? '90 days · Hanok cover · 120 days · Postcard' : '90일　한옥마을 표지　·　120일　풍류 엽서')}</GiftSecondary>
      </GiftCard>

      <ConditionButton data-stamp-condition data-applied={showApplied} type="button" onClick={onCondition} disabled={!nightStamp}>
        {english && personalStateLocked ? 'How to earn Moonlight Walker' : condition.label}
      </ConditionButton>
    </Sidebar>
  );
}
