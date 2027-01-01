import { usePlannerLocale } from './locale';
import { minutes, type Stop } from '../domain/plan';
import { walk } from '../domain/walk';
import s from './WalkLeg.module.css';

/** Fills a leg without a travel time. `spare` is the time between the two visits, when both are set. */
export function WalkLeg({ from, to, spare }: { from: Stop; to: Stop; spare?: number | null }) {
  const ui = usePlannerLocale();
  const route = walk(from, to);
  if (!route) return null;
  const walking = from.mode === '도보' && !route.far;
  return (
    <>
      <span>
        {walking ? `${ui.t("도보 약")} ${ui.minutes(route.min)} · ` : from.mode === '도보' ? ui.t('약 ') : ui.t(from.mode) + ui.t(' · 약 ')}
        {route.distance}
      </span>
      {walking && spare != null && spare < route.min && <b className={s.tight}>{ui.t("시간이 빠듯해요")}</b>}
      <a
        className={s.link}
        href={route.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${from.name}에서 ${to.name}까지 카카오맵 길찾기 (새 창)`}
      >
        {ui.t("길찾기 ↗")}
      </a>
    </>
  );
}
