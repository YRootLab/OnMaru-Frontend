'use client';

import Script from 'next/script';
import { useCallback, useEffect, useRef, useState, useEffectEvent } from 'react';
import { KAKAO_SDK_SRC, useKakaoSdkLoad, initialize, resolveStops, drawRoute, type KakaoMap } from '../map';
import { dayColor, visits, time, type Plan, type Stop } from '../domain/plan';
import s from './PlannerMap.module.css';

import { bindMapCursors } from '../map';
import type { CursorChannel } from '@/features/planner/application/cursors';

type Props = {
  plan: Plan;
  day: number;
  showNext?: boolean;
  onSelect?: (stop: Stop) => void;
  cursors?: CursorChannel;
};

export function PlannerMap(props: Props) {
  return process.env.NEXT_PUBLIC_KAKAO_MAP_KEY ? (
    <RouteMap {...props} />
  ) : (
    <div className={s.frame}>
      <p role="status" className={s.status}>
        지도 설정이 없어 일정을 목록으로만 볼 수 있어요.
      </p>
    </div>
  );
}

function RouteMap({ plan, day, showNext, onSelect, cursors }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<KakaoMap>(null);
  useEffect(() => {
    if (map && container.current && cursors) return bindMapCursors(map, container.current, cursors, s.peer);
  }, [map, cursors]);
  const [message, setMessage] = useState('');
  const [focus, setFocus] = useState<Stop>();
  const [retry, setRetry] = useState(0);
  const resetMapInitialization = useCallback(() => setMap(null), []);
  const initMap = useCallback(() => {
    if (container.current) initialize(container.current, setMap, () => setMessage('지도를 열지 못했어요.'));
  }, []);
  const sdk = useKakaoSdkLoad({ map, initMap, resetMapInitialization });
  const select = useEffectEvent((stop: Stop) => {
    if (onSelect) onSelect(stop);
    else setFocus(stop);
  });
  useEffect(() => {
    const element = container.current;
    if (!map || !element) return;
    let active = true;
    let clear: (() => void) | undefined;
    const stops = visits(plan, day);
    if (showNext) stops.push(...visits(plan, day + 1));
    resolveStops(stops)
      .then((points) => {
        if (!active) return;
        clear = drawRoute(map, element, plan, day, points, s.pin, (stop) => select(stop));
        setFocus(undefined);
        const missing = points.filter((p) => !p.position).map((p) => p.stop.name);
        setMessage(missing.length ? '위치를 찾지 못했어요 · ' + missing.join(', ') : '');
      })
      .catch(() => {
        if (active) setMessage('경로를 표시하지 못했어요.');
      });
    return () => {
      active = false;
      clear?.();
    };
  }, [day, map, plan, retry, showNext]);

  const error = sdk.mapLoadError ? '지도를 불러오지 못했어요.' : message;
  return (
    <div className={s.frame}>
      <Script
        key={'sdk-' + sdk.sdkAttempt}
        src={sdk.sdkAttempt ? KAKAO_SDK_SRC + '&omRetry=' + sdk.sdkAttempt : KAKAO_SDK_SRC}
        onReady={sdk.handleSdkLoad}
        onError={sdk.handleSdkError}
      />
      <div key={'canvas-' + sdk.sdkAttempt} className={s.canvas} ref={container} />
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
            다시 시도
          </button>
        </div>
      ) : !map ? (
        <p role="status" className={s.status}>
          지도를 불러오고 있어요.
        </p>
      ) : focus ? (
        <button className={s.status} onClick={() => setFocus(undefined)}>
          {focus.name} · {time(focus.start)} – {time(focus.start + focus.duration)}　닫기
        </button>
      ) : (
        <small className={s.status}>
          {plan.stops.some((stop) => stop.day === day)
            ? '방문 순서 · 실제 이동 경로와 다를 수 있어요.'
            : '이날의 방문 장소를 추가해 주세요.'}
        </small>
      )}
    </div>
  );
}

export function SavedMap({ plan, day, onSelect }: Props) {
  const [live, setLive] = useState(false);
  const sample =
    plan.id === 'jeonju' &&
    visits(plan, day).length > 0 &&
    visits(plan, day).every((stop) => stop.point && stop.id.startsWith('sample-'));
  return (
    <>
      {!sample || live ? (
        <PlannerMap plan={plan} day={day} showNext onSelect={onSelect} />
      ) : (
        <div className={s.preview} aria-label="예시 여정 지도">
          {[day + 1, day].map((index) => {
            const items = visits(plan, index),
              color = dayColor(plan, index);
            return (
              <div key={index} data-muted={index !== day}>
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
                  {items.map((stop, i) => {
                    const from = items[i - 1]?.point,
                      to = stop.point;
                    return from && to ? (
                      <line
                        key={stop.id}
                        x1={from[0]}
                        y1={from[1]}
                        x2={to[0]}
                        y2={to[1]}
                        stroke={color}
                        strokeWidth={2}
                        strokeDasharray={index !== day ? '4 5' : undefined}
                        vectorEffect="non-scaling-stroke"
                      />
                    ) : null;
                  })}
                </svg>
                {items.map(
                  (stop, i) =>
                    stop.point && (
                      <button
                        key={stop.id}
                        style={{
                          left: stop.point[0] + '%',
                          top: stop.point[1] + '%',
                          backgroundColor:
                            index === day ? ['#ffd189', '#8ed9c4', '#ffa186'][i % 3] : '#a7c1ff',
                        }}
                        onClick={() => onSelect?.(stop)}
                      >
                        <span>{stop.name}</span>
                        {i + 1}
                      </button>
                    ),
                )}
              </div>
            );
          })}
        </div>
      )}
      {sample &&
        visits(plan, day).every((stop) => Number.isFinite(stop.lat) && Number.isFinite(stop.lng)) &&
        process.env.NEXT_PUBLIC_KAKAO_MAP_KEY && (
          <button className={s.switcher} onClick={() => setLive(!live)}>
            {live ? '예시 지도' : '실시간 지도'}
          </button>
        )}
    </>
  );
}
