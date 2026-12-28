'use client';

import dynamic from 'next/dynamic';
import styled from '@emotion/styled';
import { surface } from '@/design-system/tokens';
import { useMapInfoRoute } from './hooks/useMapInfoRoute';
import KakaoMap from './components/KakaoMap';

// Mount the canvas immediately. The panels and overlays load alongside the SDK.
const MapPage = dynamic(() => import('./MapPage'), { ssr: false });

const FONT = "'Spoqa Han Sans Neo', -apple-system, BlinkMacSystemFont, sans-serif";

const Root = styled.main`
  position: fixed;
  inset: 0;
  overflow: hidden;
  background: ${surface.light.card};
  font-family: ${FONT};

  [data-theme='dark'] & {
    background: ${surface.dark.app};
  }
`;

export default function MapShell() {
  useMapInfoRoute();
  return (
    <Root>
      <KakaoMap />
      <MapPage />
    </Root>
  );
}
