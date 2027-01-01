import { useTranslations as usePageText } from 'next-intl';
import { useExploreCopy } from '@/i18n/useExploreCopy';
import { useLocale } from 'next-intl';
import React from 'react';
import Image from 'next/image';
import styled from '@emotion/styled';
import type { StampBookModel } from '../presentation/stampBookModel';
import { StampSkeleton } from './StampBookSkeleton';
import { ACCENT, PROGRESS, TEXT, TEXT_SUBTLE, DIVIDER, PrimaryActionButton, RetryButton } from './StampBook.styles';

const Sidebar = styled.aside`
  min-width: 0;
  padding: 47px 36px 48px 0;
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
  border-radius: var(--radius-xs);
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
  margin-top: 24px;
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
  word-break: keep-all;
  cursor: pointer;
  margin-top: 27px;
  padding: 18px 16px; display: flex; flex-direction: column;
  overflow: hidden;
  border-radius: var(--radius-lg);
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
  border-radius: var(--radius-xs);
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
  links: React.ReactNode;
  onCondition: () => void;
}

export function StampBookSidebar({ model, loading, personalStateLocked, onRequestLogin, gifts, links, onCondition }: SidebarProps) {
  const english = useLocale() !== 'ko';
  const copy = useExploreCopy();
  const txt = usePageText('visit');
  const { summary, goal, giftRatio, giftLead, condition, showApplied, nightStamp } = model;
  const { totalCount, collectedCount: unlockedCount, completionRate: progressPercent, visitedRegionCount } = summary;
  const { requiredRegionCount } = goal;
  return (
    <Sidebar data-stamp-sidebar>
      <div data-stamp-intro>
        <Title>{(copy('MyStampBook'))}</Title>
        <Subtitle data-stamp-subtitle>{(copy('ARecordOfYourHanokVisits'))}</Subtitle>

        <CountRow data-stamp-count>
          {loading ? <StampSkeleton $width={132} $height={32} /> : personalStateLocked ? (
            <RetryButton type="button" onClick={onRequestLogin}>{(copy('LogIn'))}</RetryButton>
          ) : (
            <>
              <Count>{String(unlockedCount).padStart(2, '0')}</Count>
              <CountTotal>/ {txt('stamps',{n:totalCount})}</CountTotal>
              <ProgressPercent>{progressPercent}%</ProgressPercent>
            </>
          )}
        </CountRow>
        <ProgressSegments data-stamp-segments aria-hidden={loading || personalStateLocked || undefined}
          aria-label={loading || personalStateLocked ? undefined : `${unlockedCount} / ${txt('stamps',{n:totalCount})}`}>
          {Array.from({ length: totalCount }, (_, index) => (
            <ProgressSegment key={index} $active={!loading && !personalStateLocked && index < unlockedCount} />
          ))}
        </ProgressSegments>
      </div>

      <div data-stamp-goal>
        <SidebarSectionTitle>{(copy('NextGoal'))}</SidebarSectionTitle>
        <GoalRow>
          <GoalName>{(copy('EightProvincesSeal'))}</GoalName>
          {!personalStateLocked && !loading && <GoalProgress>{visitedRegionCount} / {txt('regions',{n:requiredRegionCount})}</GoalProgress>}
        </GoalRow>
        <GoalDescription>
          {loading ? <StampSkeleton $width={200} $height={46} /> : personalStateLocked
            ? (copy('LogInToSeeTheRegionsYouVisited'))
            : english ? (visitedRegionCount < requiredRegionCount
              ? txt('goal',{n:requiredRegionCount-visitedRegionCount}) : txt('complete')) : goal.description}
        </GoalDescription>
      </div>

      {links}
      <SidebarDivider data-stamp-divider />
      <GiftCard id="stamp-rewards" data-stamp-gift type="button" onClick={gifts}>
        <GiftLead>{english ? copy('giftTitle') : giftLead}</GiftLead>
        <GiftProgressTrack data-stamp-gift-track $ratio={giftRatio} aria-hidden="true" />
        <GiftOni src="/images/stamps/oni_present.png" alt="" width={60} height={60} />
        <GiftPrimary data-stamp-gift-detail>{(copy('Day30DaysSmilingOniProfile'))}</GiftPrimary>
        <GiftSecondary data-stamp-gift-detail>{(copy('Day90DaysHanokCover120DaysPostcard'))}</GiftSecondary>
      </GiftCard>

      <ConditionButton data-stamp-condition data-applied={showApplied} type="button" onClick={onCondition} disabled={!nightStamp}>
        {!english ? condition.label : condition.target === 'areas' ? txt('more') : condition.target === 'gifts' ? txt('gifts') : txt('moon')}
      </ConditionButton>
    </Sidebar>
  );
}
