import { useKeyword } from './useKeyword';
import { useEffect, useState } from 'react';
import { useAuth } from '@/features/auth';
import {
  manualVisit,
  type ManualVisit,
  type Planner,
  type Place,
} from '@/features/planner/application/planner';
import { useCatalog } from '@/features/planner/public/editor';
import { categories, fromCatalog } from '../application/account';
import { Thumb } from './VisitPanel';
import s from './Visits.module.css';
import base from './Planner.module.css';
type Props = {
  api: Planner;
  query: string;
  choose: (place: Place) => void;
  readOnly?: boolean;
  createCustom?: (place: ManualVisit) => void;
  chooseLocal?: (place: ManualVisit & { address: string }) => void;
  manual?: () => void;
  reset?: () => void;
  onSearched?: (query: string) => void;
};
export function CatalogResults(props: Props) {
  const [page, set] = useState(1);
  const [attempt, retry] = useState(0);
  const { user, isLoggedIn, isLoading, loginWithKakao } = useAuth();
  if (isLoading) return <small role="status">로그인 상태를 확인하고 있어요.</small>;
  if (!isLoggedIn)
    return (
      <div>
        <p>로그인 후 장소를 검색할 수 있어요.</p>
        <button className={s.plain} onClick={loginWithKakao}>
          로그인하기
        </button>
      </div>
    );
  return (
    <Results
      key={[user?.id, props.query, page, attempt].join(':')}
      {...props}
      page={page}
      next={set}
      retry={() => retry(attempt + 1)}
    />
  );
}
function Results({
  api,
  query,
  page,
  choose,
  readOnly,
  createCustom,
  chooseLocal,
  manual,
  reset,
  next,
  retry,
  onSearched,
}: Props & { page: number; next: (n: number) => void; retry: () => void }) {
  const lookup = useKeyword(query);
  const { result, error } = useCatalog(api, query, page);
  const [kind, setKind] = useState<ManualVisit['category']>('OTHER');
  useEffect(() => {
    if (page === 1 && result && !error) onSearched?.(query);
  }, [page, result, error, query, onSearched]);
  if (error)
    return (
      <p role="alert">
        {error} <button onClick={retry}>다시 시도</button>
      </p>
    );
  if (!result) return <small role="status">장소 검색 중…</small>;
  const custom = createCustom && manualVisit(query, kind);
  return (
    <div className={base.results}>
      {page === 1 &&
        (createCustom || chooseLocal) &&
        (lookup.items ? (
          <>
            <h3>카카오맵 검색 결과 {lookup.items.length}곳</h3>
            {lookup.items.map((item, i) => (
              <button
                type="button"
                className={base.result + ' ' + s.hit}
                key={i}
                disabled={readOnly}
                onClick={() => (chooseLocal ? chooseLocal(item) : createCustom?.(item))}
              >
                <span style={{ flex: 1 }}>
                  {item.name}
                  <small>{item.address}</small>
                </span>
                <b>{readOnly ? '읽기 전용' : '선택'}</b>
              </button>
            ))}
          </>
        ) : lookup.active ? (
          <p role="status">카카오맵 검색 중…</p>
        ) : (
          <>
            {lookup.failed && <p role="alert">카카오맵에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.</p>}
            <button type="button" className={base.choice} onClick={lookup.search}>
              카카오맵에서 ‘{query}’ 검색
            </button>
          </>
        ))}
      {!result.items.length && !lookup.items?.length ? (
        <>
          <h3>
            {result.coverage === 'UNSUPPORTED' ? '아직 지원하지 않는 지역이에요.' : '검색 결과가 없어요'}
          </h3>
          <p role="status">
            {result.coverage === 'PARTIAL'
              ? '온마루가 제공하는 장소 목록에서 찾지 못했어요. 다른 이름이나 주소로 검색해 주세요.'
              : '다른 이름이나 주소로 검색해 주세요.'}
          </p>
          {custom && createCustom && (
            <>
              <label className={base.row}>
                장소 종류
                <select
                  value={kind}
                  disabled={readOnly}
                  onChange={(e) => setKind(e.target.value as ManualVisit['category'])}
                >
                  {Object.entries(categories).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <button className={base.choice} disabled={readOnly} onClick={() => createCustom(custom)}>
                입력한 이름으로 직접 추가
              </button>
              <small>
                {readOnly
                  ? '실시간 연결 후 장소를 추가할 수 있어요.'
                  : '위치 없이 이름과 종류만 추가해요. 저장하면 동행에게도 보여요.'}
              </small>
            </>
          )}
          {reset && (
            <button className={s.soft} onClick={reset}>
              다시 검색
            </button>
          )}
          {manual && (
            <button className={s.plain} disabled={readOnly} onClick={manual}>
              내 장소 만들기
            </button>
          )}
        </>
      ) : (
        !!result.items.length && <h3>검색 결과 {result.items.length}곳</h3>
      )}
      {result.items.map((p) => (
        <button
          className={base.result + ' ' + s.hit}
          key={p.placeId}
          disabled={readOnly}
          onClick={() => choose(p)}
        >
          <Thumb place={fromCatalog(p)} />
          <span>
            {p.name}
            <small>{p.address}</small>
          </span>
          <b>{readOnly ? '읽기 전용' : '추가'}</b>
        </button>
      ))}
      {!!result.items.length && result.coverage === 'PARTIAL' && (
        <small>이 지역의 일부 장소만 검색할 수 있어요.</small>
      )}
      <div className={base.actions}>
        {page > 1 && <button onClick={() => next(page - 1)}>이전 결과</button>}
        {result.hasMore &&
          (page < 3 ? (
            <button onClick={() => next(page + 1)}>다음 결과</button>
          ) : (
            <small>검색어를 더 구체적으로 입력해 주세요.</small>
          ))}
      </div>
    </div>
  );
}
