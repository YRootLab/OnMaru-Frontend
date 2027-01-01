import { usePlannerLocale } from './locale';
import type { useKeyword } from './useKeyword';
import type { LocalPlace } from '../keyword';
import s from './Visits.module.css';
import base from './Planner.module.css';

export function KakaoResults({
  lookup,
  readOnly,
  choose,
}: {
  lookup: ReturnType<typeof useKeyword>;
  readOnly?: boolean;
  choose: (place: LocalPlace) => void;
}) {
  const ui = usePlannerLocale();
  const { items, more, loading, failed, next, retry } = lookup;
  return (
    <>
      {!!items && <h3>{ui.t("카카오맵 검색 결과")} {items.length}{ui.t("곳")}</h3>}
      {items?.map((item, i) => (
        <button
          type="button"
          className={base.result + ' ' + s.hit}
          key={i}
          disabled={readOnly}
          onClick={() => choose(item)}
        >
          <span style={{ flex: 1 }}>
            {item.name}
            <small>{item.address}</small>
          </span>
          <b>{readOnly ? ui.t('읽기 전용') : ui.t('선택')}</b>
        </button>
      ))}
      {loading && <p role="status">{ui.t("카카오맵에서도 찾고 있어요…")}</p>}
      {failed && (
        <>
          <p role="alert">{ui.t("카카오맵에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.")}</p>
          <button type="button" className={base.choice} onClick={retry}>
            {ui.t("카카오맵에서 다시 검색")}
          </button>
        </>
      )}
      {more && !loading && !failed && (
        <button type="button" className={base.choice} onClick={next}>
          {ui.t("카카오맵 결과 더 보기")}
        </button>
      )}
    </>
  );
}
