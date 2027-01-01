'use client';
import { usePlannerLocale } from './locale';
import Image from 'next/image';
import { useCallback, useState, useRef, type CSSProperties } from 'react';
import { Link } from '@/i18n/navigation';
import { lightTheme, ringShadow } from '@/design-system/tokens';
import {
  blank,
  conflicts,
  label,
  minutes,
  put,
  reorder,
  summary,
  time,
  visits,
  type Plan,
  type Stop,
} from '../domain/plan';
import { savePlan, type PlannerServices } from '../application/planner';
import { Sheet, Photo, Icon, transport, modes } from './Parts';
import { DayJump, Dates } from './Dates';
import { Review, Diary, Library, Saved } from './Review';
import { Add, VisitForm, Travel, VisitDetail, VisitRemoval } from './Visits';
import type { PlannerActions as PlannerApi } from '@/features/planner/application/planner';
import { useAccountSelection } from './useAccountSelection';
import { PlannerMap } from './PlannerMap';
import { AccountTrips, AccountEditor, LinkedTrip } from './AccountEditor';
import { Course } from './Course';
import { Oni } from './Oni';
import { StartChoice } from './StartChoice';
import { StartTrip } from './StartTrip';
import { bindSheetDrag } from './sheetDrag';
import s from './Planner.module.css';

type Screen =
  | 'dates'
  | 'routes'
  | 'oni'
  | 'menu'
  | 'exclude'
  | 'excluded'
  | 'removed'
  | 'history'
  | 'start'
  | 'alone'
  | 'new'
  | 'login'
  | 'add'
  | 'detail'
  | 'form'
  | 'travel'
  | 'move'
  | 'delete'
  | 'review'
  | 'week'
  | 'saved'
  | 'plans'
  | 'diary'
  | 'team'
  | 'colors'
  | 'tools'
  | 'days'
  | null;
