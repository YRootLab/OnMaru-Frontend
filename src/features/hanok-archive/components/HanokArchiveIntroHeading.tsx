'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import styled from '@emotion/styled';
import { fontFamily, lightPalette, meok, typographyRole } from '@/design-system/tokens';

const Lead = styled.p`
  font-size: clamp(0.875rem, 1.25vw, 1.05rem);
  font-weight: 400;
  line-height: 1.7;
  color: ${meok[600]};
  margin: 0;
  text-align: left;
  overflow-wrap: anywhere;

  [data-theme='dark'] & {
    color: ${meok[400]};
  }

  @media (max-width: 860px) {
    white-space: normal;
    word-break: keep-all;
  }
`;

const Title = styled.h1`
  width: fit-content;
  margin: 0 0 14px;
  color: ${meok[900]};
  font-family: ${fontFamily.sans};
  font-size: ${typographyRole.sectionTitle.fontSize};
  font-weight: ${typographyRole.sectionTitle.fontWeight};
  letter-spacing: ${typographyRole.sectionTitle.letterSpacing};
  line-height: ${typographyRole.sectionTitle.lineHeight};
  text-align: left;
  word-break: keep-all;

  [data-theme='dark'] & {
    color: #ffffff;
  }
`;

const Accent = styled.span`
  color: ${lightPalette.juhong[500]};
  -webkit-text-fill-color: ${lightPalette.juhong[500]};

  [data-theme='dark'] & {
    color: ${lightPalette.juhong[400]};
    -webkit-text-fill-color: ${lightPalette.juhong[400]};
  }
`;

export default function HanokArchiveIntroHeading() {
  const t = useTranslations('hanok.intro');
  return (
    <>
      <Title>
        <Accent>{t('titleMain')}</Accent>
        {t('titleSuffix')}
      </Title>
      <Lead>{t('description')}</Lead>
    </>
  );
}
