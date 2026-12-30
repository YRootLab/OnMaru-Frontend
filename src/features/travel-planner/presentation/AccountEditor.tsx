import Image from 'next/image';
import { AccountChat } from './AccountChat';
import { useMemo, useState } from 'react';
import {
  useSchedule,
  useSelectedTrip,
  useTrips,
  useVisitDraft,
} from '@/features/planner/presentation/usePlanner';
import type {
  PlannerActions as Planner,
  Trip,
  NewVisit,
  Page,
  Day,
} from '@/features/planner/application/planner';
import {
  TeamMemo,
  PlannerCollaboration,
  useVisitLock,
} from '@/features/travel-planner/collaboration/PlannerCollaboration';
import { fromAccount } from '../application/account';
import { label, minutes, time, visits } from '../domain/plan';
import { Sheet, Photo, Icon } from './Parts';
import { CatalogResults } from './CatalogResults';
import { AccountReview } from './Review';
import { PlannerMap } from './PlannerMap';
import { OnlineMembers } from './OnlineMembers';
import s from './Planner.module.css';

type AccountProps = { api: Planner; loginHref: string };
type EditorProps = AccountProps & { exit: () => void };
type TripListProps = AccountProps & { select: (trip: Trip) => void; create: () => void };
export function AccountTrips(props: TripListProps) {
  const [cursor, set] = useState<string>();
  const [attempt, retry] = useState(0);
  return (
    <section className={s.accounts}>
      <h3>계정에 저장된 여행</h3>
      <TripList
        key={attempt + ':' + cursor}
        {...props}
        cursor={cursor}
        more={set}
        retry={() => retry(attempt + 1)}
      />
    </section>
  );
}
function TripList({
  api,
  loginHref,
  select,
  create,
  cursor,
  more,
  retry,
}: TripListProps & { cursor?: string; more: (cursor?: string) => void; retry: () => void }) {
  const { result, error } = useTrips(api, cursor);
  return (
    <>
      {error ? (
        <div role="alert">
          {error} <a href={loginHref}>로그인</a> <button onClick={retry}>다시 시도</button>
        </div>
      ) : !result ? (
        <p role="status">여행 목록을 불러오고 있어요.</p>
      ) : (
        <>
          {!result.items.length && (
            <>
              <small>계정에 저장된 여행이 없어요.</small>
              <button className={s.primary} onClick={create}>
                첫 여행 만들기
              </button>
            </>
          )}
          {result.items.map((trip) => (
            <button key={trip.planId} className={s.row} onClick={() => select(trip)}>
              <span>
                {trip.title}
                <small>
                  {trip.startDate} – {trip.endDate}
                </small>
              </span>
              <Icon name="right" />
            </button>
          ))}
          {result.nextCursor && <button onClick={() => more(result.nextCursor!)}>다음 여행</button>}
        </>
      )}
      {cursor && <button onClick={() => more()}>처음으로</button>}
    </>
  );
}
export function LinkedTrip({ api, planId, loginHref, exit }: EditorProps & { planId: string }) {
  const { trip, error } = useSelectedTrip(api, planId);
  if (trip) return <AccountEditor api={api} trip={trip} loginHref={loginHref} exit={exit} />;
  return (
    <section className={s.accounts}>
      <h1>공유 여행</h1>
      {error ? (
        <p role="alert">
          {error} <a href={loginHref}>로그인</a>
        </p>
      ) : (
        <p role="status">공유 일정을 여는 중이에요.</p>
      )}
      <button onClick={exit}>내 플랜</button>
    </section>
  );
}
type Selected = { dayId: string; visit: NewVisit | Day['stops'][number] };
export function AccountEditor({ api, trip, loginHref, exit }: EditorProps & { trip: Trip }) {
  const sync = useSchedule(api, trip);
  const { page, ready, error } = sync;
  const plan = useMemo(() => page && fromAccount(page), [page]);
  const [selected, select] = useState(0);
  const [chat, talk] = useState(false);
  const [team, toggle] = useState(false);
  const [adding, add] = useState(false);
  const [collapsed, collapse] = useState(false);
  const [query, search] = useState('');
  const [editing, edit] = useState<Selected>();
  const day = Math.min(selected, (plan?.days ?? 1) - 1);
  const current = page?.days[day];
  const items = plan ? visits(plan, day) : [];
  function choosePlace(visit: NewVisit) {
    if (!ready || !current) return;
    add(false);
    edit({ visit, dayId: current.dayId });
  }
  function pick(stopId: string) {
    const index = page?.days.findIndex((d) => d.stops.some((v) => v.stopId === stopId)) ?? -1;
    const target = page?.days[index];
    const visit = target?.stops.find((v) => v.stopId === stopId);
    if (visit && target) {
      select(index);
      edit({ visit, dayId: target.dayId });
    }
  }
  return (
    <>
      <header className={s.accountHeader}>
        <button onClick={exit}>
          <Icon name="back" />내 플랜
        </button>
        <small role="status">{ready ? '실시간 연결됨' : '읽기 전용'}</small>
        <OnlineMembers roster={sync.roster} disabled={!page} open={() => toggle(true)} />
      </header>
      {sync.expired && (
        <Sheet variant="login" title="편집 일시 중지" close={exit}>
          <strong>편집 일시 중지</strong>
          <h2>다시 로그인해 주세요</h2>
          <p>마지막 변경은 아직 저장되지 않았어요.</p>
          <small>같은 계정으로 돌아오면 변경 내용을 확인해요.</small>
          <a className={s.kakao} href={loginHref} target="_blank" rel="noopener">
            <span>
              <Icon name="kakao-login" />
            </span>
            카카오로 계속하기
          </a>
          <button className={s.backDate} onClick={sync.reconnect}>
            다시 연결
          </button>
        </Sheet>
      )}
      {error && !sync.expired && (
        <div role="alert" className={s.accounts}>
          {error} <button onClick={sync.reconnect}>다시 연결</button> <a href={loginHref}>로그인</a>
        </div>
      )}
      {!page && !error && <p role="status">여행 일정을 불러오고 있어요.</p>}
      {page && plan && current && (
        <>
          <div className={s.workspace} data-collapsed={collapsed}>
            <section className={s.panel}>
              <button
                className={s.handle}
                aria-label={collapsed ? '일정 펼치기' : '지도 넓게 보기'}
                onClick={() => collapse(!collapsed)}
              />
              <div className={s.title}>
                <h1>{plan.title}</h1>
                <AccountReview page={page} day={day} open={select} library={exit} refresh={sync.refresh} />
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
                {!ready && !error && <ConnectionNotice sync={sync} />}
                {items.map((stop, i) => {
                  const visit = current.stops[i];
                  const leg = current.legs?.find((l) => l.fromStopId === stop.id);
                  return (
                    <div key={stop.id}>
                      <div className={s.visit}>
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
                      {leg && (
                        <div className={s.leg}>
                          {stop.mode} {leg.travelMin == null ? '시간 미정' : minutes(leg.travelMin)}
                        </div>
                      )}
                    </div>
                  );
                })}
                {!items.length && <small>아직 방문 장소가 없어요.</small>}
                <button className={s.add} onClick={() => add(true)}>
                  {ready ? '＋ 장소 추가' : '장소 둘러보기'}
                </button>
                <small>계정 일정 · 버전 {page.meta.planRevision}</small>
              </div>
            </section>
            <section className={s.map} aria-label="여행 경로 지도">
              <PlannerMap
                cursors={api.cursors?.(trip)}
                plan={plan}
                day={day}
                onSelect={(v) => pick(v.id)}
              />
              <button className={s.oni} aria-label="온이와 대화하기" onClick={() => talk(true)}>
                <Image src="/planner/oni.png" width={84} height={84} alt="" />
              </button>
            </section>
          </div>
          {chat && (
            <AccountChat
              api={api}
              title={plan.title}
              readOnly={!ready}
              planId={trip.planId}
              dayId={current.dayId}
              close={() => talk(false)}
              choose={(visit) => {
                talk(false);
                edit({ visit, dayId: current.dayId });
              }}
            />
          )}
          {team && (
            <PlannerCollaboration
              liveMembers={sync.roster?.members}
              refreshMembers={sync.refreshMembers}
              exit={exit}
              roomId={trip.roomId}
              planId={trip.planId}
              plan={plan}
              close={() => toggle(false)}
              selectStop={(id) => {
                toggle(false);
                pick(id);
              }}
              find={() => {
                toggle(false);
                add(true);
              }}
            />
          )}
          {adding && (
            <Sheet title={ready ? day + 1 + '일차에 추가' : '장소 둘러보기'} close={() => add(false)}>
              {!ready && <ConnectionNotice sync={sync} />}
              <label className={s.search}>
                <Icon name="search" />
                <input
                  type="search"
                  maxLength={80}
                  placeholder="전국 지역, 한옥, 상호 검색"
                  value={query}
                  onChange={(e) => search(e.target.value)}
                />
              </label>
              {query.trim() ? (
                <CatalogResults
                  key={query.trim()}
                  api={api}
                  query={query.trim()}
                  readOnly={!ready}
                  choose={choosePlace}
                  createCustom={choosePlace}
                />
              ) : (
                <p>지역이나 장소 이름을 입력해 주세요.</p>
              )}
            </Sheet>
          )}
          {editing && (
            <EditVisit
              loginHref={loginHref}
              api={api}
              page={page}
              selected={editing}
              sync={sync}
              close={() => edit(undefined)}
            />
          )}
        </>
      )}
    </>
  );
}

