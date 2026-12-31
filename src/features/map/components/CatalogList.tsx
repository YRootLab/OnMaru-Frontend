import styled from '@emotion/styled';
import { useEffect, useRef } from 'react';
import { categories, closeSearch, search, useCatalog } from '../hooks/useCatalogSearch';
import { useMapStore } from '../hooks/useMapStore';

const Block = styled.section`
  padding: 14px;
  font-size: 14px;
  color: #252525;
  --line: #8883;
  --ink: #aa4009;
  [data-theme='dark'] & { color: #eee; --ink: #ff995a; }
  button, a { color: inherit; font: inherit; cursor: pointer; padding: 0; background: none; border: 0; }
  header, footer, nav { display:flex; align-items:center; justify-content:space-between; gap:6px; }
  header { margin-bottom: 12px; }
  h3 { color:inherit; font-size:18px; letter-spacing:-.04em; margin:0; overflow-wrap:anywhere; }
  header button, footer button { color:var(--ink); white-space:nowrap; font-weight:500; min-height:36px; }
  nav { justify-content:flex-start; flex-wrap:wrap; }
  nav button { padding:8px 10px; border-radius: var(--radius-md); background: #8881; font-size:13px; }
  nav button[aria-pressed=true] { background:#ff66151c; color:var(--ink); font-weight:700; }
  nav + nav { margin-top:8px; }
  nav + nav button { flex: 1; min-height: 44px; padding: 6px 3px; }
  button:disabled { opacity:.4; cursor:default; }
  article { border-bottom:1px solid var(--line); }
  article > button { display:flex; gap:10px; text-align:left; align-items:center; width:100%; padding:15px 0; }
  b { display:grid; place-items:center; width:30px; height:30px; flex:none; border-radius: 50% 50% 50% var(--radius-sm); background:#282828; color:#fff; border:1px solid #8888; }
  button[aria-pressed=true] b { background:#bf4305; }
  strong { font-size:15px; line-height:1.5; }
  small { display:block; opacity:.76; font-size:13px; margin-top:3px; line-height:1.5; }
  a { display:inline-block; color:var(--ink); margin:0 0 16px 40px; font-weight:500; }
  p { margin:12px 0 0; font-size:13px; }
  footer { margin:15px 0; }
`;

export const MapAction = styled.button`
  background:#252525; color:#fff; border:1px solid #ffffff40; border-radius:24px;
  padding:10px 16px; cursor:pointer; white-space:nowrap; box-shadow: var(--shadow-sm);
  font-size:14px; font-weight:500;
`;

export function CatalogList() {
  const { request, selected, items, loading, error, hasMore } = useCatalog();
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el?.offsetWidth) return;
    const target = selected ? el.querySelector('article:has([aria-pressed=true])') : el;
    target?.scrollIntoView?.({ block: selected ? 'nearest' : 'start' });
  }, [selected, request]);
  if (!request) return null;
  const { query, category, page, nearby: area } = request;
  return <Block ref={root}>
    <header><h3>{area ? '지도 중심에서 가까운 순' : query}</h3>
      <button onClick={closeSearch}>탐색으로 돌아가기</button>
    </header>
    <nav aria-label="검색 결과 분류">
      {Object.entries(categories).map(([key, label]) =>
        <button key={key} aria-pressed={category === key}
          onClick={() => search({ ...request, category: key as typeof category, page: 1 })}>{label}</button>)}
    </nav>
    {area && <nav aria-label="검색 반경">
      {[300, 500, 1000, 3000, 5000].map(radiusM => <button key={radiusM} aria-pressed={area.radiusM === radiusM}
        onClick={() => search({ ...request, nearby: { ...area, radiusM }, page: 1 })}>
        {radiusM >= 1000 ? radiusM / 1000 + 'km' : radiusM + 'm'}</button>)}
    </nav>}
    <p role="status">{loading ? '장소를 찾고 있어요…' : error || (items.length
      ? `검색 결과 · ${items.length}곳`
      : '일치하는 장소가 없어요. 다른 분류나 지역을 살펴보세요.')}</p>
    {!loading && !items.length && query && <a target="_blank" rel="noopener noreferrer"
      href={`https://map.kakao.com/link/search/${encodeURIComponent(query)}`}>카카오맵에서도 검색하기 ↗</a>}
    {items.map((place, index) => <article key={place.placeId}>
      <button aria-pressed={selected === place.placeId} onClick={() => {
        useMapStore.getState().setSheetSnap('half');
        useCatalog.setState({ selected: selected === place.placeId ? null : place.placeId });
      }}>
        <b>{index+1}</b>
        <span><strong>{place.name}</strong>
          <small>{place.label ?? categories[place.category]}{place.distanceM != null && ' · ' + place.distanceM + 'm'} · {place.address}</small>
        </span>
      </button>
      {selected === place.placeId && <a target="_blank" rel="noopener noreferrer"
        href={`https://map.kakao.com/link/to/${encodeURIComponent(place.name)},${place.lat},${place.lng}`}>카카오맵 길찾기 ↗</a>}
    </article>)}
    {selected && <footer><button onClick={() => useCatalog.setState({selected:null})}>결과 전체 지도 보기</button></footer>}
    {!loading && (page > 1 || hasMore) && <footer>
      <button disabled={page === 1} onClick={() => search({ ...request, page: page-1 })}>← 이전</button>
      {page}페이지
      <button disabled={!hasMore} onClick={() => search({ ...request, page: page+1 })}>다음 →</button>
    </footer>}
  </Block>;
}
