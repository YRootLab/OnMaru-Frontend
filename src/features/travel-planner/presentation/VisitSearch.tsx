import { usePlannerLocale } from './locale';
import Image from 'next/image';
import type { Planner } from '@/features/planner/application/planner';
import type { PlannerServices } from '../application/planner';
import { categories as categoryNames, fromCatalog } from '../application/account';
import { validPosition } from '../application/map';
import type { Category } from '../application/visitSearch';
import { placeSearchQueries as queries } from '../visitSearch';
import type { Plan, Place } from '../domain/plan';
import { Icon, categories, icons } from './Parts';
import { Panel, Thumb } from './VisitPanel';
import { CatalogResults } from './CatalogResults';
import { KakaoResults } from './KakaoResults';
import { useKeyword } from './useKeyword';
import type { Around, LocalPlace } from '../keyword';
import s from './Visits.module.css';
import { codes, provider, Search, Rows, Read, Pages, ExpandedCategory } from './VisitSearchResults';
import { labels, useVisitSearch, type SearchState } from './useVisitSearch';
import { useRecentPlaceSearches } from './useRecentPlaceSearches';
import { SavedPlaces } from './SavedPlaces';
import { RecentPlaceSearches, ShowRecentSearches } from './RecentPlaceSearches';

type Props = {
  api: Planner;

  day: number;
  choose: (p: Place) => void;
  close: () => void;
  services: PlannerServices;
  plan: Plan;
  onHistory?: () => void;
};

const fromLocal = (p: LocalPlace): Place => ({
  name: p.name,
  address: p.address,
  lat: p.point?.lat,
  lng: p.point?.lng,
  manual: true,
  category: categoryNames[p.category],
});

const groups: Partial<Record<Category, string>> = { FOOD: 'FD6', CAFE: 'CE7', STAY: 'AD5' };
function NearbyKakao({ query, around, choose }: { query: string; around: Around; choose: Props['choose'] }) {
  return <KakaoResults lookup={useKeyword(query, true, around)} choose={(p) => choose(fromLocal(p))} />;
}

// Return the same Panel element type across transitions to preserve focus and scroll behavior.
export function Add({ api, day, choose, close, onHistory, plan }: Props) {
  const ui = usePlannerLocale();
  const state = useVisitSearch(plan, day, choose);
  const history = useRecentPlaceSearches();
  switch (state.page) {
    case 'home': return renderHome(ui, state, close, onHistory);
    case 'national': return renderNational(ui, state, api, history);
    case 'regions': return renderRegions(ui, state);
    case 'landmark': return renderLandmark(ui, state);
    case 'coverage': return renderCoverage(ui, state);
    case 'external': return renderExternal(ui, state);
    case 'live': return renderResults(ui, state);
    case 'near': return renderNearby(ui, state);
  }
}

function renderHome(ui: ReturnType<typeof usePlannerLocale>,
  { title, current, choose, national, near, manual }: SearchState,
  close: Props['close'],
  onHistory: Props['onHistory'],
) {
  return (
    <Panel search title={title} close={close}>
      <button className={s.search} onClick={national}>
        <Icon name="search" />
        {ui.t("전국 지역, 한옥, 상호 검색")}
      </button>
      <div className={s.tabs + ' ' + s.categories}>
        {categories.map((label, i) => (
          <button key={ui.t(label)} aria-pressed={!i} onClick={() => (i ? near(i + 1) : national())}>
            <Icon name={icons[i]} />
            {ui.t(label)}
          </button>
        ))}
      </div>
      <SavedPlaces choose={(p) => choose(fromLocal(p))} />
      {current && validPosition(current) && (
        <>
          <h3>{current.name} {ui.t("주변 한옥")}</h3>
          <Read
            key={current.id}
            run={queries.nearbyHanoks(current)}
          >
            {({ items }) => {
              const nearby = items.filter((p) => p.name !== current.name).slice(0, 2);
              return nearby.length ? (
                <Rows items={nearby} choose={choose} />
              ) : (
                <p>{ui.t("근처 한옥을 찾지 못했어요.")}</p>
              );
            }}
          </Read>
        </>
      )}
      {onHistory && (
        <button className={s.history + ' ' + s.soft} onClick={onHistory}>
          <Image src="/planner/oni_select.png" width={52} height={52} alt="" />
          {ui.t("온이와 대화한 장소 보기")}
        </button>
      )}
      <button className={s.manual} onClick={() => manual()}>
        <Icon name="location" />
        {ui.t("검색에 없는 장소 직접 추가")}
      </button>
    </Panel>
  );
}

