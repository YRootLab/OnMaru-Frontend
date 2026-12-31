'use client';

import { useEffect, useRef, useState } from 'react';
import { useMapStore } from '../hooks/useMapStore';
import { loadGoogleMaps } from '../infrastructure/googleSdk';
import { distanceInMeters } from '../utils/geo';
import { useExploreCopy } from '@/i18n/useExploreCopy';
import { Frame, Canvas } from './KakaoMap.styles';

function point(value: google.maps.LatLng) {
  return { getLat: () => value.lat(), getLng: () => value.lng() };
}

export default function GlobalMap({ apiKey, lang, onFailure }: {
  apiKey: string; lang: string; onFailure: () => void;
}) {
  const canvas = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map>();
  const pins = useMapStore(s => s.viewportItems);
  const list = useMapStore(s => s.listItems);
  const detail = useMapStore(s => s.detailId);
  const copy = useExploreCopy();

  useEffect(() => {
    let active = true;
    let listener: google.maps.MapsEventListener | undefined;
    const fail = () => { if (active) onFailure(); };
    const timeout = window.setTimeout(fail, 10000);
    const host = window as Window & { gm_authFailure?: () => void };
    const previous = host.gm_authFailure;
    host.gm_authFailure = fail;
    loadGoogleMaps(apiKey, lang).then(sdk => {
      if (!active || !canvas.current) return;
      const { center, level } = useMapStore.getState();
      const instance = new sdk.Map(canvas.current, {
        center, zoom: 20 - level, minZoom: 6, maxZoom: 19,
        mapTypeControl: false, streetViewControl: false, fullscreenControl: false,
        gestureHandling: 'greedy', clickableIcons: false,
      });
      setMap(instance);
      const source = {
        getBounds() {
          const bounds = instance.getBounds();
          return bounds && {
            getSouthWest: () => point(bounds.getSouthWest()),
            getNorthEast: () => point(bounds.getNorthEast()),
          };
        },
      };
      listener = instance.addListener('idle', () => {
        const bounds = instance.getBounds();
        const center = instance.getCenter()?.toJSON();
        if (!active || !bounds || !center) return;
        window.clearTimeout(timeout);
        const level = 20 - Math.round(instance.getZoom() ?? 14);
        const radius = Math.round(distanceInMeters(bounds.getSouthWest().toJSON(), bounds.getNorthEast().toJSON()) / 2);
        useMapStore.setState({ center, level, globalBounds: source });
        useMapStore.getState().commitViewportSearch({ center, level, radius });
      });
    }).catch(fail);
    return () => {
      active = false;
      window.clearTimeout(timeout);
      listener?.remove();
      if (host.gm_authFailure === fail) host.gm_authFailure = previous;
      useMapStore.setState({ globalBounds: null });
    };
  }, [apiKey, lang, onFailure]);

  useEffect(() => {
    if (!map) return;
    const markers = pins.map(pin => {
      const marker = new google.maps.Marker({
        map, position: pin.center, title: pin.name,
        label: pin.placeId ? undefined : String(pin.count ?? ''),
      });
      marker.addListener('click', () => {
        if (pin.placeId) {
          useMapStore.setState({ selectedId: pin.placeId, detailId: pin.placeId, panelOpen: true, sheetSnap: 'half' });
        } else {
          map.panTo(pin.center);
          map.setZoom(pin.targetZoomLevel ? 20 - pin.targetZoomLevel : (map.getZoom() ?? 12) + 2);
        }
      });
      return marker;
    });
    return () => markers.forEach(marker => {
      google.maps.event.clearInstanceListeners(marker);
      marker.setMap(null);
    });
  }, [map, pins]);

  const position = detail && (list.find(p => p.placeId === detail)?.coordinates ?? pins.find(p => p.placeId === detail)?.center);
  const lat = position ? position.lat : undefined;
  const lng = position ? position.lng : undefined;
  useEffect(() => {
    if (lat !== undefined && lng !== undefined) map?.panTo({ lat, lng });
  }, [map, lat, lng]);
  return <Frame><Canvas ref={canvas} role="application" aria-label={copy('mapCanvas')} /></Frame>;
}
