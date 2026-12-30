import { useEffect, useRef } from 'react';
import { palette } from '@/design-system/tokens';
import type { KakaoMap, LatLng } from '../types';
import { snapshotFromMap } from './useKakaoMap';
import { useMapStore } from '@/features/map/hooks/useMapStore';
import { isAppleOrSafari } from '@/shared/hooks/useIsAppleDevice';

export function useLocationOverlay(map: KakaoMap | null) {
  const myLocationOverlayRef = useRef<any>(null);
  const myLocationCircleRef = useRef<any>(null);
  const watchIdRef = useRef<number | null>(null);
  // Track current level for overlay visibility
  const currentLevelRef = useRef<number>(useMapStore.getState().level);

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      myLocationOverlayRef.current?.setMap(null);
      myLocationCircleRef.current?.setMap(null);
      myLocationOverlayRef.current = null;
      myLocationCircleRef.current = null;
    };
  }, [map]);

  // ── Zoom-level based overlay visibility ─────────────────────────────────────
  // Kakao level: 1=최대확대, 14=최대축소. level >= 9 이면 아이콘 숨김
  const MY_LOCATION_HIDE_LEVEL = 9;

  const updateOverlayVisibility = (level: number) => {
    currentLevelRef.current = level;
    const overlay = myLocationOverlayRef.current;
    if (!overlay) return;
    const shouldShow = level < MY_LOCATION_HIDE_LEVEL;
    overlay.setMap(shouldShow ? useMapStore.getState().map : null);
  };

  // Listen to map zoom changes
  useEffect(() => {
    if (!map || !window.kakao?.maps) return;
    const onZoomChanged = () => {
      const level = map.getLevel();
      updateOverlayVisibility(level);
    };
    const events = window.kakao.maps.event;
    events.addListener(map, 'zoom_changed', onZoomChanged);
    return () => {
      events.removeListener(map, 'zoom_changed', onZoomChanged);
    };
  }, [map]);

  const moveTo = (target: LatLng, targetLevel = 3, accuracy?: number) => {
    const currentMap = useMapStore.getState().map;
    if (!currentMap || currentMap !== map || !window.kakao?.maps) return;
    const latLng = new window.kakao.maps.LatLng(target.lat, target.lng);


    currentMap.setLevel(targetLevel, { animate: true });
    currentMap.setCenter(latLng);


    const buildOniPinElement = () => {
      const isApple = isAppleOrSafari();
      const el = document.createElement('div');
      el.className = 'om-my-location-pin';
      el.innerHTML = `
        <div class="om-my-location-bubble">
          <span>내 위치 </span>
        </div>
        <div class="om-my-location-oni-wrap">
          ${
            isApple
              ? '<img src="/images/character/Oni_hi.png" alt="" class="om-my-location-oni-video" />'
              : `<video autoplay loop muted playsinline preload="auto" class="om-my-location-oni-video">
                  <source src="/videos/Oni_hi.webm" type="video/webm" />
                </video>`
          }
        </div>
        <div class="om-my-location-ground-shadow"></div>
      `;
      el.addEventListener('click', () => {
        currentMap.setLevel(3, { animate: true });
        // Use live position from ref so click always pans to current location
        const livePos = myLocationOverlayRef.current?.getPosition() ?? latLng;
        currentMap.panTo(livePos);
      });
      const vid = el.querySelector('video');
      if (vid) {
        vid.muted = true;
        vid.play().catch(() => {});
        vid.addEventListener('error', () => {
          const img = document.createElement('img');
          img.src = '/images/character/Oni_hi.png';
          img.className = vid.className;
          img.style.cssText = vid.style.cssText;
          vid.replaceWith(img);
        });
      }
      return el;
    };

    if (myLocationOverlayRef.current) {
      myLocationOverlayRef.current.setMap(null);
      myLocationOverlayRef.current = null;
    }

    const pinEl = buildOniPinElement();
    myLocationOverlayRef.current = new window.kakao.maps.CustomOverlay({
      position: latLng,
      content: pinEl,
      yAnchor: 0.94,
      xAnchor: 0.5,
      zIndex: 35,
    });
    // Only show overlay if current zoom level is close enough
    const currentLevel = currentLevelRef.current;
    if (currentLevel < MY_LOCATION_HIDE_LEVEL) {
      myLocationOverlayRef.current.setMap(currentMap);
    }

    if (myLocationCircleRef.current) {
      myLocationCircleRef.current.setMap(null);
      myLocationCircleRef.current = null;
    }

    if (accuracy && accuracy > 0 && accuracy <= 3000) {
      myLocationCircleRef.current = new window.kakao.maps.Circle({
        map: currentMap,
        center: latLng,
        radius: accuracy,
        strokeWeight: 1,
        strokeColor: palette.cheongrok[500],
        strokeOpacity: 0.35,
        fillColor: palette.cheongrok[500],
        fillOpacity: 0.08,
      });
    }

    const store = useMapStore.getState();
    store.setUserLocation(target);
    store.setCenter(target, targetLevel);
    store.commitViewportSearch(snapshotFromMap(currentMap, { center: target, level: targetLevel }));

    startLocationWatch();
  };

  // ── Continuous location tracking ─────────────────────────────────────────────
  const startLocationWatch = () => {
    if (typeof window === 'undefined' || !navigator.geolocation) return;
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        if (map !== useMapStore.getState().map || !window.kakao?.maps) return;
        const newLatLng = new window.kakao.maps.LatLng(pos.coords.latitude, pos.coords.longitude);
        if (myLocationOverlayRef.current) {
          myLocationOverlayRef.current.setPosition(newLatLng);
        }
        if (myLocationCircleRef.current) {
          const oldCircle = myLocationCircleRef.current;
          if (typeof oldCircle.setPosition === 'function') {
            oldCircle.setPosition(newLatLng);
          } else {
            const radius = oldCircle.getRadius?.() ?? 60;
            oldCircle.setMap(null);
            const m = useMapStore.getState().map;
            if (m) {
              myLocationCircleRef.current = new window.kakao.maps.Circle({
                map: m,
                center: newLatLng,
                radius,
                strokeWeight: 1,
                strokeColor: palette.cheongrok[500],
                strokeOpacity: 0.35,
                fillColor: palette.cheongrok[500],
                fillOpacity: 0.08,
              });
            } else {
              myLocationCircleRef.current = null;
            }
          }
        }
        useMapStore.getState().setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED && watchIdRef.current !== null) {
          navigator.geolocation.clearWatch(watchIdRef.current);
          watchIdRef.current = null;
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 5000 },
    );
  };

  return moveTo;
}