function ConnectionNotice({ sync }: { sync: ReturnType<typeof useSchedule> }) {
  const message = {
    connecting: '실시간 연결 중이에요.',
    retrying: '연결이 끊겨 다시 연결하고 있어요.',
    failed: '실시간 연결에 실패했어요.',
    connected: '최신 일정을 확인하고 있어요.',
  }[sync.link];
  return (
    <div className={s.accounts}>
      <small role="status">{message} 연결이 완료되면 장소를 추가하고 일정을 수정할 수 있어요.</small>
      {(sync.link === 'failed' || sync.link === 'retrying' || sync.error) && (
        <button type="button" className={s.soft} onClick={sync.reconnect}>다시 연결</button>
      )}
    </div>
  );
}

function EditVisit({
  loginHref,
  api,
  page,
  selected,
  sync,
  close,
}: {
  api: Planner;
  loginHref: string;
  page: Page;
  selected: Selected;
  sync: ReturnType<typeof useSchedule>;
  close: () => void;
}) {
  const { visit, dayId } = selected;
  const existing = 'stopId' in visit ? visit : undefined;
  const day = page.days.find((d) => d.dayId === dayId);
  const current = day?.stops.find((v) => v.stopId === existing?.stopId);
  const changed = !!existing && existing.stopVersion !== current?.stopVersion;
  const lock = useVisitLock(existing ? page.meta.planId : undefined, sync.sessionId, existing?.stopId);
  const draft = useVisitDraft(api, page.meta.planId, sync.refresh);
  const pending = draft.pending;
  const [stay, duration] = useState(String(existing?.stayMin ?? 30));
  const [start, arrival] = useState(existing?.fixedStartMin == null ? '' : time(existing.fixedStartMin));
  const [cost, expense] = useState(existing?.costKrw?.toString() ?? '');
  const [memo, note] = useState('');
  const [remove, deleting] = useState(false);
  const stale =
    pending &&
    (pending.command.baseRevision !== page.meta.planRevision ||
      (!!existing &&
        !lock.leaseProofs.some((proof) => proof.leaseId === pending.command.leaseProofs[0]?.leaseId)));
  const locked = !!existing && !lock.editable;
  const blocked = draft.busy || !sync.ready || locked;
  const dismiss = () => {
    if (!draft.busy && !draft.uncertain) close();
  };
  return (
    <Sheet title={pending ? '저장 전 검토' : existing ? '방문 정보' : '일정에 담기'} close={dismiss}>
      <h3>{visit.name}</h3>
      {!sync.ready && <ConnectionNotice sync={sync} />}
      {existing && lock.notice && (
        <p role="status">
          {lock.notice} {locked && <button onClick={lock.retry}>다시 시도</button>}
        </p>
      )}
      {existing && !pending && (
        <TeamMemo
          planId={page.meta.planId}
          stop={current ?? existing}
          proof={sync.ready ? lock.leaseProofs[0] : undefined}
          refresh={sync.refresh}
        />
      )}
      {draft.error && (
        <p role="alert">
          {draft.error}
          {draft.error.startsWith('로그인') && (
            <a href={loginHref} rel="noopener" target="_blank">
              {' '}
              다시 로그인해 주세요
            </a>
          )}
        </p>
      )}
      {(!day || changed) && !draft.uncertain ? (
        <p role="alert">다른 사용자가 방문 정보를 변경했어요. 닫은 뒤 다시 확인해 주세요.</p>
      ) : pending ? (
        <>
          {remove && <p>이 장소를 일정에서 뺄까요?</p>}
          {pending.preview.days.map((d) => (
            <div key={d.dayId}>
              {d.visits.map((v) => (
                <div key={v.visitKey} className={s.row}>
                  <span>
                    {page.days
                      .find((entry) => entry.dayId === d.dayId)
                      ?.stops.find((stop) => stop.stopId === v.visitKey)?.name ?? pending.placeName}
                  </span>
                  <strong>
                    {v.arrivalMin === null ? '미정' : time(v.arrivalMin)} –{' '}
                    {v.departureMin === null ? '미정' : time(v.departureMin)}
                  </strong>
                </div>
              ))}
            </div>
          ))}
          {draft.uncertain ? (
            <p role="alert">저장 결과를 확인하지 못했어요. 같은 요청으로 다시 확인해 주세요.</p>
          ) : (
            <>
              {stale && <p role="alert">일정이나 편집 권한이 변경됐어요. 다시 미리 보세요.</p>}
              <button className={s.soft} disabled={draft.busy} onClick={draft.reset}>
                다시 편집
              </button>
            </>
          )}
          <button
            className={s.primary}
            disabled={blocked || (!draft.uncertain && stale)}
            onClick={async () => {
              if (await draft.save()) close();
            }}
          >
            {draft.busy ? '저장 중…' : draft.uncertain ? '같은 요청 재시도' : '저장 확정'}
          </button>
        </>
      ) : (
        <form
          className={s.form}
          onSubmit={(e) => {
            e.preventDefault();
            if (blocked || !day) return;
            const [h, m] = start.split(':').map(Number);
            void draft.preview(
              page,
              day,
              visit,
              {
                stayMin: +stay,
                fixedStartMin: start ? h * 60 + m : null,
                costKrw: cost ? +cost : null,
                memo: memo.trim() || null,
              },
              lock.leaseProofs,
              remove,
            );
          }}
        >
          <p>{day?.date}</p>

          <label className={s.row}>
            방문 시각
            <input disabled={blocked} type="time" value={start} onChange={(e) => arrival(e.target.value)} />
          </label>
          <label className={s.row}>
            머무는 시간 (분)
            <input
              type="number"
              disabled={blocked}
              min={1}
              max={1440}
              required
              value={stay}
              onChange={(e) => duration(e.target.value)}
            />
          </label>
          <label className={s.row}>
            예상 지출 (원)
            <input
              type="number"
              disabled={blocked}
              min={0}
              max={999999999}
              value={cost}
              onChange={(e) => expense(e.target.value)}
            />
          </label>
          {existing ? (
            <label className={s.row}>
              일정에서 빼기
              <input disabled={blocked} type="checkbox" checked={remove} onChange={(e) => deleting(e.target.checked)} />
            </label>
          ) : (
            <label className={s.row}>
              방문 메모
              <input disabled={blocked} maxLength={240} value={memo} onChange={(e) => note(e.target.value)} />
            </label>
          )}
          <button className={s.primary} disabled={blocked}>
            {draft.busy ? '확인 중…' : '미리 보기'}
          </button>
        </form>
      )}
    </Sheet>
  );
}
