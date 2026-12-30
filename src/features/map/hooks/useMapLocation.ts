import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { useMapStore } from '@/features/map/hooks/useMapStore';
import { focusMapTarget } from '@/features/map/utils/focusTarget';
import type { KakaoMap } from '../types';
import { useLocationOverlay } from './useLocationOverlay';

const LOC_PERMISSION_KEY = 'om_location_permission_granted';

export function useMapLocation(map: KakaoMap | null) {
  const [isLocating, setIsLocating] = useState(false);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const hasAutoLocatedRef = useRef(false);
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

  // ── Auto-locate on mount with permission flow ───────────────────────────────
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

    const alreadyGranted = localStorage.getItem(LOC_PERMISSION_KEY) === 'granted';
    if (alreadyGranted) {
      // Silently auto-locate
      doAutoLocate();
    } else {
      // Check actual permission state first (no prompt yet)
      if ('permissions' in navigator) {
        navigator.permissions.query({ name: 'geolocation' }).then((result) => {
          if (map !== useMapStore.getState().map) return;
          if (result.state === 'granted') {
            localStorage.setItem(LOC_PERMISSION_KEY, 'granted');
            doAutoLocate();
          } else if (result.state === 'denied') {
            // Don't show modal if already denied at browser level
          } else {
            // 'prompt' state – show our custom modal
            setShowLocationModal(true);
          }
        }).catch(() => {
          if (map === useMapStore.getState().map) setShowLocationModal(true);
        });
      } else {
        setShowLocationModal(true);
      }
    }
  }, [map, hasQueryCoords, searchParams]);

  const myLocationNonce = useMapStore((s) => s.myLocationNonce);
  const myLocationNonceInitRef = useRef(myLocationNonce);
  useEffect(() => {
    if (myLocationNonce === myLocationNonceInitRef.current) return;
    if (!map) return;
    doAutoLocate();
  }, [myLocationNonce, map]);

  const locate = () => {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      toast.error('현재 환경에서는 위치 정보를 지원하지 않아요.');
      return;
    }

    if (!map) return;
    setIsLocating(true);

    const onSuccess = (pos: GeolocationPosition) => {
      if (map !== useMapStore.getState().map) return;
      setIsLocating(false);
      const currentPos = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      moveTo(currentPos, useMapStore.getState().mode === 'info' ? 7 : 3, pos.coords.accuracy);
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
    doAutoLocate();
  };

  const handleLocationDeny = () => {
    setShowLocationModal(false);
  };

  return { locate, isLocating, showLocationModal, handleLocationAllow, handleLocationDeny };
}
