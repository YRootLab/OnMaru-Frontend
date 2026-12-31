import { useCallback, type ReactNode } from 'react';
import type { Page } from '@/features/planner/application/planner';
import { label, minutes, time, visits, type Plan } from '../domain/plan';
import { Icon, Photo } from './Parts';
import { AccountReview } from './Review';
import { WalkLeg } from './WalkLeg';
import { bindSheetDrag } from './sheetDrag';
import s from './Planner.module.css';

interface ScheduleProps {
  plan: Plan;
  page: Page;
  day: number;
  ready: boolean;
  changed: ReadonlySet<string>;
  hot?: string;
  point: (stopId?: string) => void;
  collapsed: boolean;
  collapse: (collapsed: boolean) => void;
  select: (day: number) => void;
  pick: (stopId: string) => void;
  openSearch: () => void;
  exit: () => void;
  refresh: (revision?: number) => void;
  notice: ReactNode;
}

export function AccountSchedule({
  plan, page, day, ready, changed, hot, point, collapsed, collapse, select, pick, openSearch, exit, refresh, notice,
}: ScheduleProps) {
  const current = page.days[day];
  const items = visits(plan, day);
  const sheet = useCallback(
    (panel: HTMLElement | null) => (panel ? bindSheetDrag(panel, collapse) : undefined),
    [collapse],
  );
  return (
    <section className={s.panel} ref={sheet}>
      <button
        className={s.handle}
        aria-label={collapsed ? '일정 펼치기' : '지도 넓게 보기'}
        onClick={() => collapse(!collapsed)}
      />
      <div className={s.title}>
        <h1>{plan.title}</h1>
        <AccountReview page={page} day={day} open={select} library={exit} refresh={refresh} />
      </div>
      <div className={s.dates}>
        <strong>출발</strong>
        {label(plan.start, 0, true)}
        <Icon name="arrow" />
        <strong>도착</strong>
        {label(plan.start, plan.days - 1, true)}
        <small>{plan.days}일</small>
      </div>
      <div className={s.strip}>
        {page.days.map((d, i) => (
          <button
            key={d.dayId}
            aria-label={i + 1 + '일차'}
            aria-pressed={day === i}
            onClick={() => select(i)}
          >
            <small>{label(plan.start, i, true).split(' ')[1]}</small>
            {Number(d.date.slice(-2))}
          </button>
        ))}
      </div>
      <div className={s.list} data-lenis-prevent key={current.dayId}>
        {notice}
        {items.map((stop, i) => {
          const visit = current.stops[i];
          const next = current.stops[i + 1];
          const leg = current.legs?.find((l) => l.fromStopId === stop.id);
          return (
            <div key={stop.id} className={s.stop}>
              {changed.has(stop.id) && (
                <i key={visit.stopVersion} className={s.flash} aria-hidden="true" />
              )}
              <div
                className={s.visit}
                data-hot={hot === stop.id}
                onMouseEnter={() => point(stop.id)}
                onMouseLeave={() => point()}
              >
                <button onClick={() => pick(stop.id)}>
                  <Photo place={stop} />
                  <span>
                    {stop.name}
                    <small>
                      {stop.category} · {minutes(stop.duration)}
                      {stop.cost ? ' · ' + stop.cost.toLocaleString('ko-KR') + '원' : ''}
                    </small>
                  </span>
                </button>
                <button onClick={() => pick(stop.id)}>
                  {visit.arrivalMin == null ? '미정' : time(visit.arrivalMin)}
                  <small>{visit.departureMin == null ? '' : time(visit.departureMin)}</small>
                </button>
                <button aria-label={stop.name + ' 방문 정보'} onClick={() => pick(stop.id)}>
                  <Icon name="right" />
                </button>
              </div>
              {leg?.travelMin != null ? (
                <div className={s.leg}>
                  {stop.mode} {minutes(leg.travelMin)}
                </div>
              ) : (
                next && (
                  <div className={s.leg}>
                    <WalkLeg
                      from={stop}
                      to={items[i + 1]}
                      spare={
                        visit.departureMin == null || next.arrivalMin == null
                          ? null
                          : next.arrivalMin - visit.departureMin
                      }
                    />
                  </div>
                )
              )}
            </div>
          );
        })}
        {!items.length && <small>아직 방문 장소가 없어요.</small>}
        <button className={s.add} onClick={openSearch}>
          {ready ? '＋ 장소 추가' : '장소 둘러보기'}
        </button>
      </div>
    </section>
  );
}