export default function Planner({
  initial,
  services,
  api,
  loginHref,
  planId,
  resume,
  newTrip,
  askStart,
}: {
  initial: Plan;
  services: PlannerServices;
  api: PlannerApi;
  loginHref: string;
  planId?: string;
  resume?: Plan;
  newTrip?: boolean;
  askStart?: boolean;
}) {
  const ui = usePlannerLocale();
  const [hot, point] = useState<string>();
  const [account, chooseAccount] = useAccountSelection(planId);
  const [plan, update] = useState(initial);
  const [day, select] = useState(0);
  const [screen, show] = useState<Screen>(resume ? 'login' : newTrip ? 'new' : askStart ? 'start' : null);
  const [collapsed, collapse] = useState(false);
  const sheet = useCallback((panel: HTMLElement | null) => (panel ? bindSheetDrag(panel, collapse) : undefined), []);
  const [title, rename] = useState<string>();
  const [stop, focus] = useState<Stop>();
  const [insert, position] = useState<number>();
  const [removed, undo] = useState<{ stop: Stop; index: number }>();
  const [pending, setPending] = useState<Plan | undefined>(resume);
  const [preview, setPreview] = useState<Stop>();
  const [last, revert] = useState<{ plan: Plan; day: number; message: string }>();
  const [plans, load] = useState<Plan[]>([]);
  const [error, warn] = useState('');
  const [journal, read] = useState(plan);
  const [allDays, overlay] = useState(true);
  const list = useRef<HTMLDivElement>(null);
  const dragging = useRef<Stop | null>(null);
  const days = Array.from({ length: plan.days }, (_, i) => i);
  const current = visits(plan, day);
  const editing = !!stop && plan.stops.some((v) => v.id === stop.id);
  // '새 여행' is the stored default, so it is shown as an empty name.
  const unnamed = plan.title === '새 여행';
  const shownTitle = unnamed ? ui.t('여행 이름을 지어주세요') : plan.title;
  const close = () => {
    show(null);
    warn('');
  };
  function jump(i: number) {
    setPreview(undefined);
    select(i);
    collapse(false);
    close();
    list.current?.scrollTo(0, 0);
  }
  function change(next: Plan) {
    revert(undefined);
    setPreview(undefined);
    update(next);
    undo(undefined);
  }
  function open(v: Stop, target: Screen) {
    focus(v);
    show(target);
  }
  function add(i: number, index?: number) {
    select(i);
    position(index);
    show('add');
  }
  function move(v: Stop, i: number, index: number) {
    const next = reorder(plan, v, i, index);
    if (!next) {
      warn(ui.t('하루 안에 방문을 마칠 수 없어요. 시간을 조정해 주세요.'));
      return;
    }
    change(next);
    revert({
      plan,
      day: v.day,
      message: v.day === i ? v.name + ui.t(' 방문 순서를 바꿨어요') : v.name + ' · ' + (i + 1) + ui.t('일차로 옮겼어요'),
    });
    jump(i);
  }
  function remove(stop: Stop) {
    revert(undefined);
    setPreview(undefined);
    jump(stop.day);
    undo({ stop, index: visits(plan, stop.day).indexOf(stop) });
    update({ ...plan, stops: plan.stops.filter((v) => v.id !== stop.id) });
    close();
  }
  function createTrip() {
    setPending(undefined);
    show('new');
  }
  function library() {
    try {
      load(services.list());
      warn('');
    } catch {
      warn(ui.t('이 브라우저의 저장 목록을 열 수 없어요.'));
    }
    show('plans');
  }
  function save(v: Stop) {
    change(put(plan, v, editing || v.day !== day ? undefined : insert));
    jump(v.day);
  }
  const other = preview && preview.day !== day;
  function grip(v: Stop, index: number, count: number) {
    if (preview?.id === v.id) {
      jump(v.day);
      return;
    }
    if (index === count - 1) {
      if (v.day + 1 >= plan.days) {
        open(v, 'move');
        return;
      }
      jump(v.day + 1);
    } else jump(v.day);
    setPreview(v);
  }
  function restore() {
    if (last) {
      change(last.plan);
      jump(last.day);
    }
  }
  const exitAccount = () => {
    chooseAccount(undefined);
    library();
  };
  return (
    <main
      className={s.root}
      style={
        { '--lift': lightTheme.shadow.lg, '--card': lightTheme.shadow.ring.cardElevated, '--panel': ringShadow.light.mapPanel } as CSSProperties
      }
    >
      {account ? (
        typeof account === 'string' ? (
          <LinkedTrip api={api} planId={account} loginHref={loginHref} exit={exitAccount} />
        ) : (
          <AccountEditor api={api} trip={account} loginHref={loginHref} exit={exitAccount} />
        )
      ) : (
        <>
          <header className={s.header} data-collapsed={collapsed}>
            <button data-over-map onClick={() => show('menu')}>{ui.t("플래너 메뉴")}</button>
            <button data-over-map onClick={library}>{ui.t("내 플랜")}</button>
            <button className={s.people} data-over-map aria-label={ui.t("함께 여행하는 사람")} onClick={() => show('team')}>
              {ui.t("함께 편집")}
            </button>
            <button className={s.primary} data-over-map onClick={() => show('review')}>
              {ui.locale === 'ko' ? <><span>일정 </span>저장</> : ui.t('일정 저장')}
            </button>
          </header>
          <div className={s.workspace} data-collapsed={collapsed}>
            <section className={s.panel} ref={sheet}>
              <button
                className={s.handle}
                data-over-map
                aria-label={collapsed ? ui.t('일정 펼치기') : ui.t('지도 넓게 보기')}
                onClick={() => collapse(!collapsed)}
              />
              {/* Hidden by CSS, not unmounted: a drag that starts here would lose its touch events. */}
              <button className={s.mini} onClick={() => collapse(false)}>
                {shownTitle}
                <small>
                  {ui.label(plan.start, 0, true).split(' ')[0]} –{' '}
                  {ui.label(plan.start, plan.days - 1, true).split(' ')[0]}
                </small>
              </button>
              <div className={s.title}>
                {title === undefined ? (
                  <h1>
                    <button
                      aria-label={shownTitle + ui.t(' · 이름 수정')}
                      data-unnamed={unnamed}
                      onClick={() => rename(unnamed ? '' : plan.title)}
                    >
                      <span>{shownTitle}</span>
                      <Icon name="edit" />
                    </button>
                  </h1>
                ) : (
                  <label className={s.titleField}>
                    <input
                      autoFocus
                      aria-label={ui.t("여행 제목")}
                      placeholder={ui.t("여행 이름을 지어주세요")}
                      maxLength={50}
                      value={title}
                      onChange={(e) => rename(e.target.value)}
                      onBlur={() => {
                        if (title.trim()) change({ ...plan, title: title.trim() });
                        rename(undefined);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.nativeEvent.isComposing) e.currentTarget.blur();
                        if (e.key === 'Escape') rename(undefined);
                      }}
                    />
                    <Icon name="edit" />
                  </label>
                )}
                <button onClick={() => show('week')}>{ui.t("계획표")}</button>
              </div>
              <button className={s.dates} onClick={() => show('dates')}>
                <strong>{ui.t("출발")}</strong>
                {ui.label(plan.start, 0, true)}
                <Icon name="arrow" />
                <strong>{ui.t("도착")}</strong>
                {ui.label(plan.start, plan.days - 1, true)}
                <Icon name="down" />
                <small>{ui.days(plan.days)}</small>
              </button>
              <div className={s.strip} key={Math.floor(day / 7)}>
                {days.map((i) => {
                  const [date, weekday] = ui.label(plan.start, i, true).split(' ');
                  return (
                    <button
                      key={i}
                      ref={(el) => {
                        if (el && day === i && el.parentElement) {
                          const parent = el.parentElement;
                          if (
                            el.offsetLeft < parent.scrollLeft ||
                            el.offsetLeft + el.offsetWidth > parent.scrollLeft + parent.clientWidth + 1
                          )
                            parent.scrollLeft = Math.floor(i / 7) * parent.clientWidth;
                        }
                      }}
                      aria-label={ui.day(i + 1)}
                      aria-pressed={day === i}
                      onClick={() => (i === day ? show('colors') : jump(i))}
                    >
                      <small>{weekday}</small>
                      {date.split(/[./]/)[1]}
                    </button>
                  );
                })}
              </div>
              <div className={s.list} ref={list} data-lenis-prevent>
                {other && preview && (
                  <div className={s.visit} data-held="true">
                    <button onClick={() => jump(preview.day)}>
                      <Photo place={preview} />
                      <span>
                        {preview.name}
                        <small>
                          {ui.t(preview.category)}　·　{ui.minutes(preview.duration)}
                        </small>
                      </span>
                    </button>
                    <button onClick={() => jump(preview.day)}>
                      {time(preview.start)}
                      <small>{time(preview.start + preview.duration)}</small>
                    </button>
                    <button aria-label={ui.t("이동 취소")} onClick={() => jump(preview.day)}>
                      <Icon name="grip" />
                    </button>
                  </div>
                )}
                {!plan.stops.length && (
                  <div className={s.emptyDay}>
                    {day === 0 && <Image src="/planner/oni_first_day.png" width={80} height={130} alt="" />}
                    <h2>{day === 0 ? ui.t('첫날, 어디부터 갈까요?') : ui.day(day + 1) + ui.t(', 어디부터 갈까요?')}</h2>
                    <p>{ui.t("한옥이나 식당을 찾거나 지도에서 직접 골라요.")}</p>
                    <button className={s.soft} onClick={createTrip}>
                      {ui.t("공동 편집할 여행 만들기")}
                    </button>
                  </div>
                )}
                {days.slice(day, plan.stops.length ? undefined : day + 1).map((i) => {
                  const items = visits(plan, i),
                    overlap = conflicts(items),
                    stats = summary(items);
                  return (
                    <section
                      key={i}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (dragging.current) move(dragging.current, i, items.length);
                      }}
                    >
                      {i !== day && (
                        <button className={s.day} onClick={() => jump(i)}>
                          {ui.day(i + 1)}　<small>{ui.label(plan.start, i, true)}</small>
                        </button>
                      )}
                      {items.map((v, index) => (
                        <div key={v.id}>
                          <div
                            className={s.visit}
                            data-hot={hot === v.id}
                            onMouseEnter={() => point(v.id)}
                            onMouseLeave={() => point(undefined)}
                            data-conflict={overlap.has(v.id)}
                            data-held={preview === v}
                            data-after={preview && items[index - 1] === preview}

                            onDrop={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              if (dragging.current) move(dragging.current, i, index);
                            }}
                          >
                            <button onClick={() => open(v, 'detail')}>
                              <Photo place={v} />
                              <span>
                                {v.name}
                                <small>
                                  {overlap.has(v.id) ? ui.t('시간 겹침 · ') : ''}
                                  {ui.t(v.category)} · {ui.minutes(v.duration)}
                                  {v.cost > 0 && <b className={s.cost}>{v.cost.toLocaleString('ko-KR')}{ui.t("원")}</b>}
                                </small>
                              </span>
                            </button>
                            <button onClick={() => open(v, 'form')}>
                              {time(v.start)}
                              <small>{time(v.start + v.duration)}</small>
                            </button>
                            <button
                              draggable
                              aria-label={v.name + ui.t(' 순서 변경')}
                              onDragStart={(e) => {
                                dragging.current = v;
                                e.dataTransfer.setData('text/plain', v.id);
                              }}
                              onDragEnd={() => {
                                dragging.current = null;
                              }}
                              onClick={() => grip(v, index, items.length)}
                              onKeyDown={(event) => {
                                if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
                                  event.preventDefault();
                                  move(v, i, Math.max(0, index + (event.key === 'ArrowDown' ? 1 : -1)));
                                }
                              }}
                            >
                              <Icon name="grip" />
                            </button>
                          </div>
                          {index < items.length - 1 && (
                            <button className={s.leg} onClick={() => open(v, 'travel')}>
                              <Icon name={v.mode === '도보' ? 'walk' : transport[modes.indexOf(v.mode)]} />
                              {ui.t(v.mode)} {ui.minutes(v.travel)}
                              <Icon name="expand" />
                            </button>
                          )}
                        </div>
                      ))}
                      {preview && i === day ? (
                        <div className={s.preview} data-other={!!other}>
                          <button
                            className={s.soft}
                            onClick={() =>
                              move(preview, i, other ? items.length : items.indexOf(preview) + 1)
                            }
                          >
                            {other
                              ? ui.t('여기에 놓기　·　') +
                                (items.length
                                  ? items.at(-1)?.name +
                                    ui.t(' 다음 ') +
                                    time(stats.end + (items.at(-1)?.travel ?? 0))
                                  : ui.t('첫 장소'))
                              : items[items.indexOf(preview) + 1]?.name + ui.t(' 아래로 이동')}
                          </button>
                          <button onClick={() => jump(preview.day)}>{other ? ui.t('이동 취소') : ui.t('취소')}</button>
                          {other && <button onClick={() => open(preview, 'delete')}>{ui.t("일정에서 빼기")}</button>}
                        </div>
                      ) : (
                        <button className={s.add} onClick={() => add(i)}>
                          {ui.t("＋ 장소 추가")}
                        </button>
                      )}
                      {!plan.stops.length && <small>{ui.t("나중에 내 플랜에서 이어서 편집할 수 있어요.")}</small>}
                      {i === day && (
                        <>
                          {' '}
                          {last && (
                            <div role="status" className={s.toast}>
                              {last.message} <button onClick={restore}>{ui.t("실행 취소")}</button>
                            </div>
                          )}
                          {removed && !screen && (
                            <div role="status" className={s.toast}>
                              {removed.stop.name}{ui.t("을 뺐어요.")}{' '}
                              <button
                                onClick={() => {
                                  change(put(plan, removed.stop, removed.index));
                                  jump(removed.stop.day);
                                }}
                              >
                                {ui.t("실행 취소")}
                              </button>
                            </div>
                          )}
                        </>
                      )}
                      {!!items.length && (
                        <div className={s.summary}>
                          {time(items[0].start)} {ui.t("출발 —")}　{time(stats.end)} {ui.t("종료")}
                          <small>
                            {items.length}{ui.t("곳 방문 ·")}　
                            {items.slice(0, -1).every((v) => v.mode === '도보') ? ui.t('걷는') : ui.t('이동')} {ui.t("시간")}{' '}
                            {ui.minutes(stats.travel)}
                          </small>
                        </div>
                      )}
                    </section>
                  );
                })}
              </div>
            </section>
            <section className={s.map} aria-label={ui.t("여행 경로 지도")} data-map-actions>
              <PlannerMap plan={plan} day={day} showNext={allDays} onSelect={(v) => open(v, 'detail')} hot={hot} onHover={point} />
              <button
                className={s.tools}
                data-over-map
                aria-expanded={screen === 'tools'}
                aria-label={ui.t("지도 도구")}
                onClick={() => (screen === 'tools' ? close() : show('tools'))}
              >
                <Icon name={screen === 'tools' ? 'close' : 'layers'} />
              </button>
              <button className={s.oni} data-over-map onClick={() => show('oni')} aria-label={ui.t("온이와 대화하기")}>
                <Image src="/planner/oni_map.png" width={84} height={84} alt="" />
              </button>
              {screen === 'tools' && (
                <div className={s.toolbox}>
                  <Link href="/map">
                    <Icon name="flame" />
                    {ui.t("지도마루 열기")}
                  </Link>
                  <button onClick={() => add(day)}>
                    <Icon name="pin-near" />
                    {ui.t("주변 장소")}
                  </button>
                  <button onClick={() => add(day)}>
                    <Icon name="tool-search" />
                    {ui.t("관광지 검색")}
                  </button>
                </div>
              )}
            </section>
          </div>
          {error && !screen && (
            <button className={s.toast} onClick={close}>
              {error}
            </button>
          )}
          {screen === 'start' && (
            <StartChoice
              services={services}
              api={api}
              close={close}
              alone={() => show('alone')}
              together={createTrip}
              resume={(p) => {
                change(p);
                jump(0);
              }}
              account={chooseAccount}
            />
          )}
          {(screen === 'dates' || screen === 'alone' || screen === 'new') && (
            <Dates
              newTrip={screen === 'new'}
              plan={screen === 'new' ? (pending ?? { ...plan, stops: [] }) : plan}
              close={close}
              apply={(start, days) => {
                if (screen === 'new') {
                  setPending({
                    id: crypto.randomUUID(),
                    title: '새 여행',
                    start,
                    days,
                    colors: [],
                    stops: [],
                  });
                  show('login');
                } else {
                  change({ ...plan, start, days });
                  jump(0);
                  if (screen === 'dates') show('week');
                }
              }}
            />
          )}
          {screen === 'add' && (
            <Add
              plan={plan}
              onHistory={() => show('history')}
              api={api}
              services={services}
              day={day}
              close={close}
              choose={(p) => open(blank(p, day, current.slice(0, insert), crypto.randomUUID()), 'form')}
            />
          )}
          {screen === 'form' && stop && (
            <VisitForm
              initial={stop}
              editing={editing}
              plan={plan}
              save={save}
              close={() => (editing ? close() : show('add'))}
            />
          )}
          {screen === 'travel' && stop && (
            <Travel
              stop={stop}
              plan={plan}
              close={close}
              save={save}
              add={() => add(stop.day, visits(plan, stop.day).indexOf(stop) + 1)}
            />
          )}
          {screen === 'detail' && stop && (
            <VisitDetail
              stop={stop}
              plan={plan}
              close={close}
              save={save}
              week={() => {
                select(stop.day);
                show('week');
              }}
              move={() => show('move')}
              remove={() => show('delete')}
              add={() => add(stop.day)}
            />
          )}
          {(screen === 'move' || screen === 'colors' || screen === 'routes') && (
            <Course
              screen={screen}
              plan={plan}
              day={day}
              stop={stop}
              close={close}
              error={error}
              move={move}
              drop={(v) => open(v, 'exclude')}
              route={(i, both) => {
                overlay(both);
                jump(i);
              }}
              paint={(colors) => {
                change({ ...plan, colors });
                close();
              }}
            />
          )}
          {screen === 'exclude' && stop && (
            <Sheet variant="compact" title={stop.name + ui.t('를 뺄까요?')} close={close}>
              <small>
                {visits(plan, stop.day)
                  .filter((v) => v !== stop)
                  .map((v) => v.name)
                  .join(' · ')}
                {visits(plan, stop.day).length > 1 ? ui.t('만 남아요.') : ui.t('방문 장소가 남지 않아요.')}
              </small>
              <div className={s.excludeActions}>
                <button className={s.soft} onClick={() => show('move')}>
                  {ui.t("취소")}
                </button>
                <button
                  className={s.primary}
                  onClick={() => {
                    remove(stop);
                    show('excluded');
                  }}
                >
                  {stop.name} {ui.t("제외")}
                </button>
              </div>
            </Sheet>
          )}
          {screen === 'excluded' && removed && (
            <Sheet variant="compact" title={removed.stop.name + ui.t('를 뺐어요')} close={close}>
              <small>{ui.t("실행 취소로 일정을 복원할 수 있어요.")}</small>
              <div className={s.excludeActions}>
                <button
                  className={s.soft}
                  onClick={() => {
                    change(put(plan, removed.stop, removed.index));
                    jump(removed.stop.day);
                  }}
                >
                  {ui.t("되돌리기")}
                </button>
                <button className={s.primary} onClick={close}>
                  {ui.t("확인")}
                </button>
              </div>
            </Sheet>
          )}
          {screen === 'delete' && stop && (
            <VisitRemoval
              stop={stop}
              close={close}
              confirm={() => {
                const moving = !!preview;
                remove(stop);
                if (moving) show('removed');
              }}
            />
          )}
          {screen === 'removed' && removed && (
            <Sheet
              variant="compact"
              title={
                ui.day(day + 1) + '　' + ui.label(plan.start, day) + ' ' + ui.label(plan.start, day, true).split(' ')[1]
              }
              close={close}
            >
              <small>
                {current.length}{ui.t("곳")}{' '}
                {current.length > 0 && ' · ' + time(current[0].start) + ' – ' + time(summary(current).end)}
              </small>
              {current.map((v) => (
                <div className={s.removedRow} key={v.id}>
                  {time(v.start)}
                  <Photo place={v} />
                  <b>{v.name}</b>
                  <small>{ui.minutes(v.duration)}</small>
                </div>
              ))}
              <small>{removed.stop.name}{ui.t("을 뺐어요.")}</small>
              <button
                className={s.undoVisit}
                onClick={() => {
                  change(put(plan, removed.stop, removed.index));
                  jump(removed.stop.day);
                }}
              >
                {ui.t("실행 취소")}
              </button>
            </Sheet>
          )}
          {(screen === 'review' || screen === 'week') && (
            <Review
              plan={plan}
              day={day}
              review={screen === 'review'}
              close={close}
              open={(i) => {
                jump(i);
                if (!visits(plan, i).length) add(i);
              }}
              error={error}
              next={() => {
                if (screen === 'week') show('review');
                else if (savePlan(services, plan)) {
                  warn('');
                  show('saved');
                } else warn(ui.t('저장하지 못했어요. 브라우저 저장 공간을 확인하고 다시 시도해 주세요.'));
              }}
            />
          )}
          {screen === 'saved' && (
            <Saved
              plan={plan}
              close={close}
              library={library}
              diary={() => {
                read(plan);
                show('diary');
              }}
            />
          )}
          {screen === 'plans' && (
            <Library
              plans={plans}
              error={error}
              close={close}
              loginHref={loginHref}
              account={chooseAccount}
              create={createTrip}
              select={(p) => {
                change(p);
                jump(0);
              }}
              diary={(p) => {
                read(p);
                show('diary');
              }}
            >
              <AccountTrips create={createTrip} api={api} loginHref={loginHref} select={chooseAccount} />
            </Library>
          )}
          {screen === 'diary' && <Diary plan={journal} close={library} />}
          {screen === 'login' && pending && (
            <StartTrip
              api={api}
              plan={pending}
              loginHref={loginHref}
              close={close}
              back={() => show('new')}
              local={() => {
                change(pending);
                jump(0);
              }}
              account={(id) => {
                close();
                chooseAccount(id);
              }}
            />
          )}
          {(screen === 'history' || screen === 'oni') && (
            <Oni
              plan={plan}
              day={day}
              services={services}
              screen={screen}
              close={close}
              search={() => add(day)}
              apply={(next, i, message) => {
                change(next);
                revert({ plan, day, message });
                jump(i);
              }}
            />
          )}
          {screen === 'menu' && (
            <Sheet title={ui.t("여행 플래너")} close={close}>
              <button className={s.soft} onClick={createTrip}>
                {ui.t("새 여행 만들기")}
              </button>
              <button className={s.choice} onClick={() => show('routes')}>
                {ui.t("이 구간을 지나는 일정")}
              </button>
              <button className={s.choice} onClick={() => add(day)}>
                {ui.t("주변 장소")}
              </button>
              <button className={s.choice} onClick={() => show('colors')}>
                {ui.t("날짜별 경로 색상")}
              </button>
              <button
                className={s.choice}
                onClick={() => {
                  overlay(!allDays);
                  close();
                }}
              >
                {allDays ? ui.t('선택한 날짜만 보기') : ui.t('다음 날 경로 함께 보기')}
              </button>
              <button className={s.choice} onClick={() => show('days')}>
                {ui.t("날짜로 이동")}
              </button>
              <button className={s.choice} onClick={library}>
                {ui.t("내 플랜")}
              </button>
              <Link href="/map" className={s.soft}>
                {ui.t("지도마루 열기")}
              </Link>
            </Sheet>
          )}
          {screen === 'days' && <DayJump plan={plan} day={day} close={close} open={jump} />}
          {screen === 'team' && (
            <Sheet title={ui.t("함께 여행하는 사람")} close={close}>
              <Image src="/planner/oni_twin.png" width={180} height={180} alt="" style={{ alignSelf: 'center' }} />
              <button className={s.primary} onClick={createTrip}>
                {ui.t("공동 편집할 여행 만들기")}
              </button>
              <button className={s.choice} onClick={library}>
                {ui.t("내 플랜")}
              </button>
              <button className={s.choice} onClick={() => show('menu')}>
                {ui.t("여행 플래너 도구")}
              </button>
              <p>{ui.t("이 브라우저에 저장한 일정은 공동 편집할 수 없어요. 계획표를 PDF로 저장해 공유하세요.")}</p>
              <button className={s.soft + ' ' + s.outline} onClick={() => show('week')}>
                {ui.t("계획표 보기")}
              </button>
            </Sheet>
          )}
        </>
      )}
    </main>
  );
}
