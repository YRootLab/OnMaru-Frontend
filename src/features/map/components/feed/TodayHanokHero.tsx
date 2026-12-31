'use client';

import Image from 'next/image';
import styled from '@emotion/styled';
import { keyframes } from '@emotion/react';
import { useLocale, useTranslations } from 'next-intl';
import { useExploreCopy } from '@/i18n/useExploreCopy';
import { meok, typographyRole } from '@/design-system/tokens';
import { todayHanokId } from '@/features/map/domain/todayHanok';
import { usePlaceDetail } from '@/features/map/hooks/usePlaceDetail';
import type { Item } from '@/features/map/types';
import { toHttps } from '@/features/map/utils/formatters';
import { containsHangul, localizeKoreanPlaceName } from '@/shared/utils/romanizeKorean';

const shimmer = keyframes`
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
`;

const Section = styled.section`
  padding: 14px 14px 10px;
`;

const Heading = styled.h3`
  margin: 0 0 10px;
  font-size: ${typographyRole.bodySm.fontSize};
  line-height: 1.4;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: ${meok[900]};
  [data-theme='dark'] & { color: ${meok[100]}; }
`;

const Card = styled.button`
  position: relative;
  display: block;
  width: 100%;
  height: 220px;
  padding: 0;
  border: 0;
  border-radius: var(--radius-lg);
  overflow: hidden;
  background: ${meok[700]};
  color: #ffffff;
  font: inherit;
  text-align: left;
  cursor: pointer;

  &:focus-visible { outline: 2px solid ${meok[700]}; outline-offset: 2px; }
  [data-theme='dark'] &:focus-visible { outline-color: ${meok[100]}; }

  @media (prefers-reduced-motion: no-preference) {
    img { transition: transform 0.45s cubic-bezier(0.16, 1, 0.3, 1); }
    &:hover img { transform: scale(1.03); }
  }
`;

const Skeleton = styled.div`
  height: 220px;
  border-radius: var(--radius-lg);
  background: linear-gradient(90deg, #f0f0ee 25%, #e6e6e3 50%, #f0f0ee 75%);
  background-size: 200% 100%;
  [data-theme='dark'] & {
    background: linear-gradient(90deg, rgba(255, 255, 255, 0.06) 25%, rgba(255, 255, 255, 0.12) 50%, rgba(255, 255, 255, 0.06) 75%);
    background-size: 200% 100%;
  }
  @media (prefers-reduced-motion: no-preference) {
    animation: ${shimmer} 1.6s ease-in-out infinite;
  }
`;

const Caption = styled.span`
  position: absolute;
  inset: auto 0 0;
  display: block;
  padding: 56px 16px 14px;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.82), rgba(0, 0, 0, 0.6) 55%, transparent);
`;

const Name = styled.strong`
  display: block;
  margin-bottom: 4px;
  font-size: 1.125rem;
  font-weight: 700;
  letter-spacing: -0.025em;
`;

const Overview = styled.span`
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  font-size: ${typographyRole.label.fontSize};
  line-height: 1.5;
`;

const OriginalDetails = styled.details`
  margin-top: 8px;
  font-size: ${typographyRole.caption.fontSize};
  color: ${meok[500]};
  [data-theme='dark'] & { color: ${meok[400]}; }
  summary {
    cursor: pointer;
    user-select: none;
  }
  p {
    margin: 6px 0 0;
    line-height: 1.5;
    color: ${meok[700]};
    [data-theme='dark'] & { color: ${meok[300]}; }
  }
`;

export default function TodayHanokHero({ onSelect }: { onSelect: (item: Item) => void }) {
  const copy = useExploreCopy();
  const locale = useLocale();
  const tDetail = useTranslations('map.detail');
  const id = todayHanokId();
  const { data, error } = usePlaceDetail(id, undefined, 'canonical');
  const image = toHttps(data?.images[0] ?? '');

  if (error || (data && !image)) return null;

  const hasUntranslatedOverview = Boolean(data?.overview && locale !== 'ko' && containsHangul(data.overview));

  return (
    <Section aria-busy={!data}>
      <Heading>{copy('todayHanok')}</Heading>
      {data && image ? (
        <>
          <Card
            type="button"
            aria-label={localizeKoreanPlaceName(data.title, locale)}
            onClick={() => onSelect({
              id,
              name: data.title,
              category: 'spot',
              lat: data.mapy,
              lng: data.mapx,
              addr: data.addr1,
              image,
              tel: data.tel,
              dist: null,
              isTraditional: true,
            })}
          >
            <Image src={image} alt="" fill sizes="400px" style={{ objectFit: 'cover' }} unoptimized />
            <Caption>
              <Name>{localizeKoreanPlaceName(data.title, locale)}</Name>
              {!hasUntranslatedOverview && data.overview && <Overview>{data.overview}</Overview>}
            </Caption>
          </Card>
          {hasUntranslatedOverview && data.overview && (
            <OriginalDetails>
              <summary>{tDetail('originalKorean')}</summary>
              <p lang="ko">{data.overview}</p>
            </OriginalDetails>
          )}
        </>
      ) : <Skeleton />}
    </Section>
  );
}