function renderNational(ui: ReturnType<typeof usePlannerLocale>,
  { query, search, home, choose, manual, landmarks, focus, go, zoom, near }: SearchState,
  api: Planner,
  history: ReturnType<typeof useRecentPlaceSearches>,
) {
  return (
    <Panel
      search
      title={query.trim() ? ui.t('관광지 검색') : ui.t('장소 찾기')}
      close={home}
      height={query.trim() || landmarks.length ? 760 : 0}
    >
      <Search query={query} set={search} placeholder={ui.t("전국 지역, 한옥, 상호 검색")} />
      {query.trim() && <ShowRecentSearches show={() => search('')} />}
      {query.trim() ? (
        <>
          <div style={{ height: 8 }} />
          <CatalogResults
            key={query.trim()}
            api={api}
            query={query.trim()}
            onSearched={history.remember}
            chooseLocal={(p) => choose(fromLocal(p))}
            choose={(p) => choose({ ...fromCatalog(p), address: p.address })}
            reset={() => search('')}
          />
          <div
            className={s.info}
            style={{ marginTop: 'auto', borderTop: '1px solid var(--line)', paddingBlock: 32 }}
          >
            <h3>{ui.t("직접 추가할까요?")}</h3>
            <p>{ui.t("다음 화면에서 이름과 위치를 수정할 수 있어요.")}</p>
          </div>
          <button className={s.primary} onClick={() => manual()}>
            {ui.t("내 장소 만들기")}
          </button>
        </>
      ) : (
        <>
          <RecentPlaceSearches history={history} select={search} />
          {!!landmarks.length && (
            <>
              <div className={s.info}>
                <h3>{ui.t("한옥을 중심으로 둘러보기")}</h3>
                <p>{ui.t("가고 싶은 곳 주변의 식당과 숙소를 찾아보세요.")}</p>
              </div>
              <div style={{ marginTop: 18 }}>
                {landmarks.map(({ id, name, address }) => (
                  <button
                    className={s.hit + ' ' + s.nearby}
                    key={id}
                    onClick={() => {
                      focus(name);
                      go('landmark');
                    }}
                  >
                    <Thumb place={{ name, category: '한옥' }} />
                    <span>
                      {name}
                      <small>{address}</small>
                    </span>
                    <Icon name="right" />
                  </button>
                ))}
              </div>
            </>
          )}
        </>
      )}
      {!query.trim() && (
        <>
          <button
            className={s.soft + ' ' + s.bottom}
            style={landmarks.length ? undefined : { marginTop: 28 }}
            onClick={() => {
              zoom(undefined);
              go('regions');
            }}
          >
            {ui.t("시·군·구로 직접 찾기")}
          </button>
          <button className={s.plain} onClick={() => near(2)}>
            {ui.t("현재 일정 주변 음식점 보기")}
          </button>
        </>
      )}
    </Panel>
  );
}

function renderRegions(ui: ReturnType<typeof usePlannerLocale>, { national, query, search, locate, near, category, regionOnly, cell, zoom }: SearchState) {
  return (
    <Panel search title={ui.t("지역 변경")} height={760} close={national}>
      <Search query={query} set={search} placeholder={ui.t("시·군·구로 직접 찾기")} />
      {query.trim() ? (
        <Read key={query} run={queries.regions(query)}>
          {(result) => (
            <>
              {[...new Map(result.items.map((p) => [p.regionCode, p])).values()].map((p) => (
                <button
                  className={s.line}
                  key={p.regionCode}
                  onClick={() => {
                    locate({ ...p, name: p.districtName || p.address });
                    near(category);
                    regionOnly(true);
                  }}
                >
                  {p.districtName || p.address}
                  <Icon name="right" />
                </button>
              ))}
              {!result.items.length && <p>{ui.t("지역을 찾지 못했어요.")}</p>}
            </>
          )}
        </Read>
      ) : (
        <>
          <h3 style={{ marginTop: 24 }}>{ui.t("전국 장소 분포")}</h3>
          <Read key={cell?.id ?? 'all'} run={queries.overview(!!cell)}>
            {(cells) => (
              <>
                {(cell
                  ? [...cells].sort(
                      (a, b) =>
                        Math.hypot(a.lat - cell.lat, a.lng - cell.lng) -
                        Math.hypot(b.lat - cell.lat, b.lng - cell.lng),
                    )
                  : cells
                )
                  .slice(0, 12)
                  .map((c) => (
                    <button
                      key={c.id}
                      className={s.line}
                      onClick={() => {
                        if (!cell) zoom(c);
                        else {
                          locate({ ...c, name: '선택한 지역' });
                          near(category);
                        }
                      }}
                    >
                      {c.lat.toFixed(2)}° N　{c.lng.toFixed(2)}° E　{c.count.toLocaleString()}{ui.t("곳")}
                      <Icon name="right" />
                    </button>
                  ))}
              </>
            )}
          </Read>
        </>
      )}
    </Panel>
  );
}

