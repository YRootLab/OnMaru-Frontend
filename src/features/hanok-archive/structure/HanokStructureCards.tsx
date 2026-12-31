'use client';










import React, { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import styled from '@emotion/styled';
import { motion } from 'framer-motion';
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowUpRight01Icon, Layers01Icon, SunMediumIcon } from '@hugeicons/core-free-icons'
import { useTranslations } from 'next-intl';

import { meok, palette, lightPalette, surface, ringShadow, typographyRole, spacingLayout } from '@/design-system/tokens';
import SectionHeader from '@/features/hanok-archive/components/SectionHeader';

const SolarShadowModal = dynamic(() => import('./SolarShadowModal'), { ssr: false });
const HanokAssemblyModal = dynamic(() => import('./HanokAssemblyModal'), { ssr: false });

type OpenModal = 'shadow' | 'assembly' | null;

const SectionWrapper = styled.section`
  position: relative;
  width: 100%;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${spacingLayout.cardGap};

  @media (max-width: 767px) {
    grid-template-columns: 1fr;
  }
`;

const CardContainer = styled.button<{ $accentColor: string }>`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  padding: 0;
  border-radius: var(--radius-2xl);
  border: none;
  background: #ffffff;
  box-shadow: ${ringShadow.light.card};
  text-align: left;
  font-family: inherit;
  cursor: pointer;
  overflow: hidden;
  transition:
    transform 0.28s cubic-bezier(0.16, 1, 0.3, 1),
    box-shadow 0.28s cubic-bezier(0.16, 1, 0.3, 1);

  &:hover {
    transform: translateY(-5px);
    box-shadow: ${ringShadow.light.cardHoverGlow};
  }

  &:focus-visible {
    outline: 2px solid ${({ $accentColor }) => $accentColor};
    outline-offset: 4px;
  }

  [data-theme='dark'] & {
    background: ${surface.dark.card};
    box-shadow: ${ringShadow.dark.card};
  }

  [data-theme='dark'] &:hover {
    box-shadow: ${ringShadow.dark.cardHoverGlow};
  }
`;

const CardBody = styled.div`
  padding: ${spacingLayout.cardPadding} clamp(24px, 2.8vw, 36px) ${spacingLayout.cardPadding};
`;

const SectionLabel = styled.div<{ $color: string }>`
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: ${typographyRole.eyebrow.fontSize};
  font-weight: 700;
  letter-spacing: ${typographyRole.eyebrow.letterSpacing};
  color: ${({ $color }) => $color};
  margin-bottom: 12px;
`;

const CardTitle = styled.h3`
  font-family: var(--font-hanok);
  font-size: ${typographyRole.cardTitle.fontSize};
  font-weight: ${typographyRole.cardTitle.fontWeight};
  letter-spacing: ${typographyRole.cardTitle.letterSpacing};
  line-height: 1.35;
  color: ${meok[900]};
  margin: 0 0 8px;
  word-break: keep-all;

  [data-theme='dark'] & {
    color: ${meok[100]};
  }
`;

const CardDesc = styled.p`
  font-size: ${typographyRole.body.fontSize};
  font-weight: 400;
  line-height: 1.65;
  color: ${meok[700]};
  margin: 0;
  word-break: keep-all;

  [data-theme='dark'] & {
    color: ${meok[300]};
  }
`;





const PreviewCanvas = styled.div<{ $bg: string }>`
  position: relative;
  width: 100%;
  height: clamp(200px, 24vw, 240px);
  background: ${({ $bg }) => $bg};
  overflow: hidden;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  display: flex;
  align-items: center;
  justify-content: center;

  [data-theme='dark'] & {
    border-color: rgba(255, 255, 255, 0.06);
  }
`;

const PreviewBadge = styled.div`
  position: absolute;
  right: 14px;
  bottom: 10px;
  padding: 6px 12px;
  border-radius: 9999px;
  background: rgba(0, 0, 0, 0.55);
  color: #ffffff;
  font-size: ${typographyRole.bodySm.fontSize};
  font-weight: 400;
  line-height: 1.35;
  letter-spacing: -0.01em;
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
`;


