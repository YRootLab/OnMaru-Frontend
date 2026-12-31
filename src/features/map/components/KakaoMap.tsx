'use client';

import { useExploreCopy } from '@/i18n/useExploreCopy';
import { useRef } from 'react';
import Script from 'next/script';
import { Global } from '@emotion/react';
import { HugeiconsIcon } from '@hugeicons/react'
import { LocateFixedIcon, MinusSignIcon, Moon01Icon, PlusSignIcon, RotateCcwIcon, Sun01Icon } from '@hugeicons/core-free-icons'
import { useOnmaruTheme } from '@/design-system/ThemeProvider';
import { KAKAO_SDK_SRC, snapshotFromMap, useKakaoMap } from '@/features/map/hooks/useKakaoMap';
import { useKakaoSdkLoad } from '@/features/map/hooks/useKakaoSdkLoad';
import { useMapStore } from '@/features/map/hooks/useMapStore';
import { OniSearchEmpty } from '@/shared/components/OniSearchEmpty/OniSearchEmpty';
import { getMapLoadErrorCopy } from '@/features/map/presentation/mapLoadErrorCopy';
import { useMapLocation } from '../hooks/useMapLocation';
import { useMapViewportInteractions } from '../hooks/useMapViewportInteractions';
import {
  mapGlobalStyles, Frame, Canvas, MapFailureOverlay, MapRetryButton,
  WarmTint, Research, ModalBackdrop, ModalCard, ModalEmoji,
  ModalTitle, ModalDesc, ModalButtonRow, ModalDenyBtn, ModalAllowBtn,
  LocatingOverlay, SogoBubble, SogoOniWrap, SogoImg, Controls,
  Stack, ControlButton, ThemeButton
} from './KakaoMap.styles';

export function MapThemeButton() {
  const copy = useExploreCopy();
  const { mode: themeMode, setMode: setThemePreference } = useOnmaruTheme();
  const isEffectiveNight = themeMode === 'dark';
  return (
    <ThemeButton
      type="button"
      aria-label={isEffectiveNight ? copy('lightTheme') : copy('darkTheme')}
      title={isEffectiveNight ? copy('lightTheme') : copy('darkTheme')}
      onClick={() => setThemePreference(isEffectiveNight ? 'light' : 'dark')}
    >
      <HugeiconsIcon icon={isEffectiveNight ? Sun01Icon : Moon01Icon} size={18} strokeWidth={2} />
    </ThemeButton>
  );
}

function focusRetryWhenIdle(button: HTMLButtonElement | null) {
  if (button && document.activeElement === document.body) button.focus({ preventScroll: true });
}

export default function KakaoMap() {
  const copy = useExploreCopy();
  const containerRef = useRef<HTMLDivElement>(null);
  const { initMap, resetMapInitialization } = useKakaoMap(containerRef);
  const map = useMapStore((s) => s.map);
  const { sdkAttempt, mapLoadError, handleSdkLoad, handleSdkError, retryMapLoad } =
    useKakaoSdkLoad({ map, initMap, resetMapInitialization });

  const mapErrorCopy = mapLoadError ? getMapLoadErrorCopy(mapLoadError) : null;
  const { locate, isLocating, showLocationModal, handleLocationAllow, handleLocationDeny } = useMapLocation(map);
  const { isSearchDirty, zoom } = useMapViewportInteractions(map);

  return (
    <Frame>
      <Global styles={mapGlobalStyles} />
      <Script
        key={sdkAttempt}
        strategy="afterInteractive"
        fetchPriority="high"
        src={sdkAttempt === 0 ? KAKAO_SDK_SRC : `${KAKAO_SDK_SRC}&omRetry=${sdkAttempt}`}
        onReady={handleSdkLoad}
        onError={handleSdkError}
      />

      {/* Location Permission Modal */}
      {showLocationModal && (
        <ModalBackdrop
          role="dialog"
          aria-modal="true"
          aria-labelledby="loc-modal-title"
          onClick={(e) => { if (e.target === e.currentTarget) handleLocationDeny(); }}
        >
          <ModalCard>
            <ModalEmoji>📍</ModalEmoji>
            <ModalTitle id="loc-modal-title">{copy('locTitle')}</ModalTitle>
            <ModalDesc>
              {copy('locDescription')}
            </ModalDesc>
            <ModalButtonRow>
              <ModalDenyBtn type="button" onClick={handleLocationDeny}>
                {copy('locLater')}
              </ModalDenyBtn>
              <ModalAllowBtn type="button" onClick={handleLocationAllow}>
                {copy('locAllow')}
              </ModalAllowBtn>
            </ModalButtonRow>
          </ModalCard>
        </ModalBackdrop>
      )}

      <Canvas
        ref={containerRef}
        role="application"
        aria-label={copy('mapCanvas')}
      />
      <WarmTint aria-hidden="true" />

      {mapLoadError && mapErrorCopy && (
        <MapFailureOverlay>
          <OniSearchEmpty
            size="md"
            compact
            role="alert"
            videoSrc=""
            imageSrc="/images/character/Oni_server_error.png"
            title={copy('mapUnavailable')}
            description={copy('connectionRetry')}
            action={(
              <MapRetryButton ref={focusRetryWhenIdle} type="button" onClick={retryMapLoad}>
                <HugeiconsIcon icon={RotateCcwIcon} size={15} aria-hidden="true" />
                {copy('reloadMap')}
              </MapRetryButton>
            )}
          />
        </MapFailureOverlay>
      )}

      {isSearchDirty && (
        <Research
          type="button"
          onClick={() => {
            const store = useMapStore.getState();
            if (store.map) store.commitViewportSearch(snapshotFromMap(store.map));
          }}
        >
          <HugeiconsIcon icon={RotateCcwIcon} size={16} strokeWidth={2} aria-hidden />
          {copy('searchHere')}
        </Research>
      )}

      {/* 소고 춤 로딩 오버레이 — Controls 바깥에 포지셔닝 (Frame 직소) */}
      {isLocating && (
        <LocatingOverlay aria-live="polite" aria-label={copy('findingLocation')}>
          <SogoBubble>
            <span>📍</span>
            <span>{copy('findingShort')}</span>
          </SogoBubble>
          <SogoOniWrap>
            <SogoImg
              src="/images/character/Oni_loading.png"
              alt={copy('findingOni')}
              draggable={false}
            />
          </SogoOniWrap>
        </LocatingOverlay>
      )}

      <Controls>
        <Stack>
          <MapThemeButton />
        </Stack>
        <Stack>
          <ControlButton
            type="button"
            aria-label={copy('moveHere')}
            onClick={locate}
            $active={isLocating}
            title={copy('moveLocation')}
          >
            <HugeiconsIcon icon={LocateFixedIcon} size={18} strokeWidth={2} />
          </ControlButton>
        </Stack>

        {}
        <Stack>
          <ControlButton type="button" aria-label={copy('zoomCloser')} onClick={() => zoom(-1)}>
            <HugeiconsIcon icon={PlusSignIcon} size={18} strokeWidth={2} />
          </ControlButton>
          <ControlButton type="button" aria-label={copy('zoomAway')} onClick={() => zoom(1)}>
            <HugeiconsIcon icon={MinusSignIcon} size={18} strokeWidth={2} />
          </ControlButton>
        </Stack>
      </Controls>
    </Frame>
  );
}