function renderLandmark(ui: ReturnType<typeof usePlannerLocale>, { national, landmark, choose, locate, near }: SearchState) {
  return (
    <Panel search title={ui.t("주변 장소")} close={national} height={765}>
      <Read run={queries.landmark(landmark)}>
        {(value) =>
          value ? (
            <>
              <div className={s.info}>
                <strong>{value.center.districtName}</strong>
                <h3>{value.center.name}</h3>
                <p>{value.center.address}</p>
              </div>
              <div className={s.line}>
                <b>{ui.t("주변 장소")}</b>
                <small>{ui.t("직선거리")}</small>
              </div>
              <Rows items={value.items} choose={choose} />
              {(['FOOD', 'CAFE', 'STAY'] as const)
                .filter((category) => !value.items.some((p) => p.category === category))
                .map((category) => (
                  <ExpandedCategory
                    expandCategory={queries.expand}
                    key={category}
                    center={value.center}
                    category={category}
                    choose={choose}
                  />
                ))}
              <button
                className={s.plain}
                onClick={() => {
                  locate(value.center);
                  near(0);
                }}
              >
                {ui.t("주변 업종 더 보기")}
              </button>
            </>
          ) : (
            <p>{ui.t("이 한옥을 찾을 수 없어요.")}</p>
          )
        }
      </Read>
      <button className={s.soft + ' ' + s.bottom} onClick={national}>
        {ui.t("다른 한옥 주변 찾기")}
      </button>
    </Panel>
  );
}

function renderCoverage(ui: ReturnType<typeof usePlannerLocale>, { go, area, national }: SearchState) {
  return (
    <Panel search title={ui.t("이 지역의 장소 정보")} height={760} close={() => go('near')}>
      <div className={s.info}>
        <h3>{area.name}</h3>
        <p>{ui.t("상호와 위치를 찾을 수 있는 업종이에요.")}</p>
      </div>
      <Read run={queries.coverage(area)}>
        {(sources) => (
          <>
            {sources.map((item) => (
              <div key={item.category + item.provider + item.dataAsOf} className={s.hit + ' ' + s.nearby}>
                <Thumb
                  place={fromCatalog({ placeId: '', name: '', category: item.category, address: '' })}
                />
                <span>
                  {ui.t(labels[codes.indexOf(item.category as Category)] ?? '기타')}
                  <small>{provider(item.provider)}</small>
                </span>
                <small>{item.dataAsOf}</small>
              </div>
            ))}
            {!sources.length && <p>{ui.t("이 지역의 지원 정보를 찾지 못했어요.")}</p>}
          </>
        )}
      </Read>
      <button className={s.primary + ' ' + s.bottom} onClick={national}>
        {ui.t("지역 변경")}
      </button>
    </Panel>
  );
}

function renderExternal(ui: ReturnType<typeof usePlannerLocale>, { go, query, search, turn }: SearchState) {
  return (
    <Panel search title={ui.t("카카오맵에서 확인")} close={() => go('near')} height={760}>
      <Search query={query} set={search} placeholder={ui.t("상호 또는 주소 검색")} />
      <div className={s.info}>
        <h3>{ui.t("카카오에 검색어를 보내요")}</h3>
        <p>
          {ui.t("결과는 나만 볼 수 있고 일정에 저장되지 않아요.")}
          <br />
          {ui.t("결과를 확인한 뒤 온마루에서 장소를 찾아보세요.")}
        </p>
      </div>
      <button
        className={s.primary + ' ' + s.bottom}
        disabled={!query.trim()}
        onClick={() => {
          turn(1);
          go('live');
        }}
      >
        {ui.t("카카오맵에서 검색")}
      </button>
      <button className={s.soft} style={{ marginTop: 14 }} onClick={() => go('near')}>
        {ui.t("온마루 검색으로")}
      </button>
    </Panel>
  );
}

