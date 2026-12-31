'use client';

import { useLocale } from 'next-intl';
import { useCallback, useState } from 'react';
import { mapLanguage } from './infrastructure/googleSdk';
import { useMapStore } from './hooks/useMapStore';
import dynamic from 'next/dynamic';
import styled from '@emotion/styled';
import { surface } from '@/design-system/tokens';
import { useMapInfoRoute } from './hooks/useMapInfoRoute';
import KakaoMap from './components/KakaoMap';

// Mount the canvas immediately. The panels and overlays load alongside the SDK.
const GlobalMap = dynamic(() => import('./components/GlobalMap'), { ssr: false });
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
  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? '';
  const lang = mapLanguage(useLocale(), key);
  const mode = useMapStore(s => s.mode);
  const [failed, setFailed] = useState(false);
  const fallback = useCallback(() => setFailed(true), []);
  return (
    <Root>
      {lang && !failed && mode === 'info'
        ? <GlobalMap key={lang} apiKey={key} lang={lang} onFailure={fallback} />
        : <KakaoMap />}
      <MapPage />
    </Root>
  );
}
