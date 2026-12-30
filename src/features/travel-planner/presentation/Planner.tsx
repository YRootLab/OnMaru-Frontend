'use client';
import Image from 'next/image';
import { useState, useRef, type CSSProperties } from 'react';
import { Link } from '@/i18n/navigation';
import { lightTheme } from '@/design-system/tokens';
import {
  blank,
  conflicts,
  dayColor,
  label,
  minutes,
  put,
  reorder,
  summary,
  time,
  visits,
  type Plan,
  type Stop,
  type Place,
} from '../domain/plan';
import { savePlan, type PlannerServices } from '../application/planner';
import { Sheet, Photo, Icon, transport, modes } from './Parts';
import { DayJump, Dates } from './Dates';
import { Review, Diary, Library, Saved } from './Review';
import { Add, VisitForm, Travel, VisitDetail, VisitRemoval } from './Visits';
import type { PlannerActions as PlannerApi, Trip } from '@/features/planner/application/planner';
import { PlannerMap } from './PlannerMap';
import { AccountTrips, AccountEditor, LinkedTrip } from './AccountEditor';
import { Course } from './Course';
import { Oni } from './Oni';
import { StartTrip } from './StartTrip';
import s from './Planner.module.css';

type Screen =
  | 'dates'
  | 'routes'
  | 'oni'
  | 'nearby'
  | 'place'
  | 'menu'
  | 'exclude'
  | 'excluded'
  | 'removed'
  | 'history'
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
  catalog,
  services,
  api,
  loginHref,
  planId,
  resume,
  newTrip,
}: {
  initial: Plan;
  catalog: Place[];
  services: PlannerServices;
  api: PlannerApi;
  loginHref: string;
  planId?: string;
  resume?: Plan;
  newTrip?: boolean;
}) {
  const [account, chooseAccount] = useState<Trip | string | undefined>(planId);
  const [plan, update] = useState(initial);
  const [day, select] = useState(0);
  const [screen, show] = useState<Screen>(resume ? 'login' : newTrip ? 'new' : null);
  const [collapsed, collapse] = useState(false);
  const [title, rename] = useState<string>();
  const [stop, focus] = useState<Stop>();
  const [insert, position] = useState<number>();
  const [removed, undo] = useState<{ stop: Stop; index: number }>();
  const [pending, setPending] = useState<Plan | undefined>(resume);
  const [heat, setHeat] = useState(false);
  const [live, setLive] = useState(false);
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
      warn('하루 안에 방문을 마칠 수 없어요. 시간을 조정해 주세요.');
      return;
    }
    change(next);
    revert({
      plan,
      day: v.day,
      message:
        v.day === i ? v.name + ' 방문 순서를 바꿨어요' : v.name + ' · ' + (i + 1) + '일차로 옮겼어요',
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
  function switchMap() {
    setLive(!live);
    setHeat(false);
    close();
  }
  function library() {
    try {
      load(services.list());
      warn('');
    } catch {
      warn('이 브라우저의 저장 목록을 열 수 없어요.');
    }
    show('plans');
  }
  function save(v: Stop) {
    change(put(plan, v, editing || v.day !== day ? undefined : insert));
    jump(v.day);
  }
  const sample = plan.id === initial.id;
  const illustrated = sample && !live && current.every((v) => v.point);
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
  const layers = allDays ? [day + 1, day] : [day];
  const exitAccount = () => {
    if (planId) {
      const url = new URL(window.location.href);
      url.searchParams.delete('planId');
      window.history.replaceState(window.history.state, '', url);
    }
    chooseAccount(undefined);
    library();
  };
  return (
    <main
      className={s.root}
      style={
        { '--lift': lightTheme.shadow.lg, '--card': lightTheme.shadow.ring.cardElevated } as CSSProperties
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
          <header className={s.header}>
            <Link href="/" aria-label="온마루 홈">
              <Image src="/planner/logo.png" width={54} height={54} alt="" />
              <b>온마루</b>
            </Link>
            <button onClick={() => show('menu')}>여행 플래너</button>
            <button onClick={library}>내 플랜</button>
            <button className={s.people} aria-label="함께 여행하는 사람" onClick={() => show('team')}>
              <span>나</span>
              {plan.id === initial.id && (
                <>
                  <span>서</span>
                  <span>민</span>
                </>
              )}
            </button>
            <button className={s.primary} onClick={() => show('review')}>
              <span>일정 </span>저장
            </button>
          </header>
          <div className={s.workspace} data-collapsed={collapsed}>
            <section className={s.panel}>
              <button
                className={s.handle}
                aria-label={collapsed ? '일정 펼치기' : '지도 넓게 보기'}
                onClick={() => collapse(!collapsed)}
              />
              {collapsed && (
                <button className={s.mini} onClick={() => collapse(false)}>
                  {plan.title}
                  <small>
                    {label(plan.start, 0, true).split(' ')[0]} –{' '}
                    {label(plan.start, plan.days - 1, true).split(' ')[0]}
                  </small>
                </button>
              )}
              <div className={s.title}>
                {title === undefined ? (
                  <h1>
                    <button onClick={() => rename(plan.title)}>{plan.title}</button>
                  </h1>
                ) : (
                  <input
                    autoFocus
                    aria-label="여행 제목"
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
                )}
                <button onClick={() => show('week')}>계획표</button>
              </div>
              <button className={s.dates} onClick={() => show('dates')}>
                <strong>출발</strong>
                {label(plan.start, 0, true)}
                <Icon name="arrow" />
                <strong>도착</strong>
                {label(plan.start, plan.days - 1, true)}
                <Icon name="down" />
                <small>{plan.days}일</small>
              </button>
              <div className={s.strip} key={Math.floor(day / 7)}>
                {days.map((i) => {
                  const [date, weekday] = label(plan.start, i, true).split(' ');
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
                      aria-label={i + 1 + '일차'}
                      aria-pressed={day === i}
                      onClick={() => (i === day ? show('colors') : jump(i))}
                    >
                      <small>{weekday}</small>
                      {date.split('.')[1]}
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
                          {preview.category}　·　{minutes(preview.duration)}
                        </small>
                      </span>
                    </button>
                    <button onClick={() => jump(preview.day)}>
                      {time(preview.start)}
                      <small>{time(preview.start + preview.duration)}</small>
                    </button>
                    <button aria-label="이동 취소" onClick={() => jump(preview.day)}>
                      <Icon name="grip" />
                    </button>
                  </div>
                )}
                {!plan.stops.length && (
                  <div className={s.emptyDay}>
                    <h2>{day === 0 ? '첫날' : day + 1 + '일차'}, 어디부터 갈까요?</h2>
                    <p>한옥이나 식당을 찾거나 지도에서 직접 골라요.</p>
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
                          {i + 1}일차　<small>{label(plan.start, i, true)}</small>
                        </button>
                      )}
                      {items.map((v, index) => (
                        <div key={v.id}>
                          <div
                            className={s.visit}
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
                                  {overlap.has(v.id) ? '시간 겹침 · ' : ''}
                                  {v.category} · {minutes(v.duration)}
                                  {v.cost > 0 && (
                                    <b className={s.cost}>{v.cost.toLocaleString('ko-KR')}원</b>
                                  )}
                                </small>
                              </span>
                            </button>
                            <button onClick={() => open(v, 'form')}>
                              {time(v.start)}
                              <small>{time(v.start + v.duration)}</small>
                            </button>
                            <button
                              draggable
                              aria-label={v.name + ' 순서 변경'}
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
                              {v.mode} {minutes(v.travel)}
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
                              ? '여기에 놓기　·　' +
                                (items.length
                                  ? items.at(-1)?.name +
                                    ' 다음 ' +
                                    time(stats.end + (items.at(-1)?.travel ?? 0))
                                  : '첫 장소')
                              : items[items.indexOf(preview) + 1]?.name + ' 아래로 이동'}
                          </button>
                          <button onClick={() => jump(preview.day)}>{other ? '이동 취소' : '취소'}</button>
                          {other && <button onClick={() => open(preview, 'delete')}>일정에서 빼기</button>}
                        </div>
                      ) : (
                        <button className={s.add} onClick={() => add(i)}>
                          ＋ 장소 추가
                        </button>
                      )}
                      {!plan.stops.length && <small>나중에 내 플랜에서 이어서 편집할 수 있어요.</small>}
                      {i === day && (
                        <>
                          {' '}
                          {last && (
                            <div role="status" className={s.toast}>
                              {last.message} <button onClick={restore}>실행 취소</button>
                            </div>
                          )}
                          {removed && !screen && (
                            <div role="status" className={s.toast}>
                              {removed.stop.name}을 뺐어요.{' '}
                              <button
                                onClick={() => {
                                  change(put(plan, removed.stop, removed.index));
                                  jump(removed.stop.day);
                                }}
                              >
                                실행 취소
                              </button>
                            </div>
                          )}
                        </>
                      )}
                      {!!items.length && (
                        <div className={s.summary}>
                          {time(items[0].start)} 출발　—　{time(stats.end)} 종료
                          <small>
                            {items.length}곳 방문　·　
                            {items.slice(0, -1).every((v) => v.mode === '도보') ? '걷는' : '이동'} 시간{' '}
                            {minutes(stats.travel)}
                          </small>
                        </div>
                      )}
                    </section>
                  );
                })}
              </div>
            </section>
            <section className={s.map} aria-label="여행 경로 지도">
              {!illustrated ? (
                <PlannerMap plan={plan} day={day} showNext={allDays} onSelect={(v) => open(v, 'detail')} />
              ) : (
                layers.map((i) => {
                  const items = visits(plan, i);
                  return (
                    <div key={i} className={s.layer} data-muted={i !== day} data-day={i}>
                      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
                        {items.map((v, k) => {
                          const prev = items[k - 1]?.point;
                          return prev && v.point ? (
                            <line
                              key={v.id}
                              x1={prev[0]}
                              y1={prev[1]}
                              x2={v.point[0]}
                              y2={v.point[1]}
                              stroke={dayColor(plan, i)}
                              strokeWidth="1.6"
                              style={{ pointerEvents: 'stroke', cursor: 'pointer' }}
                              onClick={() => show('routes')}
                              vectorEffect="non-scaling-stroke"
                              strokeDasharray={i === day && i !== 1 ? undefined : '4 5'}
                            />
                          ) : null;
                        })}
                      </svg>
                      {items.map(
                        (v, k) =>
                          v.point && (
                            <button
                              key={v.id}
                              className={s.pin}
                              style={{
                                left: v.point[0] + '%',
                                top: v.point[1] + '%',
                                background:
                                  i === 2
                                    ? ['#d4df7b', '#ffd38b'][k % 2]
                                    : ['#ffd38b', '#87dbc5', '#ffac97', '#b8b6fc', '#9cd7ff'][
                                        (k + (i === 1 ? 3 : 0)) % 5
                                      ],
                              }}
                              onClick={() => open(v, 'detail')}
                            >
                              {k + 1}
                              <b data-left={v.point[0] < 40 || v.point[0] > 80}>{v.name}</b>
                            </button>
                          ),
                      )}
                    </div>
                  );
                })
              )}
              {illustrated && day === 0 && (
                <div className={s.pointer}>
                  <Icon name="cursor" />
                  <span>서연</span>
                </div>
              )}
              {heat && illustrated && (
                <div className={s.heat}>
                  <button onClick={() => setHeat(false)}>지도를 축소하면 주변 온기가 더 잘 보여요</button>
                  <button onClick={() => setHeat(false)}>온기 끄기</button>
                </div>
              )}
              <button
                className={s.tools}
                aria-expanded={screen === 'tools'}
                aria-label="지도 도구"
                onClick={() => (screen === 'tools' ? close() : show('tools'))}
              >
                <Icon name={screen === 'tools' ? 'close' : 'layers'} />
              </button>
              <button className={s.oni} onClick={() => show('oni')} aria-label="온이와 대화하기">
                <Image src="/planner/oni.png" width={84} height={84} alt="" />
              </button>
              {screen === 'tools' && (
                <div className={s.toolbox}>
                  {illustrated ? (
                    <button
                      onClick={() => {
                        setHeat(!heat);
                        close();
                      }}
                    >
                      <Icon name="flame" />
                      {heat ? '온기 끄기' : '온기 보기'}
                    </button>
                  ) : (
                    <Link href="/map">
                      <Icon name="flame" />
                      지도마루 열기
                    </Link>
                  )}
                  <button onClick={() => (illustrated ? show('nearby') : add(day))}>
                    <Icon name="pin-near" />
                    주변 장소
                  </button>
                  <button onClick={() => add(day)}>
                    <Icon name="tool-search" />
                    관광지 검색
                  </button>
                  {sample && (
                    <button onClick={switchMap}>
                      <Icon name="location" />
                      {live ? '예시 지도' : '실시간 지도'}
                    </button>
                  )}
                </div>
              )}
              {screen === 'nearby' && (
                <div className={s.near}>
                  <button aria-label="닫기" onClick={close}>
                    <Icon name="close" />
                  </button>
                  <strong>지도마루　/　주변 장소</strong>
                  <h3>자만벽화마을</h3>
                  <small>전주 한옥마을 인근　·　골목 산책</small>
                  <button className={s.primary} onClick={() => show('place')}>
                    이 플랜에 담기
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
          {(screen === 'dates' || screen === 'new') && (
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
                  show('week');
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
              catalog={catalog}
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
            <Sheet variant="compact" title={stop.name + '를 뺄까요?'} close={close}>
              <small>
                {visits(plan, stop.day)
                  .filter((v) => v !== stop)
                  .map((v) => v.name)
                  .join(' · ')}
                {visits(plan, stop.day).length > 1 ? '만 남아요.' : '방문 장소가 남지 않아요.'}
              </small>
              <div className={s.excludeActions}>
                <button className={s.soft} onClick={() => show('move')}>
                  취소
                </button>
                <button
                  className={s.primary}
                  onClick={() => {
                    remove(stop);
                    show('excluded');
                  }}
                >
                  {stop.name} 제외
                </button>
              </div>
            </Sheet>
          )}
          {screen === 'excluded' && removed && (
            <Sheet variant="compact" title={removed.stop.name + '를 뺐어요'} close={close}>
              <small>실행 취소로 일정을 복원할 수 있어요.</small>
              <div className={s.excludeActions}>
                <button
                  className={s.soft}
                  onClick={() => {
                    change(put(plan, removed.stop, removed.index));
                    jump(removed.stop.day);
                  }}
                >
                  되돌리기
                </button>
                <button className={s.primary} onClick={close}>
                  확인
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
                day +
                1 +
                '일차　' +
                label(plan.start, day) +
                ' ' +
                label(plan.start, day, true).split(' ')[1]
              }
              close={close}
            >
              <small>
                {current.length}곳{' '}
                {current.length > 0 && ' · ' + time(current[0].start) + ' – ' + time(summary(current).end)}
              </small>
              {current.map((v) => (
                <div className={s.removedRow} key={v.id}>
                  {time(v.start)}
                  <Photo place={v} />
                  <b>{v.name}</b>
                  <small>{minutes(v.duration)}</small>
                </div>
              ))}
              <small>{removed.stop.name}을 뺐어요.</small>
              <button
                className={s.undoVisit}
                onClick={() => {
                  change(put(plan, removed.stop, removed.index));
                  jump(removed.stop.day);
                }}
              >
                실행 취소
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
                } else warn('저장하지 못했어요. 브라우저 저장 공간을 확인하고 다시 시도해 주세요.');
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
          {(screen === 'history' || screen === 'oni' || screen === 'place') && (
            <Oni
              plan={plan}
              day={day}
              catalog={catalog}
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
            <Sheet title="여행 플래너" close={close}>
              <button className={s.soft} onClick={createTrip}>
                새 여행 만들기
              </button>
              <button className={s.choice} onClick={() => show('routes')}>
                이 구간을 지나는 일정
              </button>
              {sample && (
                <button className={s.choice} onClick={switchMap}>
                  {live ? '예시 지도' : '실시간 지도'}
                </button>
              )}
              <button className={s.choice} onClick={() => add(day)}>
                주변 장소
              </button>
              <button className={s.choice} onClick={() => show('colors')}>
                날짜별 경로 색상
              </button>
              <button
                className={s.choice}
                onClick={() => {
                  overlay(!allDays);
                  close();
                }}
              >
                {allDays ? '선택한 날짜만 보기' : '다음 날 경로 함께 보기'}
              </button>
              <button className={s.choice} onClick={() => show('days')}>
                날짜로 이동
              </button>
              <button className={s.choice} onClick={library}>
                내 플랜
              </button>
              <Link href="/map" className={s.soft}>
                지도마루 열기
              </Link>
            </Sheet>
          )}
          {screen === 'days' && <DayJump plan={plan} day={day} close={close} open={jump} />}
          {screen === 'team' && (
            <Sheet title="함께 여행하는 사람" close={close}>
              <div className={s.choice}>나 · 여행을 만든 사람</div>
              <button className={s.choice} onClick={library}>
                내 플랜
              </button>
              <button className={s.choice} onClick={() => show('menu')}>
                여행 플래너 도구
              </button>
              {plan.id === initial.id && <div className={s.choice}>서연 · 지민 (예시 동행)</div>}
              <p>이 브라우저에 저장한 일정은 공동 편집할 수 없어요. 계획표를 PDF로 저장해 공유하세요.</p>
              <button className={s.primary} onClick={() => show('week')}>
                계획표 보기
              </button>
            </Sheet>
          )}
        </>
      )}
    </main>
  );
}
