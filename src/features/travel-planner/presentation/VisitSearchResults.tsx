import { usePlannerLocale } from './locale';
import { useEffect, useEffectEvent, useState, type ReactNode } from 'react';
import { useAuth } from '@/features/auth';
import { fromCatalog } from '../application/account';
import type { Category, Nearby } from '../application/visitSearch';
import type { Place } from '../domain/plan';
import { Icon } from './Parts';
import { Thumb } from './VisitPanel';
import type { visitQueries } from '../application/visitQueries';
import { labels } from './useVisitSearch';
import s from './Visits.module.css';
export const codes: Category[] = ['ALL', 'HANOK', 'FOOD', 'CAFE', 'STAY'];
export const provider = (name: string) => (name === 'SEMAS' ? '소상공인시장진흥공단' : name);

function useRead<T>(run: (signal: AbortSignal) => Promise<T>, enabled: boolean) {
  const ui = usePlannerLocale();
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
                  ? ui.t('로그인 후 장소를 검색할 수 있어요.')
                  : err?.status === 429
                    ? ui.t('요청이 많아요. 잠시 후 다시 시도해 주세요.')
                    : ui.t('장소 정보를 불러오지 못했어요.'),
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
export function Read<T>({
  run,
  children,
}: {
  run: (signal: AbortSignal) => Promise<T>;
  children: (data: T) => ReactNode;
}) {
  const ui = usePlannerLocale();
  const { loginWithKakao, isLoggedIn, isLoading } = useAuth();
  const { data, error, retry } = useRead(run, isLoggedIn && !isLoading);
  if (isLoading) return <small role="status">{ui.t("로그인 상태를 확인하고 있어요.")}</small>;
  if (!isLoggedIn)
    return (
      <div className={s.info}>
        <p>{ui.t("로그인 후 장소를 검색할 수 있어요.")}</p>
        <button className={s.plain} onClick={loginWithKakao}>
          {ui.t("로그인하기")}
        </button>
      </div>
    );
  if (error)
    return (
      <div role="alert" className={s.info}>
        <p>{error}</p>
        <button className={s.plain} onClick={error.startsWith('로그인') ? loginWithKakao : retry}>
          {error.startsWith('로그인') ? ui.t('로그인하기') : ui.t('다시 시도')}
        </button>
      </div>
    );
  if (data === undefined)
    return (
      <small style={{ marginTop: 20 }} role="status">
        {ui.t("장소 정보를 확인하고 있어요.")}
      </small>
    );
  return children(data);
}
export function Search({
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
export function Rows({ items, choose }: { items: Nearby[]; choose: (p: Place) => void }) {
  const ui = usePlannerLocale();
  if (!items.length)
    return <p style={{ marginBlock: 22 }}>{ui.t("검색 결과가 없어요. 이름이나 지역을 바꿔 보세요.")}</p>;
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
                {p.distanceM != null && p.distanceM > 500 ? ui.t('1km로 넓혀 찾음 · ') : ''}
                {p.industryLabel || place.category} · {p.address}
              </small>
            </span>
            <small>{p.distanceM == null ? ui.t('추가') : p.distanceM + 'm'}</small>
          </button>
        );
      })}
      <small style={{ marginBlock: 18 }}>
        {[...new Set(items.map((p) => provider(p.provider) + ' · ' + p.dataAsOf))].join(' / ')}
      </small>
    </>
  );
}
export function ExpandedCategory({
  expandCategory,
  center,
  category,
  choose,
}: {
  expandCategory: ReturnType<typeof visitQueries>['expand'];
  center: Nearby;
  category: Category;
  choose: (p: Place) => void;
}) {
  const ui = usePlannerLocale();
  const [expanded, expand] = useState(false);
  const label = labels[codes.indexOf(category)];
  return expanded ? (
    <Read
      run={expandCategory(center, category)}
    >
      {(page) => (
        <>
          <Rows items={page.items.slice(0, 1)} choose={choose} />
          <small>{label}{ui.t("만 1km까지 넓혔어요.")}</small>
        </>
      )}
    </Read>
  ) : (
    <div className={s.hit + ' ' + s.nearby}>
      <Thumb place={{ name: '', category: label }} />
      <span>
        {label} {ui.t("검색 결과 없음")}<small>{ui.t("500m 이내")}</small>
      </span>
      <button className={s.minor} style={{ width: 104, marginLeft: 'auto' }} onClick={() => expand(true)}>
        {ui.t("1km로 확대")}
      </button>
    </div>
  );
}

export function Pages({ page, turn, more }: { page: number; turn: (n: number) => void; more: boolean }) {
  const ui = usePlannerLocale();
  return (
    <div className={s.split}>
      {page > 1 && (
        <button className={s.plain} onClick={() => turn(page - 1)}>
          {ui.t("이전 결과")}
        </button>
      )}
      {more && page < 3 && (
        <button className={s.plain} onClick={() => turn(page + 1)}>
          {ui.t("다음 결과")}
        </button>
      )}
    </div>
  );
}
