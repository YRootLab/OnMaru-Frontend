import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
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

export function useMapLocation(map: KakaoMap | null) {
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

  const doAutoLocate = () => {
    if (!navigator.geolocation || map !== useMapStore.getState().map) return;
    useMapStore.getState().setIsLocating(true);
    const onSuccess = (pos: GeolocationPosition) => {
      if (map !== useMapStore.getState().map) return;
      useMapStore.getState().setIsLocating(false);
      const currentPos = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      const level = useMapStore.getState().mode === 'info' ? 7 : 5;
      moveTo(currentPos, level, pos.coords.accuracy);
      localStorage.setItem(LOC_PERMISSION_KEY, 'granted');
    };
    navigator.geolocation.getCurrentPosition(
      onSuccess,
      () => {
        if (map !== useMapStore.getState().map) return;
        navigator.geolocation.getCurrentPosition(
          onSuccess,
          (err) => {
            if (map !== useMapStore.getState().map) return;
            useMapStore.getState().setIsLocating(false);
            if (err.code === err.PERMISSION_DENIED) {
              toast.error('브라우저 상단 주소창 왼쪽의 위치 권한을 [허용]으로 변경해 주세요.');
            }
          },
          { enableHighAccuracy: false, timeout: 6000, maximumAge: 300000 },
        );
      },
      { enableHighAccuracy: true, timeout: 6000, maximumAge: 120000 },
    );
  };

  useEffect(() => {
    if (!map || hasAutoLocatedRef.current || hasQueryCoords || searchParams?.get('planId')) return;
    hasAutoLocatedRef.current = true;

    if (typeof window === 'undefined' || !navigator.geolocation) return;

    // 첫 화면에서는 묻지 않는다. 이미 허용한 방문자만 현재 위치로 이동한다.
    void locationPermission().then((state) => {
      if (state === 'granted') doAutoLocate();
    });
  }, [map, hasQueryCoords, searchParams]);

  // 사용자가 위치 버튼을 눌렀을 때만 안내 창을 띄운다.
  const requestLocation = async (run: () => void) => {
    if (!navigator.geolocation) {
      toast.error('현재 환경에서는 위치 정보를 지원하지 않아요.');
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
    void requestLocation(doAutoLocate);
  }, [myLocationNonce, map]);

  const locateNow = () => {
    if (!map) return;
    setIsLocating(true);

    const onSuccess = (pos: GeolocationPosition) => {
      if (map !== useMapStore.getState().map) return;
      setIsLocating(false);
      const currentPos = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      moveTo(currentPos, useMapStore.getState().mode === 'info' ? 7 : 3, pos.coords.accuracy);
      localStorage.setItem(LOC_PERMISSION_KEY, 'granted');
    };

    const onError = () => {
      if (map !== useMapStore.getState().map) return;
      navigator.geolocation.getCurrentPosition(
        onSuccess,
        (fallbackErr) => {
          if (map !== useMapStore.getState().map) return;
          setIsLocating(false);
          if (fallbackErr.code === fallbackErr.PERMISSION_DENIED) {
            toast.error('브라우저 상단 주소창 왼쪽의 위치 권한을 [허용]으로 변경해 주세요.');
          } else {
            toast.error('현재 위치를 가져올 수 없어요. 기본 위치로 보여드릴게요.');
          }
        },
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 0 },
      );
    };

    navigator.geolocation.getCurrentPosition(onSuccess, onError, {
      enableHighAccuracy: true,
      timeout: 8000,
      maximumAge: 0,
    });
  };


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
