import { useState } from 'react';
import { useAuth } from '@/features/auth';
import type { Planner, Place } from '@/features/planner/application/planner';
import { useCatalog } from '@/features/planner/presentation/usePlanner';
import { fromCatalog } from '../application/account';
import { Thumb } from './VisitPanel';
import s from './Visits.module.css';
import base from './Planner.module.css';
type Props = {
  api: Planner;
  query: string;
  choose: (place: Place) => void;
  manual?: () => void;
  reset?: () => void;
};
export function CatalogResults(props: Props) {
  const [page, set] = useState(1);
  const [attempt, retry] = useState(0);
  const { isLoggedIn, isLoading, loginWithKakao } = useAuth();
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
      key={[props.query, page, attempt].join(':')}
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
  manual,
  reset,
  next,
  retry,
}: Props & { page: number; next: (n: number) => void; retry: () => void }) {
  const { result, error } = useCatalog(api, query, page);
  if (error)
    return (
      <p role="alert">
        {error} <button onClick={retry}>다시 시도</button>
      </p>
    );
  if (!result) return <small role="status">장소 검색 중…</small>;
  return (
    <div className={base.results}>
      {!result.items.length ? (
        <>
          <h3>
            {result.coverage === 'UNSUPPORTED' ? '아직 지원하지 않는 지역이에요.' : '검색 결과가 없어요'}
          </h3>
          <p>이름의 띄어쓰기나 주소를 확인해 주세요.</p>
          {reset && (
            <button className={s.soft} onClick={reset}>
              다시 검색
            </button>
          )}
          {manual && (
            <button className={s.plain} onClick={manual}>
              내 장소 만들기
            </button>
          )}
        </>
      ) : (
        <h3>검색 결과 {result.items.length}곳</h3>
      )}
      {result.items.map((p) => (
        <button className={base.result + ' ' + s.hit} key={p.placeId} onClick={() => choose(p)}>
          <Thumb place={fromCatalog(p)} />
          <span>
            {p.name}
            <small>{p.address}</small>
          </span>
          <b>추가</b>
        </button>
      ))}
      {result.coverage === 'PARTIAL' && <small>이 지역의 일부 장소만 검색할 수 있어요.</small>}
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
