'use client';
import { usePlannerLocale } from './locale';

import Script from 'next/script';
import { useCallback, useEffect, useRef, useState, useEffectEvent } from 'react';
import { KAKAO_SDK_SRC, useKakaoSdkLoad, initialize, resolveStops, drawRoute, type KakaoMap } from '../map';
import { visits, time, type Plan, type Stop } from '../domain/plan';
import { Warmth } from './Warmth';
import s from './PlannerMap.module.css';

import { bindMapCursors } from '../map';
import type { CursorChannel } from '@/features/planner';

type Props = {
  plan: Plan;
  day: number;
  showNext?: boolean;
  onSelect?: (stop: Stop) => void;
  cursors?: CursorChannel;
  hot?: string;
  onHover?: (stopId?: string) => void;
};

export function PlannerMap(props: Props) {
  const ui = usePlannerLocale();
  return process.env.NEXT_PUBLIC_KAKAO_MAP_KEY ? (
    <RouteMap {...props} />
  ) : (
    <div className={s.frame}>
      <p role="status" className={s.status}>
        {ui.t("지도 설정이 없어 일정을 목록으로만 볼 수 있어요.")}
      </p>
    </div>
  );
}

function RouteMap({ plan, day, showNext, onSelect, cursors, hot, onHover }: Props) {
  const ui = usePlannerLocale();
  const container = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<KakaoMap>(null);
  useEffect(() => {
    if (map && container.current && cursors) return bindMapCursors(map, container.current, cursors, s.peer);
  }, [map, cursors]);
  const [message, setMessage] = useState('');
  const [focus, setFocus] = useState<Stop>();
  const [retry, setRetry] = useState(0);
  const resetMapInitialization = useCallback(() => setMap(null), []);
  const initMap = useCallback(() => {
    if (container.current) initialize(container.current, setMap, () => setMessage(ui.t('지도를 열지 못했어요.')), view.current ?? undefined);
  }, []);
  const sdk = useKakaoSdkLoad({ map, initMap, resetMapInitialization });
  const select = useEffectEvent((stop: Stop) => {
    if (onSelect) onSelect(stop);
    else setFocus(stop);
  });
  const hover = useEffectEvent((id?: string) => onHover?.(id));
  const drawn = useRef({ day, seen: new Set<string>() });
  useEffect(() => {
    container.current?.querySelectorAll<HTMLElement>('[data-stop]').forEach((pin) => {
      const active = pin.dataset.stop === hot;
      pin.toggleAttribute('data-hot', active);
      // Overlapping labels: bring the pointed one to the front.
      if (pin.parentElement) {
        pin.dataset.z ??= pin.parentElement.style.zIndex;
        pin.parentElement.style.zIndex = active ? '7' : pin.dataset.z;
      }
    });
  }, [hot]);
  useEffect(() => {
    const element = container.current;
    const visible = view.current;
    if (!map || !element || !visible) return;
    let active = true;
    let clear: (() => void) | undefined;
    const stops = visits(plan, day);
    if (showNext) stops.push(...visits(plan, day + 1));
    resolveStops(stops)
      .then((points) => {
        if (!active) return;
        if (drawn.current.day !== day) drawn.current = { day, seen: new Set() };
        clear = drawRoute(
          map, element, visible, plan, day, points, s.pin,
          (stop) => select(stop), (id) => hover(id), drawn.current.seen,
        );
        setFocus(undefined);
        const missing = points.filter((p) => !p.position).map((p) => p.stop.name);
        setMessage(missing.length ? ui.t('위치를 찾지 못했어요 · ') + missing.join(', ') : '');
      })
      .catch(() => {
        if (active) setMessage(ui.t('경로를 표시하지 못했어요.'));
      });
    return () => {
      active = false;
      clear?.();
    };
  }, [day, map, plan, retry, showNext]);

  const error = sdk.mapLoadError ? ui.t('지도를 불러오지 못했어요.') : message;
  return (
    <div className={s.frame}>
      <Script
        key={'sdk-' + sdk.sdkAttempt}
        src={sdk.sdkAttempt ? KAKAO_SDK_SRC + '&omRetry=' + sdk.sdkAttempt : KAKAO_SDK_SRC}
        onReady={sdk.handleSdkLoad}
        onError={sdk.handleSdkError}
      />
      <div key={'canvas-' + sdk.sdkAttempt} className={s.canvas} ref={container} />
      <div className={s.view} ref={view} />
      {map && <Warmth map={map} />}
      {error ? (
        <div role="alert" className={s.status}>
          {error}
          <button
            onClick={() => {
              setMessage('');
              if (map) setRetry((n) => n + 1);
              else sdk.retryMapLoad();
            }}
          >
            {ui.t("다시 시도")}
          </button>
        </div>
      ) : !map ? (
        <p role="status" className={s.status}>
          {ui.t("지도를 불러오고 있어요.")}
        </p>
      ) : focus ? (
        <button className={s.status} onClick={() => setFocus(undefined)}>
          {focus.name} · {time(focus.start)} – {time(focus.start + focus.duration)}　{ui.t("닫기")}
        </button>
      ) : (
        <small className={s.status}>
          {plan.stops.some((stop) => stop.day === day)
            ? ui.t('방문 순서 · 실제 이동 경로와 다를 수 있어요.')
            : ui.t('이날의 방문 장소를 추가해 주세요.')}
        </small>
      )}
    </div>
  );
}

export function SavedMap(props: Props) {
  return <PlannerMap {...props} showNext />;
}
