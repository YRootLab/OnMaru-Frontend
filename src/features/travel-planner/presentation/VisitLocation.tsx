import { usePlannerLocale } from './locale';
import Script from 'next/script';
import { useCallback, useEffect, useRef, useState } from 'react';
import { initialize, KAKAO_SDK_SRC, resolveStops, useKakaoSdkLoad, type KakaoMap } from '../map';
import { validPosition, type Position } from '../application/map';
import type { Plan, Stop } from '../domain/plan';
import { Panel } from './VisitPanel';
import { Icon } from './Parts';
import { PlannerMap } from './PlannerMap';
import s from './Visits.module.css';

export function LocationPreview({ stop, plan }: { stop: Stop; plan: Plan }) {
  return (
    <div style={{ height: 200, marginInline: -22, position: 'relative', overflow: 'hidden' }}>
      <PlannerMap day={stop.day} plan={{ ...plan, stops: [stop] }} />
    </div>
  );
}
type Props = { stop: Stop; plan: Plan; close: () => void; save: (v: Stop) => void; without: () => void };
type Selected = Position & { address?: string };
function usePin(center: Position | undefined, previous?: Stop) {
  const container = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<KakaoMap>(null);
  const [failed, fail] = useState(false);
  const [point, set] = useState<Selected>();
  const [busy, wait] = useState(false);
  const resetMapInitialization = useCallback(() => setMap(null), []);
  const initMap = useCallback(() => {
    if (container.current)
      initialize(
        container.current,
        (instance) => {
          if (center) {
            instance.setCenter(new window.kakao.maps.LatLng(center.lat, center.lng));
            instance.setLevel(4);
          }
          setMap(instance);
        },
        () => fail(true),
      );
  }, [center]);
  const sdk = useKakaoSdkLoad({ map, initMap, resetMapInitialization });
  useEffect(() => {
    if (!map || center || !previous || previous.manual) return;
    let active = true;
    const stop = () => {
      active = false;
    };
    const el = container.current;
    el?.addEventListener('pointerdown', stop);
    resolveStops([previous])
      .then(([match]) => {
        if (active && match?.position) {
          map.setCenter(new window.kakao.maps.LatLng(match.position.lat, match.position.lng));
          map.setLevel(4);
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
      el?.removeEventListener('pointerdown', stop);
    };
  }, [map, center, previous]);
  useEffect(() => {
    if (!map) return;
    const center = map.getCenter();
    map.relayout();
    map.setCenter(center);
  }, [map, point]);
  useEffect(() => {
    if (!map) return;
    const events = window.kakao.maps.event;
    const click = (e: { latLng: unknown }) => map.panTo(e.latLng);
    events.addListener(map, 'click', click);
    return () => events.removeListener(map, 'click', click);
  }, [map]);
  function confirm() {
    if (!map || busy) return;
    const center = map.getCenter();
    const coords = { lat: center.getLat(), lng: center.getLng() };
    if (!validPosition(coords)) return fail(true);
    wait(true);
    let finished = false;
    const timeout = setTimeout(() => {
      finished = true;
      set(coords);
      wait(false);
    }, 5000);
    try {
      new window.kakao.maps.services.Geocoder().coord2Address(
        coords.lng,
        coords.lat,
        (rows: { road_address?: { address_name: string }; address?: { address_name: string } }[]) => {
          if (finished) return;
          clearTimeout(timeout);
          set({
            ...coords,
            address: rows?.[0]?.road_address?.address_name ?? rows?.[0]?.address?.address_name,
          });
          wait(false);
        },
      );
    } catch {
      clearTimeout(timeout);
      set(coords);
      wait(false);
    }
  }
  return { container, sdk, map, point, set, busy, confirm, failed: failed || sdk.mapLoadError };
}
export function LocationPicker(props: Props) {
  const ui = usePlannerLocale();
  const [error, show] = useState(!process.env.NEXT_PUBLIC_KAKAO_MAP_KEY);
  if (error)
    return (
      <Panel custom title={ui.t("위치는 나중에 정할 수 있어요")} height={435} close={props.close}>
        <h2 style={{ fontSize: 'var(--type-card-title)', marginTop: 34 }}>{ui.t("위치는 나중에 정할 수 있어요")}</h2>
        <p style={{ marginTop: 22, color: 'var(--muted)' }}>
          {ui.t("카카오 지도에서 주소를 찾지 못했어요.")}
          <br />
          {ui.t("입력한 장소 이름과 시간은 그대로예요.")}
        </p>
        <button className={s.minor + ' ' + s.bottom} onClick={() => show(false)}>
          {ui.t("다시 위치 선택")}
        </button>
        <button style={{ marginBlock: 14 }} className={s.primary} onClick={props.without}>
          {ui.t("위치 없이 추가")}
        </button>
        <button className={s.plain} onClick={props.close}>
          {ui.t("돌아가기")}
        </button>
      </Panel>
    );
  return <PinMap {...props} error={() => show(true)} />;
}
function PinMap({ stop, plan, close, save, error }: Props & { error: () => void }) {
  const ui = usePlannerLocale();
  const previous = plan.stops.filter((p) => p.day === stop.day && p.id !== stop.id && !p.manual).at(-1);
  const center = validPosition(stop) ? stop : previous;
  const { point, set, container, map, busy, confirm, failed, sdk } = usePin(
    center && validPosition(center) ? center : undefined,
    previous,
  );
  const back = () => (point ? set(undefined) : close());
  return (
    <Panel custom title={point ? ui.t('위치 확인') : ui.t('위치 지정')} close={back}>
      {process.env.NEXT_PUBLIC_KAKAO_MAP_KEY && (
        <Script
          key={sdk.sdkAttempt}
          src={sdk.sdkAttempt ? KAKAO_SDK_SRC + '&omRetry=' + sdk.sdkAttempt : KAKAO_SDK_SRC}
          onReady={sdk.handleSdkLoad}
          onError={sdk.handleSdkError}
        />
      )}
      <div className={s.map} style={{ height: point ? 380 : 445 }}>
        <div
          ref={container}
          className={s.canvas}
          style={{ pointerEvents: point || busy ? 'none' : 'auto' }}
        />
        {map && (
          <div className={s.pin}>
            <Icon name="location" />
          </div>
        )}
        <button className={s.mapBack} onClick={back}>
          <Icon name="back" />
          {point ? ui.t('다시 선택') : ui.t('돌아가기')}
        </button>
      </div>
      {point ? (
        <>
          <h3 style={{ marginTop: 18 }}>{point.address || ui.t('주소를 확인하지 못했어요.')}</h3>
          <small style={{ marginTop: 12 }}>{ui.t("선택한 위치 ·")}　{stop.name || ui.t('내 장소')}</small>
          <small style={{ marginTop: 10 }}>
            {point.lat.toFixed(6)}　{point.lng.toFixed(6)}
          </small>
          <button className={s.plain} onClick={error}>
            {ui.t("주소가 다르거나 표시되지 않나요?")}
          </button>
          <button
            className={s.primary + ' ' + s.bottom}
            onClick={() => save({ ...stop, ...point, address: point.address, point: undefined })}
          >
            {ui.t("이 위치 사용")}
          </button>
        </>
      ) : failed || !process.env.NEXT_PUBLIC_KAKAO_MAP_KEY ? (
        <button className={s.soft + ' ' + s.bottom} onClick={error}>
          {ui.t("지도를 열 수 없어요. 위치 없이 계속하기")}
        </button>
      ) : (
        <>
          <h3 style={{ marginTop: 28, textAlign: 'center' }}>{stop.name || ui.t('내 장소')}</h3>
          <small style={{ textAlign: 'center' }}>{ui.t("지도를 움직여 핀을 맞춰 주세요.")}</small>
          <button className={s.primary + ' ' + s.bottom} disabled={!map || busy} onClick={confirm}>
            {busy ? ui.t('주소 확인 중') : ui.t('이 위치 확인')}
          </button>
        </>
      )}
    </Panel>
  );
}
