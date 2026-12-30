'use client';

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
  const { mode: themeMode, setMode: setThemePreference } = useOnmaruTheme();
  const isEffectiveNight = themeMode === 'dark';
  return (
    <ThemeButton
      type="button"
      aria-label={isEffectiveNight ? '라이트 모드로 전환' : '다크 모드로 전환'}
      title={isEffectiveNight ? '라이트 모드로 전환' : '다크 모드로 전환'}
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
            <ModalTitle id="loc-modal-title">내 주변 한옥을 찾아드릴게요</ModalTitle>
            <ModalDesc>
              현재 위치를 이용하면 가까운 한옥 숙소·명소를<br />
              바로 지도에서 확인할 수 있어요.
            </ModalDesc>
            <ModalButtonRow>
              <ModalDenyBtn type="button" onClick={handleLocationDeny}>
                나중에
              </ModalDenyBtn>
              <ModalAllowBtn type="button" onClick={handleLocationAllow}>
                내 위치 허용하기
              </ModalAllowBtn>
            </ModalButtonRow>
          </ModalCard>
        </ModalBackdrop>
      )}

      <Canvas
        ref={containerRef}
        role="application"
        aria-label="한옥 위치 지도"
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
            title="지도를 지금 불러올 수 없어요"
            description={mapErrorCopy.description}
            action={(
              <MapRetryButton ref={focusRetryWhenIdle} type="button" onClick={retryMapLoad}>
                <HugeiconsIcon icon={RotateCcwIcon} size={15} aria-hidden="true" />
                지도 다시 불러오기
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
          이 지역 재검색
        </Research>
      )}

      {/* 소고 춤 로딩 오버레이 — Controls 바깥에 포지셔닝 (Frame 직소) */}
      {isLocating && (
        <LocatingOverlay aria-live="polite" aria-label="현재 위치 찾는 중">
          <SogoBubble>
            <span>📍</span>
            <span>위치 찾는 중...</span>
          </SogoBubble>
          <SogoOniWrap>
            <SogoImg
              src="/images/character/Oni_loading.png"
              alt="위치를 찾고 있는 온니"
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
            aria-label="현위치로 이동"
            onClick={locate}
            $active={isLocating}
            title="내 현재 위치로 이동"
          >
            <HugeiconsIcon icon={LocateFixedIcon} size={18} strokeWidth={2} />
          </ControlButton>
        </Stack>

        {}
        <Stack>
          <ControlButton type="button" aria-label="확대" onClick={() => zoom(-1)}>
            <HugeiconsIcon icon={PlusSignIcon} size={18} strokeWidth={2} />
          </ControlButton>
          <ControlButton type="button" aria-label="축소" onClick={() => zoom(1)}>
            <HugeiconsIcon icon={MinusSignIcon} size={18} strokeWidth={2} />
          </ControlButton>
        </Stack>
      </Controls>
    </Frame>
  );
}
