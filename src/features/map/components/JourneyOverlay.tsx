'use client';

import { useSorimaruAudioStore } from '@/features/sorimaru-audio/store/useSorimaruAudioStore';
import { usePlanMap } from '../hooks/usePlanMap';
import styled from '@emotion/styled';
import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useMapStore } from '../hooks/useMapStore';
import { distanceInMeters } from '../utils/geo';

const Bar = styled.div`
  position: absolute;
  z-index: 50;
  bottom: calc(env(safe-area-inset-bottom, 0px) + 138px);
  left: 50%;
  transform: translateX(-50%);
  width: min(390px, 100vw - 28px);
  @media (min-width: 1024px) {
    left: calc(50% + 230px);
    bottom: 40px;
  }
  background: white;
  color: #232323;
  border: 1px solid #8884;
  box-shadow: 0 6px 24px #0002;
  border-radius: 18px;
  [data-theme='dark'] & {
    background: #242424;
    color: #fff;
  }
  padding: 10px;
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  button,
  a {
    border: none;
    color: inherit;
    background: none;
    min-width: 34px;
    min-height: 44px;
    display: grid;
    place-items: center;
    cursor: pointer;
    font-size: 21px;
  }
  button:disabled {
    opacity: 0.3;
  }
  a {
    font-size: 13px;
    background: #ae4000;
    color: white;
    border-radius: 12px;
    padding: 0 9px;
    font-weight: 700;
  }
  div {
    flex: 1;
    min-width: 0;
  }
  small,
  strong {
    display: block;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  small {
    opacity: 0.8;
    margin-bottom: 4px;
  }
`;

function buildNumberEl(n: number): HTMLDivElement {
  const el = document.createElement('div');
  el.style.cssText = [
    'width:28px;height:28px;border-radius:50%;',
    'background:#2F68FF;color:#fff;',
    'font-size:12px;font-weight:700;font-family:inherit;',
    'display:flex;align-items:center;justify-content:center;',
    'border:2.5px solid #fff;',
    'box-shadow:0 3px 10px rgba(47,104,255,0.45);',
    'transform:translate(-50%,-50%);pointer-events:none;',
  ].join('');
  el.textContent = String(n);
  return el;
}

export default function JourneyOverlay() {
  const t = useTranslations('map.journey');
  const map = useMapStore((s) => s.map);
  const journeyPlaces = useMapStore((s) => s.journeyPlaces);
  const plan = usePlanMap((s) => s.plan);
  const detail = useMapStore((s) => s.detailId);
  const clearJourney = useMapStore((s) => s.clearJourney);

  const overlaysRef = useRef<any[]>([]);

  const walk = useMapStore((s) => s.walkPreview);
  const ordered = walk ?? journeyPlaces;
  const [selected, setSelected] = useState(0);
  const index = Math.min(selected, ordered.length - 1);
  const stop = ordered[index];

  useEffect(() => {
    overlaysRef.current.forEach((o) => o.setMap(null));
    overlaysRef.current = [];
    if (!map || !window.kakao?.maps || ordered.length === 0) return;
    const maps = window.kakao.maps;
    if (ordered.length > 1) {
      overlaysRef.current.push(
        new maps.Polyline({
          map,
          path: ordered.map((p) => new maps.LatLng(p.lat, p.lng)),
          strokeColor: '#b73f00',
          strokeWeight: 3,
          strokeOpacity: 0.8,
          strokeStyle: 'dash',
        }),
      );
    }
    ordered.forEach((place, i) => {
      const pin = buildNumberEl(i + 1);
      pin.style.background = i === index ? '#b73f00' : '#183c36';
      pin.style.pointerEvents = 'auto';
      pin.style.cursor = 'pointer';
      pin.setAttribute('role', 'button');
      pin.tabIndex = 0;
      pin.setAttribute('aria-label', place.name + ' 선택');
      pin.onclick = () => setSelected(i);
      pin.onkeydown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          pin.click();
        }
      };
      if (place.story) {
        const story = place.story;
        pin.style.cssText += 'pointer-events:auto;cursor:pointer;width:46px;border-radius:16px;gap:4px;';
        pin.innerHTML +=
          ' <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 17v-5a9 9 0 0 1 18 0v5M3 14h5v7H5a2 2 0 0 1-2-2zM21 14h-5v7h3a2 2 0 0 0 2-2z"/></svg>';
        pin.setAttribute('aria-label', place.name + ' 해설 듣기');
        pin.onclick = () => {
          setSelected(i);
          void useSorimaruAudioStore.getState().selectAndLoadStory(story, 'play');
        };
        pin.onkeydown = (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            pin.click();
          }
        };
      }
      const overlay = new window.kakao.maps.CustomOverlay({
        position: new window.kakao.maps.LatLng(place.lat, place.lng),
        content: pin,
        clickable: true,
        zIndex: 200,
      });
      overlay.setMap(map);
      overlaysRef.current.push(overlay);
    });
  }, [map, ordered, index]);

  useEffect(
    () => () => {
      overlaysRef.current.forEach((o) => o.setMap(null));
    },
    [],
  );

  if (!stop || detail) return null;

  const totalMeters = ordered.reduce((acc, p, i) => {
    if (i === 0) return acc;
    return acc + distanceInMeters(ordered[i - 1], p);
  }, 0);
  const totalKm = (totalMeters / 1000).toFixed(1);
  function focus(i: number) {
    const point = ordered[i];
    if (!map || !point) return;
    setSelected(i);
    map.panTo(new window.kakao.maps.LatLng(point.lat, point.lng));
  }
  return (
    <Bar>
      <button
        type="button"
        aria-label="이전 장소"
        disabled={index === 0}
        onClick={() => focus(index - 1)}
      >
        ‹
      </button>
      <div aria-live="polite">
        <small>
          {plan && !walk ? plan.days[0].date + ' · ' : ''}
          <span>{t('summary', { count: ordered.length, distance: totalKm })}</span> · 직선
        </small>
        <strong title={stop.name}>
          {index + 1}. {stop.name}
        </strong>
      </div>
      <button
        type="button"
        aria-label="다음 장소"
        disabled={index === ordered.length - 1}
        onClick={() => focus(index + 1)}
      >
        ›
      </button>
      <a
        href={`https://map.kakao.com/link/to/${encodeURIComponent(stop.name)},${stop.lat},${stop.lng}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        {t('navigate')}
      </a>
      <button
        type="button"
        aria-label={walk ? '산책 지도 닫기' : t('reset')}
        onClick={() => {
          setSelected(0);
          if (walk) useMapStore.setState({ walkPreview: null });
          else clearJourney();
        }}
      >
        ×
      </button>
    </Bar>
  );
}
