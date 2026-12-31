'use client';

import { useTranslations as usePageText } from 'next-intl';
import React from 'react';
import styled from '@emotion/styled';
import dynamic from 'next/dynamic';
import { meok, surface, typographyRole } from '@/design-system/tokens';
import SectionHeader from '@/features/hanok-archive/components/SectionHeader';
import type { Village } from '@/features/hanok-archive/types';
import { useViewportActivation } from '@/shared/hooks/useViewportActivation';


const HanokInteractiveMapFrame = dynamic(() => import('./HanokInteractiveMapFrame'), {
  ssr: false,
  loading: MapPlaceholder,
});

function MapPlaceholder() {
  const txt = usePageText('visit');
  return <MapLoadingState>{txt('mapLoading')}</MapLoadingState>;
}

const Section = styled.section``;


const MapLoadingState = styled.div`
  min-height: clamp(360px, 60vh, 580px);
  background: #ffffff;
  border-radius: var(--radius-2xl);
  display: grid;
  place-items: center;
  color: ${meok[500]};
  font-size: ${typographyRole.bodySm.fontSize};

  [data-theme='dark'] & {
    background: ${surface.dark.card};
    color: ${meok[400]};
  }
`;





const MapWrapper = styled.div`
  position: relative;
  height: clamp(360px, 60vh, 580px);
  border-radius: var(--radius-2xl);
  overflow: hidden;
`;

interface HanokMapProps {
  villages: Village[];
  onSelectVillage?: (v: Village) => void;
}

export default function HanokMap({ villages, onSelectVillage }: HanokMapProps) {
  const txt = usePageText('visit');
  const { ref: mapViewportRef, isActive: isMapActive } = useViewportActivation<HTMLDivElement>({
    rootMargin: '800px 0px',
  });

  return (
    <Section id="map" aria-labelledby="map-heading">
      <SectionHeader
        id="map-heading"
        title={txt('map')}
        actionLabel={txt('openMap')}
        actionHref="/map"
      />

      <MapWrapper ref={mapViewportRef}>
        {isMapActive ? (
          <HanokInteractiveMapFrame villages={villages} onSelectVillage={onSelectVillage} />
        ) : (
          <MapPlaceholder />
        )}
      </MapWrapper>
    </Section>
  );
}
