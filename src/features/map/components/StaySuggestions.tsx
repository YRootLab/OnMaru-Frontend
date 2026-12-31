import styled from '@emotion/styled';
import { useEffect, useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowRight01Icon } from '@hugeicons/core-free-icons';
import { loadMapViewport } from '../services/infoMap.service';
import { useMapStore } from '../hooks/useMapStore';
import { mapBrowseCache } from '../hooks/mapBrowseCache';

const areas = [
  { city: '공주', name: '공산성 일대', box: [127.116, 36.45, 127.14, 36.48] },
  { city: '전주', name: '한옥마을 일대', box: [127.143, 35.808, 127.158, 35.821] },
  { city: '경주', name: '황리단길 일대', box: [129.202, 35.83, 129.22, 35.844] },
  { city: '서울', name: '북촌 일대', box: [126.979, 37.575, 126.993, 37.587] },
];

type Area = typeof areas[number];
const counts = mapBrowseCache<number>();

export function otherAreas(lat: number, lng: number) {
  function distance({ box: [w, s, e, n] }: Area) {
    return Math.hypot((w + e - 2 * lng) * 0.4, (s + n) / 2 - lat);
  }
  return areas.filter(area => distance(area) > 0.13)
    .sort((a, b) => distance(a) - distance(b)).slice(0, 3);
}

// Both responsive panels can mount at once. Share only public neighborhood totals.
const pending = new Map<string, Promise<number>>();

async function countStays(area: Area, snapshot: string) {
  const key = snapshot + area.city;
  const cached = counts.get(key);
  if (cached !== undefined) return cached;
  const running = pending.get(key);
  if (running) return running;
  const request = fetchCount(area, snapshot, key).finally(() => pending.delete(key));
  pending.set(key, request);
  return request;
}

async function fetchCount(area: Area, snapshot: string, key: string) {
  const data = await loadMapViewport({ bbox: area.box.join(','), zoomLevel: 7, category: 'hanok' });
  if (data.snapshotId !== snapshot ||
      data.items.reduce((total, item) => total + (item.count ?? 0), 0) !== data.totalCountInViewport) return 0;
  const count = data.items.reduce((total, item) => total + (item.categoryCounts?.HANOK_STAY ?? 0), 0);
  counts.put(key, count);
  return count;
}

function moveTo({ box: [west, south, east, north] }: Area) {
  const store = useMapStore.getState();
  if (!store.map || !window.kakao?.maps) return;
  const { LatLng, LatLngBounds } = window.kakao.maps;
  const bounds = new LatLngBounds();
  bounds.extend(new LatLng(south, west));
  bounds.extend(new LatLng(north, east));
  const mobile = window.innerWidth < 1024;
  if (store.infoRegionCode) store.setInfoRegionCode(null);
  store.setSelectedId(null);
  store.setDetailId(null);
  if (mobile) store.setSheetSnap('half');
  store.map.setBounds(bounds, 90, 32, mobile ? window.innerHeight * 0.5 : 60, mobile ? 32 : 510);
}

function useSuggestions(enabled: boolean) {
  const center = useMapStore(s => s.committedViewport.center);
  const snapshot = useMapStore(s => s.listSnapshotId);
  const map = useMapStore(s => s.map);
  const [rows, setRows] = useState<{area: Area; count: number}[]>([]);
  useEffect(() => {
    if (!enabled || !map || !snapshot) return;
    let active = true;
    const timer = setTimeout(async () => {
      const results = await Promise.all(otherAreas(center.lat, center.lng).map(async area => ({
        area, count: await countStays(area, snapshot).catch(() => 0),
      })));
      if (active) setRows(results.filter(row => row.count > 3));
    }, 300);
    return () => { clearTimeout(timer); active = false; };
  }, [center.lat, center.lng, map, snapshot, enabled]);

  return enabled && map && snapshot ? rows : [];
}

const Suggestions = styled.section`
  margin: 26px 16px 32px;
  color: #262421;
  --accent: #9a421a;
  [data-theme='dark'] & { color: var(--color-text-primary); --accent:#ffab7b; }
  h3 { margin: 0 0 5px; font-size: 19px; letter-spacing: -.045em; font-weight: 700; }
  p { margin: 0 0 12px; font-size: 14px; opacity: .78; }
  button {
    display:flex; align-items:center; gap:12px; width:100%; min-height:72px;
    background: transparent; border:none; color:inherit; font:inherit;
    padding:10px 2px; cursor:pointer; text-align:left;
  }
  button + button { border-top:1px solid #8883; }
  strong { display:block; font-size:16px; letter-spacing:-.03em; }
  small { display:block; font-size:14px; opacity:.75; margin-top:4px; }
  b { margin-left:auto; font-size:16px; font-variant-numeric:tabular-nums; }
  svg { opacity:.7; }
  button:hover,button:focus-visible { color:var(--accent); }
  @media(prefers-reduced-motion:no-preference) {
    button svg { transition:transform .18s; }
    button:hover svg { transform:translateX(3px); }
  }
`;

function bearing(lat: number, lng: number, {box: [w,s,e,n]}: Area) {
  const x = ((w+e)/2-lng) * Math.cos(lat*Math.PI/180);
  const y = lat-(s+n)/2;
  return { angle: Math.atan2(y,x)*180/Math.PI, km: Math.round(Math.hypot(x,y)*111.2) };
}

function Direction({angle}: {angle:number}) {
  return <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" style={{transform:'rotate('+angle+'deg)'}}>
    <path d="M3 12h17M13 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>;
}

