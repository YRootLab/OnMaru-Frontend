import { usePlannerLocale } from './locale';
import type { useRecentPlaceSearches } from './useRecentPlaceSearches';
import s from './Planner.module.css';

export function ShowRecentSearches({ show }: { show: () => void }) {
  const ui = usePlannerLocale();
  return (
    <button type="button" className={s.showRecent} onClick={show}>
      {ui.t("최근 검색어 보기")}
    </button>
  );
}

export function RecentPlaceSearches({ history, select }: {
  history: ReturnType<typeof useRecentPlaceSearches>;
  select: (query: string) => void;
}) {
  const ui = usePlannerLocale();
  return (
    <section className={s.recent} aria-label={ui.t("최근 검색어")}>
      <div className={s.row}>
        <h3>{ui.t("최근 검색어")}</h3>
        {!!history.queries.length && <button type="button" onClick={history.clear}>{ui.t("전체 삭제")}</button>}
      </div>
      {!!history.queries.length && <small>{ui.t("현재 탭에 저장돼요. 로그아웃하면 지워져요.")}</small>}
      {history.queries.length ? history.queries.map((query) => (
        <div className={s.row} key={query}>
          <button type="button" onClick={() => select(query)}>{query}</button>
          <button type="button" aria-label={`${query} 검색 기록 삭제`} onClick={() => history.remove(query)}>{ui.t("삭제")}</button>
        </div>
      )) : <p>{ui.t("최근 검색어가 없어요.")}</p>}
    </section>
  );
}
