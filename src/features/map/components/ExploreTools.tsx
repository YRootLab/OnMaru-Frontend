import { useLocale } from 'next-intl';
import styled from '@emotion/styled';
import { useId, useRef, useState, type ReactNode } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowDown01Icon, ArrowUpRight01Icon, Location01Icon, Target02Icon } from '@hugeicons/core-free-icons';
import { nearby } from '../hooks/useCatalogSearch';
import { DEFAULT_CENTER, useMapStore } from '../hooks/useMapStore';

const destinations = [
  ['전주', '전주한옥마을', DEFAULT_CENTER.lat, DEFAULT_CENTER.lng],
  ['서울', '북촌한옥마을', 37.57905, 126.98671],
  ['경주', '황리단길', 35.83599, 129.20799],
  ['강릉', '선교장', 37.7865, 128.88505],
  ['서울', '은평한옥마을', 37.64139, 126.93923],
] as const;

const Tools = styled.div`
  --accent: #ae4000;
  color: #252321;
  [data-theme='dark'] & { color:#f6f4ee; --accent:#ff995b; }
  border-bottom: 1px solid #8883;
  button:focus-visible { outline:2px solid var(--accent); outline-offset:-2px; }
  nav { display:flex; align-items:center; gap:8px; padding:4px 14px; }
  nav button, ul button {
    display:flex; align-items:center; gap:5px; min-height:44px;
    border:0; background:transparent; font:inherit; font-size:14px;
    font-weight:600; letter-spacing:-.025em; color:inherit; cursor:pointer;
    padding:0 3px; white-space:nowrap;
  }
  nav button:last-child { margin-left:auto; color:var(--accent); }
  button:disabled { opacity:.5; cursor:default; }
  button[aria-expanded=true], button:hover { color:var(--accent); }
  button[aria-expanded=true] svg:last-child { transform:rotate(180deg); }
  ul { padding:0 16px 10px; list-style:none; margin:0; }
  ul button { width:100%; min-height:50px; font-size:16px; border-top:1px solid #8882; gap:12px; }
  ul span { font-size:14px; font-weight:400; opacity:.8; }
  ul svg { margin-left:auto; }
  @media (max-width:359px) { nav { padding-inline:8px; gap:4px; } nav button { padding:0; } }
  @media (prefers-reduced-motion:no-preference) {
    button, svg { transition:color .16s ease,transform .16s ease; }
    ul button:hover svg { transform:translate(2px,-2px); }
  }
`;

export function ExploreTools({ regions, themes }: { regions: ReactNode; themes: ReactNode }) {
  const english = useLocale() === 'en';
  const [open, setOpen] = useState<'region' | 'theme' | null>(null);
  const id = useId();
  const trigger = useRef<HTMLButtonElement | null>(null);
  const level = useMapStore(s => s.committedViewport.level);
  const radius = level <= 3 ? 300 : level === 4 ? 500 : level === 5 ? 1000 : level <= 7 ? 3000 : 5000;
  const distance = radius < 1000 ? radius + 'm' : radius / 1000 + 'km';
  const map = useMapStore(s => s.map);
  const previousSnap = useRef(useMapStore.getState().sheetSnap);
  function close() {
    if (window.innerWidth < 1024) useMapStore.getState().setSheetSnap(previousSnap.current);
    setOpen(null);
    trigger.current?.focus({ preventScroll: true });
  }
  function move(lat: number, lng: number) {
    if (!map) return;
    close();
    const store = useMapStore.getState();
    store.setSheetSnap('half');
    store.setSelectedId(null);
    store.setSearchQuery('');
    map.setLevel(4, { animate: false });
    const projection = map.getProjection();
    const point = projection.containerPointFromCoords(new window.kakao.maps.LatLng(lat, lng));
    if (window.innerWidth >= 1024) point.x -= 230;
    else point.y += window.innerHeight * 0.2;
    map.setCenter(projection.coordsFromContainerPoint(point));
  }
  return <Tools onKeyDown={event => {
    if (event.key === 'Escape' && open) { event.stopPropagation(); close(); }
  }}>
    <nav aria-label="지도 탐색 도구">
      {(['region','theme'] as const).map(key => <button type="button" key={key}
        aria-controls={id} aria-expanded={open === key} onClick={event => {
          trigger.current = event.currentTarget;
          if (open === key) return close();
          if (!open && window.innerWidth < 1024) {
            previousSnap.current = useMapStore.getState().sheetSnap;
            useMapStore.getState().setSheetSnap('full');
          }
          setOpen(key);
        }}>
        {key === 'region' && <HugeiconsIcon icon={Location01Icon} size={17} aria-hidden />}
        {key === 'region' ? (english ? 'Region' : '지역 이동') : (english ? 'Theme' : '테마')}
        <HugeiconsIcon icon={ArrowDown01Icon} size={15} aria-hidden />
      </button>)}
      <button type="button" disabled={!map} onClick={() => nearby(radius)} aria-label={'지도 중심 ' + distance + ' 이내 장소 찾기'}>
        <HugeiconsIcon icon={Target02Icon} size={17} aria-hidden />{english ? `Within ${distance}` : `반경 ${distance} 검색`}
      </button>
    </nav>
    <div id={id}>
      {open === 'region' && <>
        <ul aria-label="한옥 여행지">
          {destinations.map(([city, name, lat, lng]) => <li key={name}>
            <button type="button" disabled={!map} onClick={() => move(lat, lng)}>
              <span>{city}</span>{name}<HugeiconsIcon icon={ArrowUpRight01Icon} size={17} aria-hidden />
            </button>
          </li>)}
        </ul>
        {regions}
      </>}
      {open === 'theme' && themes}
    </div>
  </Tools>;
}