export function StaySuggestions() {
  const center = useMapStore(s => s.committedViewport.center);
  const rows = useSuggestions(true);
  if (!rows.length) return null;
  return (
    <Suggestions aria-label="다른 지역 한옥스테이">
      <h3>다른 동네에서 하룻밤</h3>
      <p>한옥스테이가 많은 동네를 거리순으로 모았어요.</p>
      {rows.map(({area, count}) => {
        const {angle, km} = bearing(center.lat,center.lng,area);
        return <button key={area.city} type="button" onClick={() => moveTo(area)}>
          <Direction angle={angle} />
          <span><strong>{area.city} {area.name}</strong><small>직선 약 {km}km</small></span>
          <b>{count.toLocaleString('ko-KR')}곳</b>
          <HugeiconsIcon icon={ArrowRight01Icon} size={16} aria-hidden />
        </button>;
      })}
    </Suggestions>
  );
}

const Edge = styled.button`
  position:fixed; z-index:24; transform:translate(-50%,-50%);
  display:flex; align-items:center; justify-content:center; gap:5px;
  padding:0 12px; height:44px; font:inherit; font-size:14px; font-weight:700;
  border-radius:24px; white-space:nowrap; background:#fffefa; color:#27231e;
  border:1px solid #44331b24; box-shadow: var(--shadow-md); cursor:pointer;
  [data-theme='dark'] & { background:#292826; color:#faf8f2; border-color:#fff3; }
  svg { color:#ba4a17; width:18px; }
  [data-theme='dark'] & svg { color:#ffa474; }
  &:hover, &:focus-visible { outline:2px solid #df7439; }
`;

export function StayEdges() {
  const active = useMapStore(s => s.infoCategory === 'stay' && !s.listError && !s.isListLoading);
  const total = useMapStore(s => s.listTotalCount);
  const snap = useMapStore(s => s.sheetSnap);
  const panel = useMapStore(s => s.panelOpen);
  const map = useMapStore(s => s.map);
  const items = useMapStore(s => s.viewportItems);
  const center = useMapStore(s => s.committedViewport.center);
  const rows = useSuggestions(active && total <= 3);
  const [, refresh] = useState(0);
  useEffect(() => {
    if (!active || !map || !window.kakao?.maps) return;
    const update = () => refresh(x => x+1);
    window.addEventListener('resize',update);
    window.kakao.maps.event.addListener(map,'idle',update);
    return () => {
      window.removeEventListener('resize',update);
      window.kakao.maps.event.removeListener(map,'idle',update);
    };
  },[active,map]);
  if (!active || !map || !window.kakao?.maps) return null;
  const width = window.innerWidth, height = window.innerHeight;
  const mobile = width < 1024;
  if (mobile && snap === 'full') return null;
  const left = mobile ? 0 : panel ? (width < 1440 ? 456 : 496) : 90;
  const bottom = mobile ? (snap === 'half' ? height*.54 : height-164) : height;
  const top = mobile ? 126 : 86;
  if (bottom-top < 155) return null;
  const x0 = (left+width)/2, y0 = (top+bottom)/2;
  const rx = (width-left)/2-75, ry = (bottom-top)/2-35;
  if (rx < 65) return null;
  const projection = map.getProjection();
  function project(lat:number,lng:number) {
    return projection.containerPointFromCoords(new window.kakao.maps.LatLng(lat,lng));
  }
  const choices: {label:string; x:number; y:number; angle:number; action:()=>void}[] = [];
  function add(label:string,dx:number,dy:number,action:()=>void) {
    const k = Math.max(Math.abs(dx)/rx,Math.abs(dy)/ry);
    if (!k || !Number.isFinite(k)) return;
    const x=x0+dx/k, y=y0+dy/k;
    if (x > width-155 && y > bottom-212) return;
    if (choices.some(c=>Math.abs(c.x-x)<144 && Math.abs(c.y-y)<52)) return;
    choices.push({label,x,y,angle:Math.atan2(dy,dx)*180/Math.PI,action});
  }
  if (total <= 3) {
    for (const {area,count} of rows) {
      const [w,s,e,n]=area.box;
      const point=project((s+n)/2,(w+e)/2);
      if (point.x>=left && point.x<=width && point.y>=top && point.y<=bottom) continue;
      const a=bearing(center.lat,center.lng,area).angle*Math.PI/180;
      add(area.city+' '+count+'곳',Math.cos(a),Math.sin(a),()=>moveTo(area));
    }
  } else {
    // Only count places hidden under the panel or the sheet, never overscan padding.
    const hidden=items.filter(item=>{
      const {x,y}=project(item.center.lat,item.center.lng);
      return x>=0 && x<=width && y>=0 && y<=height && (x<left || y>bottom);
    });
    const count=hidden.reduce((n,i)=>n+(i.count ?? 1),0);
    if (count) {
      const point=project(hidden[0].center.lat,hidden[0].center.lng);
      add('숙소 '+count+'곳',point.x-x0,point.y-y0,()=>{
        const bounds=new window.kakao.maps.LatLngBounds();
        hidden.forEach(i=>bounds.extend(new window.kakao.maps.LatLng(i.center.lat,i.center.lng)));
        if (hidden.length===1) map.panBy(point.x-x0,point.y-y0);
        else map.setBounds(bounds,110,55,height-bottom+52,left+55);
      });
    }
  }
  return <>{choices.slice(0,2).map(c=><Edge key={c.label} type="button"
    aria-label={c.label+' 지도에서 보기'} style={{left:c.x,top:c.y}} onClick={c.action}>
    <Direction angle={c.angle}/>{c.label}
  </Edge>)}</>;
}
