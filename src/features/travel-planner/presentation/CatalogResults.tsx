import { usePlannerLocale } from './locale';
import { useKeyword } from './useKeyword';
import { KakaoResults } from './KakaoResults';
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
  const ui = usePlannerLocale();
  const [page, set] = useState(1);
  const [attempt, retry] = useState(0);
  const { user, isLoggedIn, isLoading, loginWithKakao } = useAuth();
  if (isLoading) return <small role="status">{ui.t("로그인 상태를 확인하고 있어요.")}</small>;
  if (!isLoggedIn)
    return (
      <div className={base.results}>
        {props.chooseLocal && <GuestResults query={props.query} choose={props.chooseLocal} />}
        <p>{ui.t("로그인하면 온마루에 등록된 장소도 함께 찾을 수 있어요.")}</p>
        <button className={s.plain} onClick={loginWithKakao}>
          {ui.t("로그인하기")}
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
function GuestResults({ query, choose }: { query: string; choose: NonNullable<Props['chooseLocal']> }) {
  return <KakaoResults lookup={useKeyword(query, true)} choose={choose} />;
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
  const ui = usePlannerLocale();
  const pickLocal = chooseLocal ?? createCustom;
  const lookup = useKeyword(query, !!pickLocal && page === 1);
  const local = pickLocal && page === 1 && (
    <KakaoResults lookup={lookup} readOnly={readOnly} choose={pickLocal} />
  );
  const { result, error } = useCatalog(api, query, page);
  const [kind, setKind] = useState<ManualVisit['category']>('OTHER');
  useEffect(() => {
    if (page === 1 && result && !error) onSearched?.(query);
  }, [page, result, error, query, onSearched]);
  if (error)
    return (
      <div className={base.results}>
        {local}
        <p role="alert">
          {error} <button onClick={retry}>{ui.t("다시 시도")}</button>
        </p>
      </div>
    );
  if (!result)
    return (
      <div className={base.results}>
        {local}
        <small role="status">{ui.t("장소 검색 중…")}</small>
      </div>
    );
  const custom = createCustom && manualVisit(query, kind);
  return (
    <div className={base.results}>
      {local}
      {!result.items.length && !lookup.items?.length && !lookup.loading ? (
        <>
          <h3>
            {result.coverage === 'UNSUPPORTED' ? ui.t('아직 지원하지 않는 지역이에요.') : ui.t('검색 결과가 없어요')}
          </h3>
          <p role="status">
            {result.coverage === 'PARTIAL'
              ? ui.t('온마루가 제공하는 장소 목록에서 찾지 못했어요. 다른 이름이나 주소로 검색해 주세요.')
              : ui.t('다른 이름이나 주소로 검색해 주세요.')}
          </p>
          {custom && createCustom && (
            <>
              <label className={base.row}>
                {ui.t("장소 종류")}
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
                {ui.t("입력한 이름으로 직접 추가")}
              </button>
              <small>
                {readOnly
                  ? ui.t('실시간 연결 후 장소를 추가할 수 있어요.')
                  : ui.t('위치 없이 이름과 종류만 추가해요. 저장하면 동행에게도 보여요.')}
              </small>
            </>
          )}
          {reset && (
            <button className={s.soft} onClick={reset}>
              {ui.t("다시 검색")}
            </button>
          )}
          {manual && (
            <button className={s.plain} disabled={readOnly} onClick={manual}>
              {ui.t("내 장소 만들기")}
            </button>
          )}
        </>
      ) : (
        !!result.items.length && <h3>{ui.t("온마루 검색 결과")} {result.items.length}{ui.t("곳")}</h3>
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
          <b>{readOnly ? ui.t('읽기 전용') : ui.t('추가')}</b>
        </button>
      ))}
      {!!result.items.length && result.coverage === 'PARTIAL' && (
        <small>{ui.t("이 지역의 일부 장소만 검색할 수 있어요.")}</small>
      )}
      <div className={base.actions}>
        {page > 1 && <button onClick={() => next(page - 1)}>{ui.t("이전 결과")}</button>}
        {result.hasMore &&
          (page < 3 ? (
            <button onClick={() => next(page + 1)}>{ui.t("다음 결과")}</button>
          ) : (
            <small>{ui.t("검색어를 더 구체적으로 입력해 주세요.")}</small>
          ))}
      </div>
    </div>
  );
}
