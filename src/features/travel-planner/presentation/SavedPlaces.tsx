import { usePlannerLocale } from './locale';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/features/auth';
import { useBookmarkStore, useBookmarkSync, type BookmarkedPlace } from '@/features/map/public/stores';
import { categories } from '../application/account';
import { savedCategory, type SavedVisit } from '../application/savedPlace';
import { loadSavedVisit } from '../savedPlace';
import { Thumb } from './VisitPanel';
import s from './Visits.module.css';
import base from './Planner.module.css';

const FIRST = 3;

export function SavedPlaces({ choose, readOnly }: { choose: (visit: SavedVisit) => void; readOnly?: boolean }) {
  const ui = usePlannerLocale();
  const { isLoggedIn } = useAuth();
  useBookmarkSync();
  const places = useBookmarkStore((state) => state.bookmarks);
  const status = useBookmarkStore((state) => state.placeStatus);
  const retry = useBookmarkStore((state) => state.retryPlaces);
  const [all, showAll] = useState(false);
  const [loading, load] = useState<string>();
  const [failed, fail] = useState(false);
  const request = useRef<AbortController>(undefined);
  useEffect(() => () => request.current?.abort(), []);
  if (!isLoggedIn) return null;

  async function pick({ id, name, category, addr }: BookmarkedPlace) {
    const controller = (request.current = new AbortController());
    load(id);
    fail(false);
    try {
      const visit = await loadSavedVisit({ id, name, category, address: addr }, controller.signal);
      if (!controller.signal.aborted) choose(visit);
    } catch {
      if (!controller.signal.aborted) fail(true);
    } finally {
      if (!controller.signal.aborted) load(undefined);
    }
  }

  return (
    <section className={base.recent} aria-label={ui.t("저장한 장소")}>
      <div className={base.row}>
        <h3>{ui.t("저장한 장소")}</h3>
        {places.length > FIRST && (
          <button type="button" aria-expanded={all} onClick={() => showAll(!all)}>
            {all ? ui.t('접기') : `${places.length}곳 모두 보기`}
          </button>
        )}
      </div>
      {failed && <p role="alert">{ui.t("장소 위치를 불러오지 못했어요. 다시 눌러 주세요.")}</p>}
      {places.slice(0, all ? undefined : FIRST).map((place) => {
        const category = categories[savedCategory(place.category)];
        return (
          <button
            type="button"
            className={base.result + ' ' + s.hit}
            key={place.id}
            disabled={readOnly || !!loading}
            onClick={() => pick(place)}
          >
            <Thumb place={{ name: place.name, category }} />
            <span style={{ flex: 1 }}>
              {place.name}
              <small>{[category, place.addr].filter(Boolean).join(' · ')}</small>
            </span>
            <b>{readOnly ? ui.t('읽기 전용') : loading === place.id ? ui.t('여는 중…') : ui.t('추가')}</b>
          </button>
        );
      })}
      {!places.length &&
        (status === 'error' ? (
          <p role="alert">
            {ui.t("저장한 장소를 불러오지 못했어요.")}{' '}
            <button type="button" className={s.plain} onClick={() => void retry()}>
              {ui.t("다시 시도")}
            </button>
          </p>
        ) : (
          <p role="status">
            {status === 'ready'
              ? ui.t('지도마루에서 장소를 저장하면 여기에서 바로 담을 수 있어요.')
              : ui.t('저장한 장소를 불러오고 있어요.')}
          </p>
        ))}
    </section>
  );
}