function renderResults(ui: ReturnType<typeof usePlannerLocale>, { go, query, index, turn, manual }: SearchState) {
  return (
    <Panel search height={760} title={ui.t("카카오맵 검색 결과")} close={() => go('external')}>
      <div className={s.info}>
        <h3>{query}</h3>
        <p>{ui.t("카카오맵 · 확인 전용")}</p>
      </div>
      <Read key={index} run={queries.external(query, index)}>
        {(result) => (
          <>
            {!result.items.length && <p>{ui.t("검색 결과가 없어요.")}</p>}
            {result.items.map((p) => (
              <a
                className={s.hit + ' ' + s.nearby}
                key={p.placeUrl}
                href={p.placeUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>
                  {p.name}
                  <small>
                    {p.address} · {ui.t(p.category)}
                  </small>
                  <strong>{ui.t("카카오맵에서 장소 보기 ↗")}</strong>
                </span>
              </a>
            ))}
            <Pages page={index} turn={turn} more={result.hasMore} />
          </>
        )}
      </Read>
      <p className={s.info}>
        {ui.t("일정에 담으려면 온마루에서 다시 검색하세요.")}
        <br />
        {ui.t("검색 결과는 동행과 공유되지 않아요.")}
      </p>
      <button
        className={s.primary + ' ' + s.bottom}
        onClick={() => {
          turn(1);
          go('near');
        }}
      >
        {ui.t("온마루에서 다시 찾기")}
      </button>
      <button className={s.soft} style={{ marginTop: 14 }} onClick={() => manual(true)}>
        {ui.t("빈 양식에 직접 입력")}
      </button>
    </Panel>
  );
}

function renderNearby(ui: ReturnType<typeof usePlannerLocale>, {
  home, category, query, title, nearbyTitle, search, area, region, national, near, searchKey,
  index, choose, turn, regionOnly, day, go, manual,
}: SearchState) {
  return (
    <Panel search height={760} close={home} title={category === 2 && !query ? title : nearbyTitle}>
      <Search
        query={query}
        set={search}
        placeholder={category === 2 ? ui.t('상호 또는 업종 검색') : ui.t('상호 또는 주소 검색')}
      />
      <div className={s.split} style={{ marginTop: 18 }}>
        <b>{area.name ? area.name + (region ? ui.t(' 전체') : ui.t(' 주변 500m')) : ui.t('검색 지역을 선택해 주세요.')}</b>
        <button onClick={national}>
          <strong>{ui.t("지역 변경")}</strong>
        </button>
      </div>
      <div className={s.tabs} style={{ marginBlock: '10px 20px' }}>
        {labels.map((label, i) => (
          <button key={ui.t(label)} aria-pressed={category === i} onClick={() => near(i)}>
            {i === 2 ? ui.t('음식') : label}
          </button>
        ))}
      </div>
      <div className={s.split} style={{ minHeight: 46 }}>
        <b>{query || ui.t('가까운 ') + ui.t(labels[category])}</b>
        <small>{region ? ui.t('지역 내') : ui.t('직선거리순')}</small>
      </div>
      <Read
        key={searchKey}
        run={queries.nearby(area, query, codes[category], index, region)}
      >
        {(value) =>
          value ? (
            <>
              {value.result.items.some((p) => Number(p.distanceM) > 500) && <b>{ui.t("1km까지 넓혀 찾은 곳")}</b>}
              {value.result.items.length || index > 1 ? (
                <Rows items={value.result.items} choose={choose} />
              ) : (
                <NearbyKakao
                  query={query.trim() || (category ? labels[category] : '관광지')}
                  around={{
                    lat: value.point.lat,
                    lng: value.point.lng,
                    radius: region ? 10000 : 1000,
                    group: groups[codes[category]],
                  }}
                  choose={choose}
                />
              )}
              <Pages page={index} turn={turn} more={value.result.hasMore} />
              {value.point.regionCode && !region && query && (
                <button
                  className={s.soft}
                  onClick={() => {
                    turn(1);
                    regionOnly(true);
                  }}
                >
                  {ui.t("지역 전체에서 찾기")}
                </button>
              )}
            </>
          ) : (
            <p>{ui.t("주변 검색 기준 위치를 확인하지 못했어요. 지역을 변경해 주세요.")}</p>
          )
        }
      </Read>
      <button
        className={s.soft + ' ' + s.bottom}
        onClick={day && category >= 3 ? national : () => go('coverage')}
      >
        {day && category >= 3 ? ui.t('검색 지역 바꾸기') : ui.t('지역별 지원 정보')}
      </button>
      <div className={s.split}>
        <button className={s.plain} onClick={day && category >= 3 ? () => near(2) : () => go('external')}>
          {day && category >= 3 ? ui.t('음식점 찾기') : ui.t('카카오맵에서 확인')}
        </button>
        <button className={s.plain} onClick={() => manual()}>
          {ui.t("직접 입력")}
        </button>
      </div>
    </Panel>
  );
}
