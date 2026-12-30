import { useEffect, useEffectEvent, useState, type ReactNode } from 'react';
import Image from 'next/image';
import { useAuth } from '@/features/auth';
import type { Planner } from '@/features/planner/application/planner';
import type { PlannerServices } from '../application/planner';
import { categories as categoryNames, fromCatalog } from '../application/account';
import { validPosition, type Position } from '../application/map';
import { around, grouped, type Category, type Nearby, type Cell } from '../application/visitSearch';
import { discovery } from '../infrastructure/visitSearch';
import { visits, type Plan, type Place } from '../domain/plan';
import { Icon, categories, icons } from './Parts';
import { Panel, Thumb } from './VisitPanel';
import { CatalogResults } from './CatalogResults';
import s from './Visits.module.css';
const codes: Category[] = ['ALL', 'HANOK', 'FOOD', 'CAFE', 'STAY'];
const labels = ['전체', '한옥', '음식점', '카페', '숙소'];
const provider = (name: string) => (name === 'SEMAS' ? '소상공인시장진흥공단' : name);

type Props = {
  api: Planner;

  day: number;
  choose: (p: Place) => void;
  close: () => void;
  services: PlannerServices;
  plan: Plan;
  onHistory?: () => void;
};
type Anchor = Position & { name: string; regionCode?: string };
type Area = { name: string; regionCode?: string; lat?: number; lng?: number };
function useRead<T>(run: (signal: AbortSignal) => Promise<T>, enabled: boolean) {
  const [state, set] = useState<{ data?: T; error?: string }>({});
  const [attempt, retry] = useState(0);
  const read = useEffectEvent(run);
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      read(controller.signal).then(
        (data) => {
          if (!controller.signal.aborted) set({ data });
        },
        (err) => {
          if (!controller.signal.aborted)
            set({
              error:
                err?.status === 401 || err?.code === 'LOGIN_REQUIRED' || err?.code === 'CSRF_INVALID'
                  ? '로그인 후 장소를 검색할 수 있어요.'
                  : err?.status === 429
                    ? '요청이 많아요. 잠시 후 다시 시도해 주세요.'
                    : '장소 정보를 불러오지 못했어요.',
            });
        },
      );
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [attempt, enabled]);
  return {
    ...state,
    retry: () => {
      set({});
      retry((n) => n + 1);
    },
  };
}
function Read<T>({
  run,
  children,
}: {
  run: (signal: AbortSignal) => Promise<T>;
  children: (data: T) => ReactNode;
}) {
  const { loginWithKakao, isLoggedIn, isLoading } = useAuth();
  const { data, error, retry } = useRead(run, isLoggedIn && !isLoading);
  if (isLoading) return <small role="status">로그인 상태를 확인하고 있어요.</small>;
  if (!isLoggedIn)
    return (
      <div className={s.info}>
        <p>로그인 후 장소를 검색할 수 있어요.</p>
        <button className={s.plain} onClick={loginWithKakao}>
          로그인하기
        </button>
      </div>
    );
  if (error)
    return (
      <div role="alert" className={s.info}>
        <p>{error}</p>
        <button className={s.plain} onClick={error.startsWith('로그인') ? loginWithKakao : retry}>
          {error.startsWith('로그인') ? '로그인하기' : '다시 시도'}
        </button>
      </div>
    );
  if (data === undefined)
    return (
      <small style={{ marginTop: 20 }} role="status">
        장소 정보를 확인하고 있어요.
      </small>
    );
  return children(data);
}
function Search({
  query,
  set,
  placeholder,
}: {
  query: string;
  set: (q: string) => void;
  placeholder: string;
}) {
  return (
    <label className={s.search}>
      <Icon name="search" />
      <input
        type="search"
        maxLength={80}
        value={query}
        placeholder={placeholder}
        aria-label={placeholder}
        onChange={(e) => set(e.target.value)}
      />
    </label>
  );
}
function Rows({ items, choose }: { items: Nearby[]; choose: (p: Place) => void }) {
  if (!items.length)
    return <p style={{ marginBlock: 22 }}>검색 결과가 없어요. 이름이나 지역을 바꿔 보세요.</p>;
  return (
    <>
      {items.map((p) => {
        const place = { ...fromCatalog(p), address: p.address };
        return (
          <button className={s.hit + ' ' + s.nearby} key={p.placeId} onClick={() => choose(place)}>
            <Thumb place={place} />
            <span>
              {p.name}
              <small>
                {p.distanceM != null && p.distanceM > 500 ? '1km로 넓혀 찾음 · ' : ''}
                {p.industryLabel || place.category} · {p.address}
              </small>
            </span>
            <small>{p.distanceM == null ? '추가' : p.distanceM + 'm'}</small>
          </button>
        );
      })}
      <small style={{ marginBlock: 18 }}>
        {[...new Set(items.map((p) => provider(p.provider) + ' · ' + p.dataAsOf))].join(' / ')}
      </small>
    </>
  );
}
function ExpandedCategory({
  center,
  category,
  choose,
}: {
  center: Nearby;
  category: Category;
  choose: (p: Place) => void;
}) {
  const [expanded, expand] = useState(false);
  const label = labels[codes.indexOf(category)];
  return expanded ? (
    <Read
      run={(signal) =>
        discovery.catalog(
          {
            category,
            page: 1,
            query: '',
            scope: { type: 'NEARBY', radiusM: 1000, lat: center.lat, lng: center.lng },
          },
          signal,
        )
      }
    >
      {(page) => (
        <>
          <Rows items={page.items.slice(0, 1)} choose={choose} />
          <small>{label}만 1km까지 넓혔어요.</small>
        </>
      )}
    </Read>
  ) : (
    <div className={s.hit + ' ' + s.nearby}>
      <Thumb place={{ name: '', category: label }} />
      <span>
        {label} 검색 결과 없음<small>500m 이내</small>
      </span>
      <button className={s.minor} style={{ width: 104, marginLeft: 'auto' }} onClick={() => expand(true)}>
        1km로 확대
      </button>
    </div>
  );
}