const MoreLink = styled.div<{ $color: string }>`
  margin-top: 12px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: ${({ $color }) => $color};
  font-size: ${typographyRole.bodySm.fontSize};
  font-weight: 500;

  svg {
    transition: transform 0.22s ease;
  }

  ${CardContainer}:hover & svg {
    transform: translate(2px, -2px);
  }
`;

export default function HanokStructureCards() {
  const t = useTranslations('hanok.structure');
  const [open, setOpen] = useState<OpenModal>(null);
  const close = useCallback(() => setOpen(null), []);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(null);
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [open]);

  return (
    <SectionWrapper aria-labelledby="structure-heading">
      <div>
        <SectionHeader
          id="structure-heading"
          title={t('sectionTitle')}
        />
      </div>
      <div>
        <Grid>
        {}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={{
              hidden: { opacity: 0, y: 20 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] } },
            }}
            style={{ position: 'relative' }}
          >
        <CardContainer
          type="button"
          onClick={() => setOpen('shadow')}
          $accentColor={palette.hwanggeum[500]}
          aria-label={t('sunlightAria')}
        >
          <PreviewCanvas $bg="rgba(255, 184, 0, 0.07)" aria-hidden="true">
            <video
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center 12%',
                transform: 'scale(1.3)',
                transformOrigin: '38% 28%',
                display: 'block',
              }}
            >
              <source src="/videos/Oni_standing.mp4" type="video/mp4" />
            </video>
            <PreviewBadge>{t('sunlightBadge')}</PreviewBadge>
          </PreviewCanvas>

          <CardBody>
            <CardTitle>{t('sunlightTitle')}</CardTitle>
            <SectionLabel $color={lightPalette.hwanggeum[700]}>
              <HugeiconsIcon icon={SunMediumIcon} size={14} /> {t('sunlightTopic')}
            </SectionLabel>
            <CardDesc>
              {t('sunlightDesc1')}
              <br />
              {t('sunlightDesc2')}
            </CardDesc>

            <MoreLink $color={lightPalette.hwanggeum[700]}>
              <span>{t('view3D')}</span>
              <HugeiconsIcon icon={ArrowUpRight01Icon} size={16} />
            </MoreLink>
          </CardBody>
        </CardContainer>
          </motion.div>

        {}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={{
              hidden: { opacity: 0, y: 20 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as [number, number, number, number], delay: 0.1 } },
            }}
            style={{ position: 'relative' }}
          >
        <CardContainer
          type="button"
          onClick={() => setOpen('assembly')}
          $accentColor={palette.juhong[500]}
          aria-label={t('assemblyAria')}
        >
          <PreviewCanvas $bg="rgba(217, 64, 0, 0.06)" aria-hidden="true">
            <video
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center 12%',
                transform: 'scale(1.3)',
                transformOrigin: '38% 28%',
                display: 'block',
              }}
            >
              <source src="/videos/Oni_touch.mp4" type="video/mp4" />
            </video>
            <PreviewBadge>{t('assemblyBadge')}</PreviewBadge>
          </PreviewCanvas>

          <CardBody>
            <CardTitle>{t('assemblyTitle')}</CardTitle>
            <SectionLabel $color={lightPalette.juhong[700]}>
              <HugeiconsIcon icon={Layers01Icon} size={14} /> {t('assemblyTopic')}
            </SectionLabel>
            <CardDesc>
              {t('assemblyDesc1')}
              <br />
              {t('assemblyDesc2')}
            </CardDesc>

            <MoreLink $color={lightPalette.juhong[700]}>
              <span>{t('view3D')}</span>
              <HugeiconsIcon icon={ArrowUpRight01Icon} size={16} />
            </MoreLink>
          </CardBody>
        </CardContainer>
          </motion.div>
        </Grid>
      </div>

      {open === 'shadow' && <SolarShadowModal onClose={close} />}
      {open === 'assembly' && <HanokAssemblyModal onClose={close} />}
    </SectionWrapper>
  );
}
