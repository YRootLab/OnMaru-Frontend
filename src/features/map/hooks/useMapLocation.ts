import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { useMapStore } from '@/features/map/hooks/useMapStore';
import { focusMapTarget } from '@/features/map/utils/focusTarget';
import type { KakaoMap } from '../types';
import { useLocationOverlay } from './useLocationOverlay';

const LOC_PERMISSION_KEY = 'om_location_permission_granted';

// 브라우저가 알려주는 상태가 우선이고, 알 수 없을 때만 이전 허용 기록을 쓴다.
async function locationPermission(): Promise<PermissionState> {
  try {
    if (navigator.permissions) return (await navigator.permissions.query({ name: 'geolocation' })).state;
  } catch {
    // 위치 권한 조회를 지원하지 않는 브라우저
  }
  return localStorage.getItem(LOC_PERMISSION_KEY) === 'granted' ? 'granted' : 'prompt';
}

// 정밀 측위만 먼저 기다리면 GPS 없는 PC에서 오래 걸린다. 둘을 같이 요청해 먼저 온 위치를 쓴다.
// 이후 정밀한 위치는 watchPosition이 이어서 맞춘다.
function findPosition(): Promise<GeolocationPosition> {
  const attempts = [
    { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    { enableHighAccuracy: false, timeout: 15000, maximumAge: 300000 },
  ];
  return new Promise((resolve, reject) => {
    let failed = 0;
    attempts.forEach((options) =>
      navigator.geolocation.getCurrentPosition(
        resolve,
        (error) => {
          if (++failed === attempts.length) reject(error);
        },
        options,
      ),
    );
  });
}

export function useMapLocation(map: KakaoMap | null) {
  const t = useTranslations('map.kakaoMap');
  const [isLocating, setIsLocating] = useState(false);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const hasAutoLocatedRef = useRef(false);
  const pendingLocateRef = useRef<(() => void) | null>(null);
  const moveTo = useLocationOverlay(map);
  useEffect(() => {
    setIsLocating(false);
    setShowLocationModal(false);
  }, [map]);
  const searchParams = useSearchParams();
  const queryLat = searchParams?.get('lat');
  const queryLng = searchParams?.get('lng');
  const parsedQueryLat = parseFloat(queryLat || '');
  const parsedQueryLng = parseFloat(queryLng || '');
  const hasQueryCoords =
    !isNaN(parsedQueryLat) &&
    !isNaN(parsedQueryLng) &&
    parsedQueryLat >= 33 &&
    parsedQueryLat <= 39 &&
    parsedQueryLng >= 124 &&
    parsedQueryLng <= 132;


  useEffect(() => {
    if (!map || !hasQueryCoords || !window.kakao?.maps) return;
    hasAutoLocatedRef.current = true;
    map.setLevel(4, { animate: false });
    // 패널 렌더 뒤에 측정해 가려진 영역을 피해 목표 장소를 맞춘다.
    const frame = requestAnimationFrame(() => focusMapTarget(map, { lat: parsedQueryLat, lng: parsedQueryLng }));
    return () => cancelAnimationFrame(frame);
  }, [map, hasQueryCoords, parsedQueryLat, parsedQueryLng]);

  const runLocate = async (setBusy: (busy: boolean) => void, level: number, notify: boolean) => {
    const isCurrentMap = () => map === useMapStore.getState().map;
    if (!map || !navigator.geolocation || !isCurrentMap()) return;
    setBusy(true);
    try {
      const { coords } = await findPosition();
      if (!isCurrentMap()) return;
      moveTo(
        { lat: coords.latitude, lng: coords.longitude },
        useMapStore.getState().mode === 'info' ? 7 : level,
        coords.accuracy,
      );
      localStorage.setItem(LOC_PERMISSION_KEY, 'granted');
    } catch (error) {
      if (!isCurrentMap() || !notify) return;
      const denied = (error as GeolocationPositionError).code === 1;
      toast.error(t(denied ? 'locationPermission' : 'locationFailed'));
    } finally {
      if (isCurrentMap()) setBusy(false);
    }
  };

  const doAutoLocate = (notify: boolean) => void runLocate(useMapStore.getState().setIsLocating, 5, notify);
  const locateNow = () => void runLocate(setIsLocating, 3, true);

  useEffect(() => {
    if (!map || hasAutoLocatedRef.current || hasQueryCoords || searchParams?.get('planId')) return;
    hasAutoLocatedRef.current = true;

    if (typeof window === 'undefined' || !navigator.geolocation) return;

    // 첫 화면에서는 묻지 않는다. 이미 허용한 방문자만 현재 위치로 이동한다.
    void locationPermission().then((state) => {
      if (state === 'granted') doAutoLocate(false);
    });
  }, [map, hasQueryCoords, searchParams]);

  // 사용자가 위치 버튼을 눌렀을 때만 안내 창을 띄운다.
  const requestLocation = async (run: () => void) => {
    if (!navigator.geolocation) {
      toast.error(t('locationUnsupported'));
      return;
    }
    const state = await locationPermission();
    if (map !== useMapStore.getState().map) return;
    if (state === 'prompt') {
      pendingLocateRef.current = run;
      setShowLocationModal(true);
    } else {
      run();
    }
  };

  const myLocationNonce = useMapStore((s) => s.myLocationNonce);
  const myLocationNonceInitRef = useRef(myLocationNonce);
  useEffect(() => {
    if (myLocationNonce === myLocationNonceInitRef.current) return;
    if (!map) return;
    void requestLocation(() => doAutoLocate(true));
  }, [myLocationNonce, map]);

  // ── Modal handlers ──────────────────────────────────────────────────────────
  const handleLocationAllow = () => {
    setShowLocationModal(false);
    pendingLocateRef.current?.();
  };

  const handleLocationDeny = () => {
    setShowLocationModal(false);
  };

  const locate = () => void requestLocation(locateNow);

  return { locate, isLocating, showLocationModal, handleLocationAllow, handleLocationDeny };
}
