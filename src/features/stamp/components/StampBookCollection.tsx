import { useTranslations as usePageText } from 'next-intl';
import { useExploreCopy } from '@/i18n/useExploreCopy';
import React from 'react';
import Image from 'next/image';
import styled from '@emotion/styled';
import type { StampDef } from '../domain/models';
import type { StampBookModel } from '../presentation/stampBookModel';
import { STAMP_CODES } from '../presentation/stampArtwork';
import { StampSkeleton } from './StampBookSkeleton';
import { meok } from '@/design-system/tokens';
import StampCard from './StampCard';
import { TEXT, DIVIDER, PrimaryActionButton } from './StampBook.styles';

const MainContent = styled.section`
  min-width: 0;
  padding: 38px 0 40px 38px;

  @media (max-width: 720px) {
    padding: 24px 16px 40px;
  }
`;

const Hero = styled.section`
  position: relative;
  width: 100%;
  aspect-ratio: 800 / 305;
  min-height: 260px;
  overflow: hidden;
  border-radius: var(--radius-2xl);
  isolation: isolate;
`;

const HeroBackground = styled(Image)`
  object-fit: cover;
`;

const HeroShade = styled.div`
  position: absolute;
  inset: 0;
  z-index: 1;
  background: linear-gradient(90deg, rgba(5, 23, 23, 0.84) 0%, rgba(5, 23, 23, 0.42) 54%, rgba(5, 23, 23, 0.03) 100%);
`;

const HeroOni = styled(Image)`
  position: absolute;
  z-index: 2;
  right: 10px;
  bottom: -12px;
  width: min(38%, 302px);
  height: auto;
  object-fit: contain;

  @media (max-width: 620px) {
    right: -30px;
    width: 210px;
    opacity: 0.78;
  }
`;

const HeroCopy = styled.div`
  position: relative;
  z-index: 3;
  width: min(58%, 440px);
  padding: 55px 0 34px 34px;
  color: #ffffff;

  @media (max-width: 620px) {
    width: 78%;
    padding: 34px 0 28px 24px;
  }
`;

const HeroTitle = styled.h2`
  margin: 0;
  color: #ffffff;
  font-family: var(--font-display);
  font-size: clamp(27px, 3vw, 36px);
  font-weight: 400;
  line-height: 1.45;
`;

const HeroDescription = styled.p`
  margin: 10px 0 0;
  color: #ffffff;
  font-size: 17px;
  font-weight: 500;
  line-height: 25px;
  letter-spacing: -0.03em;
  [data-stamp-hero-mobile] { display: none; }
`;

const HeroButton = styled(PrimaryActionButton)`
  width: 220px;
  height: 54px;
  margin-top: 64px;
  /* 밤 사진 위에서는 차콜이 묻혀 흰 버튼을 쓴다. */
  background: #ffffff;
  color: ${meok[900]};

  &:hover { background: ${meok[200]}; }

  @media (max-width: 620px) {
    width: 180px;
    margin-top: 38px;
  }
`;

const CollectionHeader = styled.header`
  margin-top: 43px;
  padding-bottom: 22px;
  border-bottom: 1px solid ${DIVIDER};
`;

const CollectionTitle = styled.h2`
  margin: 0;
  color: ${TEXT};
  font-size: 25px;
  font-weight: 700;
  line-height: 36px;
  letter-spacing: -0.03em;
`;

const StampsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  justify-items: center;
  gap: 17px 6px;
  padding-top: 24px;

  @media (max-width: 820px) {
    grid-template-columns: repeat(4, minmax(112px, 1fr));
  }

`;

interface CollectionProps {
  model: StampBookModel;
  loading: boolean;
  personalStateLocked: boolean;
  onOpenStamp: (stamp: StampDef) => void;
  openNightConditions: () => void;
}

export function StampBookCollection({ model, loading, personalStateLocked, onOpenStamp, openNightConditions }: CollectionProps) {
  const copy = useExploreCopy();
  const txt = usePageText('visit');
  const { stamps, nightStamp, cover, summary: { collectedCount: unlockedCount } } = model;
  return (
    <MainContent data-stamp-main>
      <Hero data-stamp-hero>
        <HeroBackground
          src={cover ? '/images/stamps/cover.png' : nightStamp?.collected ? '/images/stamps/dusk.png' : '/images/stamps/night-hanok-hero.png'}
          alt="달빛 아래 전주 한옥마을"
          fill
          sizes="(max-width: 1120px) 100vw, 800px"
          priority
        />
        <HeroShade />
        <HeroOni
          data-stamp-hero-oni
          src={cover ? '/images/stamps/tea.png' : '/images/stamps/lantern-oni.png'}
          alt={cover ? '다도쉼온이' : '청사초롱을 든 온이'}
          width={540}
          height={540}
          priority
        />
        <HeroCopy data-stamp-hero-copy>
          <HeroTitle>{nightStamp?.collected ? (copy('JeonjuByNight')) : (copy('MoonriseInJeonju'))}</HeroTitle>
          <HeroDescription>
            <span data-stamp-hero-desktop>{nightStamp?.collected ? txt('lantern',{n:unlockedCount}) : (copy('CollectLanternOniAndTheMoonlightWalkerStamp'))}</span>
            <span data-stamp-hero-mobile>{nightStamp?.collected ? (copy('MoonlightWalkerCollected')) : (copy('ANightWalkWithOni'))}</span>
          </HeroDescription>
          <HeroButton type="button" onClick={openNightConditions} disabled={!nightStamp}>
            {nightStamp?.collected ? (copy('TryAgain')) : (copy('HowToEarnIt'))}
          </HeroButton>
        </HeroCopy>
      </Hero>

      <div data-stamp-collection>
        <CollectionHeader>
          <CollectionTitle>{(copy('StampCollection'))}</CollectionTitle>
        </CollectionHeader>
        <StampsGrid data-stamp-grid>
          {loading ? STAMP_CODES.map((code) => (
            <div key={code} className="stamp-card-skeleton" aria-hidden="true">
              <StampSkeleton $width={86} $height={86} $round />
              <StampSkeleton $width={54} $height={16} />
            </div>
          )) : stamps.map((stamp) => (
            <StampCard
              bookArtwork key={stamp.id}
              stamp={stamp}
              collected={stamp.collected ?? undefined}
              onClick={() => onOpenStamp(stamp)}
              personalStateLocked={personalStateLocked}
            />
          ))}
        </StampsGrid>
      </div>
    </MainContent>
  );
}