export function Add({ api, day, choose, close, onHistory, plan }: Props) {
  const [page, go] = useState<
    'home' | 'national' | 'near' | 'landmark' | 'coverage' | 'external' | 'live' | 'regions'
  >('home');
  const [query, change] = useState('');
  const [category, setType] = useState(2);
  const [index, turn] = useState(1);
  const [landmark, focus] = useState('');
  const landmarks = plan.stops.filter((p) => !p.manual && p.category === '한옥');
  const current = visits(plan, day)
    .filter((p) => !p.manual || validPosition(p))
    .at(-1);
  const [area, locate] = useState<Area>(current ?? { name: '' });
  const [region, regionOnly] = useState(false);
  const [cell, zoom] = useState<Cell>();
  const home = () => {
    go('home');
    search('');
  };
  const search = (q: string) => {
    change(q);
    turn(1);
  };
  const national = () => {
    go('national');
    search('');
  };
  const near = (i: number) => {
    setType(i);
    search('');
    regionOnly(false);
    go('near');
  };
  const manual = (empty = false) =>
    choose({
      manual: true,
      name: empty ? '' : query.trim(),
      category: !empty && page === 'near' && category ? labels[category] : '기타',
    });
  const title = day + 1 + '일차에 추가';
  const searchKey = [area.name, area.lat, area.lng, query, category, index, region].join(':');
  const nearbyTitle = (day ? day + 1 + '일차 · ' : '') + labels[category] + ' 찾기';
  if (page === 'home')
    return (
      <Panel title={title} close={close}>
        <button className={s.search} onClick={national}>
          <Icon name="search" />
          전국 지역, 한옥, 상호 검색
        </button>
        <div className={s.tabs + ' ' + s.categories}>
          {categories.map((label, i) => (
            <button key={label} aria-pressed={!i} onClick={() => (i ? near(i + 1) : national())}>
              <Icon name={icons[i]} />
              {label}
            </button>
          ))}
        </div>
        {current && validPosition(current) && (
          <>
            <h3>{current.name} 주변 한옥</h3>
            <Read
              key={current.id}
              run={(signal) =>
                around(
                  discovery,
                  {
                    category: 'HANOK',
                    query: '',
                    page: 1,
                    scope: { type: 'NEARBY', lat: current.lat, lng: current.lng, radiusM: 500 },
                  },
                  signal,
                )
              }
            >
              {({ items }) => {
                const nearby = items.filter((p) => p.name !== current.name).slice(0, 2);
                return nearby.length ? (
                  <Rows items={nearby} choose={choose} />
                ) : (
                  <p>근처 한옥을 찾지 못했어요.</p>
                );
              }}
            </Read>
          </>
        )}
        {onHistory && (
          <button className={s.history + ' ' + s.soft} onClick={onHistory}>
            <Image src="/planner/oni.png" width={52} height={52} alt="" />
            온이와 대화한 장소 보기
          </button>
        )}
        <button className={s.manual} onClick={() => manual()}>
          <Icon name="location" />
          검색에 없는 장소 직접 추가
        </button>
      </Panel>
    );
  if (page === 'national')
    return (
      <Panel
        title={query.trim() ? '관광지 검색' : '장소 찾기'}
        close={home}
        height={query.trim() ? 622 : 765}
      >
        <Search query={query} set={search} placeholder="전국 지역, 한옥, 상호 검색" />
        {query.trim() ? (
          <>
            <div style={{ height: 22 }} />
            <CatalogResults
              key={query.trim()}
              api={api}
              query={query.trim()}
              chooseLocal={(p) =>
                choose({
                  name: p.name,
                  address: p.address,
                  lat: p.point?.lat,
                  lng: p.point?.lng,
                  manual: true,
                  category: categoryNames[p.category],
                })
              }
              choose={(p) => choose({ ...fromCatalog(p), address: p.address })}
              reset={() => search('')}
            />
            <div
              className={s.info}
              style={{ marginTop: 'auto', borderTop: '1px solid var(--line)', paddingBlock: 32 }}
            >
              <h3>직접 추가할까요?</h3>
              <p>다음 화면에서 이름과 위치를 수정할 수 있어요.</p>
            </div>
            <button className={s.primary} onClick={() => manual()}>
              내 장소 만들기
            </button>
          </>
        ) : (
          <>
            <div className={s.info}>
              <h3>한옥을 중심으로 둘러보기</h3>
              <p>가고 싶은 곳 주변의 식당과 숙소를 찾아보세요.</p>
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
        {!query.trim() && (
          <>
            <button
              className={s.soft + ' ' + s.bottom}
              onClick={() => {
                zoom(undefined);
                go('regions');
              }}
            >
              시·군·구로 직접 찾기
            </button>
            <button className={s.plain} onClick={() => near(2)}>
              현재 일정 주변 음식점 보기
            </button>
          </>
        )}
      </Panel>
    );
  if (page === 'regions')
    return (
      <Panel title="지역 변경" height={760} close={national}>
        <Search query={query} set={search} placeholder="시·군·구로 직접 찾기" />
        {query.trim() ? (
          <Read key={query} run={(signal) => discovery.catalog({ category: 'ALL', query, page: 1 }, signal)}>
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
                {!result.items.length && <p>지역을 찾지 못했어요.</p>}
              </>
            )}
          </Read>
        ) : (
          <>
            <h3 style={{ marginTop: 24 }}>전국 장소 분포</h3>
            <Read key={cell?.id ?? 'all'} run={(signal) => discovery.overview(cell ? 4 : 3, signal)}>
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
                        {c.lat.toFixed(2)}° N　{c.lng.toFixed(2)}° E　{c.count.toLocaleString()}곳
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
  if (page === 'landmark')
    return (
      <Panel title="주변 장소" close={national} height={765}>
        <Read
          run={async (signal) => {
            const result = await discovery.catalog({ query: landmark, category: 'HANOK', page: 1 }, signal);
            const center = result.items.find(
              (p) => p.name.replaceAll(' ', '') === landmark.replaceAll(' ', ''),
            );
            return center ? { center, items: await grouped(discovery, center, signal) } : null;
          }}
        >
          {(value) =>
            value ? (
              <>
                <div className={s.info}>
                  <strong>{value.center.districtName}</strong>
                  <h3>{value.center.name}</h3>
                  <p>{value.center.address}</p>
                </div>
                <div className={s.line}>
                  <b>주변 장소</b>
                  <small>직선거리</small>
                </div>
                <Rows items={value.items} choose={choose} />
                {(['FOOD', 'CAFE', 'STAY'] as const)
                  .filter((category) => !value.items.some((p) => p.category === category))
                  .map((category) => (
                    <ExpandedCategory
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
                  주변 업종 더 보기
                </button>
              </>
            ) : (
              <p>이 한옥을 찾을 수 없어요.</p>
            )
          }
        </Read>
        <button className={s.soft + ' ' + s.bottom} onClick={national}>
          다른 한옥 주변 찾기
        </button>
      </Panel>
    );
  if (page === 'coverage')
    return (
      <Panel title="이 지역의 장소 정보" height={760} close={() => go('near')}>
        <div className={s.info}>
          <h3>{area.name}</h3>
          <p>상호와 위치를 찾을 수 있는 업종이에요.</p>
        </div>
        <Read
          run={async (signal) => {
            const point = await resolveCenter(area, signal);
            if (!point) return [];
            const regionCode =
              point.regionCode ??
              (
                await discovery.catalog(
                  {
                    category: 'ALL',
                    query: '',
                    page: 1,
                    scope: { type: 'NEARBY', lat: point.lat, lng: point.lng, radiusM: 500 },
                  },
                  signal,
                )
              ).items[0]?.regionCode;
            return regionCode ? discovery.coverage(regionCode, signal) : [];
          }}
        >
          {(sources) => (
            <>
              {sources.map((item) => (
                <div key={item.category + item.provider + item.dataAsOf} className={s.hit + ' ' + s.nearby}>
                  <Thumb
                    place={fromCatalog({ placeId: '', name: '', category: item.category, address: '' })}
                  />
                  <span>
                    {labels[codes.indexOf(item.category as Category)] ?? '기타'}
                    <small>{provider(item.provider)}</small>
                  </span>
                  <small>{item.dataAsOf}</small>
                </div>
              ))}
              {!sources.length && <p>이 지역의 지원 정보를 찾지 못했어요.</p>}
            </>
          )}
        </Read>
        <button className={s.primary + ' ' + s.bottom} onClick={national}>
          지역 변경
        </button>
      </Panel>
    );
  if (page === 'external')
    return (
      <Panel title="카카오맵에서 확인" close={() => go('near')} height={760}>
        <Search query={query} set={search} placeholder="상호 또는 주소 검색" />
        <div className={s.info}>
          <h3>카카오에 검색어를 보내요</h3>
          <p>
            결과는 나만 볼 수 있고 일정에 저장되지 않아요.
            <br />
            결과를 확인한 뒤 온마루에서 장소를 찾아보세요.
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
          카카오맵에서 검색
        </button>
        <button className={s.soft} style={{ marginTop: 14 }} onClick={() => go('near')}>
          온마루 검색으로
        </button>
      </Panel>
    );
  if (page === 'live')
    return (
      <Panel height={760} title="카카오맵 검색 결과" close={() => go('external')}>
        <div className={s.info}>
          <h3>{query}</h3>
          <p>카카오맵　·　확인 전용</p>
        </div>
        <Read key={index} run={(signal) => discovery.external(query.trim(), index, signal)}>
          {(result) => (
            <>
              {!result.items.length && <p>검색 결과가 없어요.</p>}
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
                      {p.address} · {p.category}
                    </small>
                    <strong>카카오맵에서 장소 보기 ↗</strong>
                  </span>
                </a>
              ))}
              <Pages page={index} turn={turn} more={result.hasMore} />
            </>
          )}
        </Read>
        <p className={s.info}>
          일정에 담으려면 온마루에서 다시 검색하세요.
          <br />
          검색 결과는 동행과 공유되지 않아요.
        </p>
        <button
          className={s.primary + ' ' + s.bottom}
          onClick={() => {
            turn(1);
            go('near');
          }}
        >
          온마루에서 다시 찾기
        </button>
        <button className={s.soft} style={{ marginTop: 14 }} onClick={() => manual(true)}>
          빈 양식에 직접 입력
        </button>
      </Panel>
    );
  return (
    <Panel height={760} close={home} title={category === 2 && !query ? title : nearbyTitle}>
      <Search
        query={query}
        set={search}
        placeholder={category === 2 ? '상호 또는 업종 검색' : '상호 또는 주소 검색'}
      />
      <div className={s.split} style={{ marginTop: 18 }}>
        <b>{area.name ? area.name + (region ? ' 전체' : ' 주변 500m') : '검색 지역을 선택해 주세요.'}</b>
        <button onClick={national}>
          <strong>지역 변경</strong>
        </button>
      </div>
      <div className={s.tabs} style={{ marginBlock: '10px 20px' }}>
        {labels.map((label, i) => (
          <button key={label} aria-pressed={category === i} onClick={() => near(i)}>
            {i === 2 ? '음식' : label}
          </button>
        ))}
      </div>
      <div className={s.split} style={{ minHeight: 46 }}>
        <b>{query || '가까운 ' + labels[category]}</b>
        <small>{region ? '지역 내' : '직선거리순'}</small>
      </div>
      <Read
        key={searchKey}
        run={async (signal) => {
          const point = await resolveCenter(area, signal);
          if (!point) return null;
          const scope =
            region && point.regionCode
              ? { type: 'REGION' as const, regionCode: point.regionCode }
              : { type: 'NEARBY' as const, lat: point.lat, lng: point.lng, radiusM: 500 as const };
          const result = await around(
            discovery,
            { query: query.trim(), category: codes[category], page: index, scope },
            signal,
          );
          return { point, result };
        }}
      >
        {(value) =>
          value ? (
            <>
              {value.result.items.some((p) => Number(p.distanceM) > 500) && <b>1km까지 넓혀 찾은 곳</b>}
              <Rows items={value.result.items} choose={choose} />
              <Pages page={index} turn={turn} more={value.result.hasMore} />
              {value.point.regionCode && !region && query && (
                <button
                  className={s.soft}
                  onClick={() => {
                    turn(1);
                    regionOnly(true);
                  }}
                >
                  지역 전체에서 찾기
                </button>
              )}
            </>
          ) : (
            <p>주변 검색 기준 위치를 확인하지 못했어요. 지역을 변경해 주세요.</p>
          )
        }
      </Read>
      <button
        className={s.soft + ' ' + s.bottom}
        onClick={day && category >= 3 ? national : () => go('coverage')}
      >
        {day && category >= 3 ? '검색 지역 바꾸기' : '지역별 지원 정보'}
      </button>
      <div className={s.split}>
        <button className={s.plain} onClick={day && category >= 3 ? () => near(2) : () => go('external')}>
          {day && category >= 3 ? '음식점 찾기' : '카카오맵에서 확인'}
        </button>
        <button className={s.plain} onClick={() => manual()}>
          직접 입력
        </button>
      </div>
    </Panel>
  );
}
async function resolveCenter(area: Area, signal: AbortSignal): Promise<Anchor | undefined> {
  if (validPosition(area)) return area;
  if (!area.name) return undefined;
  const matches = await discovery.catalog({ category: 'ALL', query: area.name, page: 1 }, signal);
  const exact = matches.items.find((p) => p.name.replaceAll(' ', '') === area.name.replaceAll(' ', ''));
  return exact ?? (validPosition(area) ? area : undefined);
}
function Pages({ page, turn, more }: { page: number; turn: (n: number) => void; more: boolean }) {
  return (
    <div className={s.split}>
      {page > 1 && (
        <button className={s.plain} onClick={() => turn(page - 1)}>
          이전 결과
        </button>
      )}
      {more && page < 3 && (
        <button className={s.plain} onClick={() => turn(page + 1)}>
          다음 결과
        </button>
      )}
    </div>
  );
}
