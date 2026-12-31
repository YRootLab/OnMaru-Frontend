'use client';

import React, { useState } from 'react';
import styled from '@emotion/styled';
import { useTranslations } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import { transientProps } from '@/design-system/styled';
import { meok, lightPalette, typographyRole } from '@/design-system/tokens';
import { HugeiconsIcon } from '@hugeicons/react'
import { SparklesIcon, ArrowRight01Icon } from '@hugeicons/core-free-icons'
import { useRegionName } from '@/features/hanok-archive/hooks/useRegionName';
import type { Village } from '@/features/hanok-archive/types';
import { filterLabel } from '@/features/hanok-archive/filterLabels';

const HeroContainer = styled.section`
  position: relative;
  width: 100%;
  border-radius: var(--radius-2xl);
  overflow: hidden;

  background: #191f28;
  color: #ffffff;
  margin-bottom: 56px;
`;

const SlideImage = styled(motion.div, transientProps)<{ $bg: string }>`
  position: absolute;
  inset: 0;
  background-image: url(${({ $bg }) => $bg});
  background-size: cover;
  background-position: center;

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(
      180deg,
      rgba(25, 31, 40, 0.2) 0%,
      rgba(25, 31, 40, 0.5) 50%,
      rgba(25, 31, 40, 0.92) 100%
    );
  }
`;

const ContentOverlay = styled.div`
  position: relative;
  z-index: 2;
  padding: clamp(36px, 6vw, 64px) clamp(24px, 5vw, 48px);
  min-height: 400px;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
`;

const EyebrowBadge = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  padding: 6px 14px;
  border-radius: 9999px;
  font-size: ${typographyRole.label.fontSize};
  font-weight: 400;
  color: #ffffff;

  margin-bottom: 16px;
  width: fit-content;

  span.stamp {
    color: ${lightPalette.juhong[200]};
  }
`;

const Title = styled.h2`
  font-family: var(--font-traditional-title);
  font-size: ${typographyRole.sectionTitle.fontSize};
  font-weight: 700;
  color: #ffffff;
  margin: 0 0 12px;
  letter-spacing: -0.01em;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.5);
`;

const Description = styled.p`
  font-family: var(--font-traditional-body);
  font-size: ${typographyRole.body.fontSize};
  color: rgba(255, 255, 255, 0.9);
  line-height: 1.7;
  max-width: 680px;
  margin: 0 0 24px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const ControlsRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
`;

const Indicators = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const Dot = styled.button<{ $active: boolean }>`
  width: ${({ $active }) => ($active ? '28px' : '8px')};
  height: 8px;
  border-radius: 9999px;
  background: ${({ $active }) =>
    $active ? lightPalette.juhong[400] : 'rgba(255, 255, 255, 0.35)'};

  cursor: pointer;
  transition: all 0.3s ease;
`;

const DetailBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: #ffffff;
  color: ${meok[900]};
  font-size: ${typographyRole.bodySm.fontSize};
  font-weight: 500;
  padding: 10px 22px;
  border-radius: 9999px;

  cursor: pointer;
  transition: transform 0.18s ease, background 0.18s ease;

  &:hover {
    background: ${lightPalette.juhong[50]};
    color: ${lightPalette.juhong[700]};
    transform: translateY(-2px);
  }
`;

interface HanokHeroProps {
  villages: Village[];
  onSelectVillage: (v: Village) => void;
}

export default function HanokHero({ villages, onSelectVillage }: HanokHeroProps) {
  const t = useTranslations('hanok.hero');
  const tFilterLabels = useTranslations('hanok.filterLabels');
  const regionLabel = useRegionName();
  const featured = React.useMemo(() => {
    return [...villages]
      .filter((v) => v.hasImage && v.image)
      .sort((a, b) => {
        const scoreA = (a.badges.includes('세계유산') ? 100 : 0) + (a.badges.includes('국가지정') ? 50 : 0) + a.badges.length;
        const scoreB = (b.badges.includes('세계유산') ? 100 : 0) + (b.badges.includes('국가지정') ? 50 : 0) + b.badges.length;
        return scoreB - scoreA;
      })
      .slice(0, 4);
  }, [villages]);

  const [index, setIndex] = useState(0);

  if (featured.length === 0) return null;

  const current = featured[index % featured.length];

  return (
    <HeroContainer>
      <AnimatePresence mode="wait">
        <SlideImage
          key={current.id}
          $bg={current.image!}
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
        />
      </AnimatePresence>

      <ContentOverlay>
        <EyebrowBadge>
          <span className="stamp" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <HugeiconsIcon icon={SparklesIcon} size={13} strokeWidth={2} /> {t('specialCuration')}
          </span>
          <span>{regionLabel(current.region)} · {tFilterLabels.has(current.type as never) ? tFilterLabels(current.type as never) : filterLabel(current.type)}</span>
        </EyebrowBadge>

        <Title>{current.name}</Title>
        <Description>{current.summary || current.overview}</Description>

        <ControlsRow>
          <Indicators>
            {featured.map((item, i) => (
              <Dot
                key={item.id}
                $active={i === index}
                onClick={() => setIndex(i)}
                aria-label={t('goToSlide', { index: i + 1 })}
              />
            ))}
          </Indicators>

          <DetailBtn onClick={() => onSelectVillage(current)}>
            {t('viewDetail')} <HugeiconsIcon icon={ArrowRight01Icon} size={14} strokeWidth={2} />
          </DetailBtn>
        </ControlsRow>
      </ContentOverlay>
    </HeroContainer>
  );
}
