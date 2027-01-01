import { usePlannerLocale } from './locale';
import Image from 'next/image';
import { useMemo, useState } from 'react';
import {
  useSchedule,
  useSelectedTrip,
  useTrips,
  useVisitDraft,
} from '@/features/planner/public/editor';
import type {
  PlannerActions as Planner,
  Trip,
  NewVisit,
  Page,
  Day,
} from '@/features/planner/application/planner';
import {
  TeamMemo,
  useVisitLock,
} from '@/features/travel-planner/collaboration/PlannerCollaboration';
import { fromAccount } from '../application/account';
import { time } from '../domain/plan';
import { Sheet, Icon } from './Parts';
import { AccountSchedule } from './AccountSchedule';
import { AccountSearch, CollaborationPanels, useAccountPanels } from './AccountPanels';
import { PlannerMap } from './PlannerMap';
import { OnlineMembers } from './OnlineMembers';
import { useChangedStops, useRosterNews } from './useLiveNews';
import s from './Planner.module.css';

type AccountProps = { api: Planner; loginHref: string };
type EditorProps = AccountProps & { exit: () => void };
type TripListProps = AccountProps & { select: (trip: Trip) => void; create: () => void };
export function AccountTrips(props: TripListProps) {
  const ui = usePlannerLocale();
  const [cursor, set] = useState<string>();
  const [attempt, retry] = useState(0);
  return (
    <section className={s.trips}>
      <h3>{ui.t("계정에 저장된 여행")}</h3>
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
  const ui = usePlannerLocale();
  const { result, error } = useTrips(api, cursor);
  return (
    <>
      {error ? (
        <div role="alert" className={s.tripsError}>
          <span>{ui.t(error)}</span>
          <a href={loginHref}>{ui.t("로그인")}</a>
          <button onClick={retry}>{ui.t("다시 시도")}</button>
        </div>
      ) : !result ? (
        <p role="status">{ui.t("여행 목록을 불러오고 있어요.")}</p>
      ) : (
        <>
          {!result.items.length && (
            <>
              <small>{ui.t("계정에 저장된 여행이 없어요.")}</small>
              <button className={s.primary} onClick={create}>
                {ui.t("첫 여행 만들기")}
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
          {result.nextCursor && <button onClick={() => more(result.nextCursor!)}>{ui.t("다음 여행")}</button>}
        </>
      )}
      {cursor && <button onClick={() => more()}>{ui.t("처음으로")}</button>}
    </>
  );
}
export function LinkedTrip({ api, planId, loginHref, exit }: EditorProps & { planId: string }) {
  const ui = usePlannerLocale();
  const { trip, error } = useSelectedTrip(api, planId);
  if (trip) return <AccountEditor api={api} trip={trip} loginHref={loginHref} exit={exit} />;
  return (
    <section className={s.accounts}>
      <h1>{ui.t("공유 여행")}</h1>
      {error ? (
        <p role="alert">
          {ui.t(error)} <a href={loginHref}>{ui.t("로그인")}</a>
        </p>
      ) : (
        <p role="status">{ui.t("공유 일정을 여는 중이에요.")}</p>
      )}
      <button onClick={exit}>{ui.t("내 플랜")}</button>
    </section>
  );
}
type Selected = { dayId: string; visit: NewVisit | Day['stops'][number] };
export function AccountEditor({ api, trip, loginHref, exit }: EditorProps & { trip: Trip }) {
  const ui = usePlannerLocale();
  const sync = useSchedule(api, trip);
  const { page, ready, error } = sync;
  // A short refresh after someone's edit is not a lost connection.
  const live = ready || (sync.link === 'connected' && !error);
  const news = useRosterNews(sync.roster);
  const changed = useChangedStops(page);
  const plan = useMemo(() => page && fromAccount(page), [page]);
  const [selected, select] = useState(0);
  const panels = useAccountPanels();
  const [hot, point] = useState<string>();
  const [collapsed, collapse] = useState(false);
  const [editing, edit] = useState<Selected>();
  const day = Math.min(selected, (plan?.days ?? 1) - 1);
  const current = page?.days[day];
  function choosePlace(visit: NewVisit) {
    if (!ready || !current) return;
    panels.closeSearch();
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
      <header className={s.accountHeader} data-collapsed={collapsed}>
        <button data-over-map onClick={exit}>
          <Icon name="back" />{ui.t("내 플랜")}
        </button>
        <small role="status" className={s.live} data-over-map data-live={live}>
          {ready ? ui.t('실시간 연결됨') : live ? ui.t('변경 반영 중') : ui.t('읽기 전용')}
        </small>
        {news && (
          <span key={news.id} role="status" className={s.news}>
            {news.text}
          </span>
        )}
        <OnlineMembers roster={sync.roster} disabled={!page} open={panels.openTeam} />
      </header>
      {sync.expired && (
        <Sheet variant="login" title={ui.t("편집 일시 중지")} close={exit}>
          <strong>{ui.t("편집 일시 중지")}</strong>
          <h2>{ui.t("다시 로그인해 주세요")}</h2>
          <p>{ui.t("마지막 변경은 아직 저장되지 않았어요.")}</p>
          <small>{ui.t("같은 계정으로 돌아오면 변경 내용을 확인해요.")}</small>
          <a className={s.primary} href={loginHref} target="_blank" rel="noopener">
            {ui.t("로그인하고 계속하기")}
          </a>
          <button className={s.backDate} onClick={sync.reconnect}>
            {ui.t("다시 연결")}
          </button>
        </Sheet>
      )}
      {error && !sync.expired && (
        <div role="alert" className={s.accounts}>
          {ui.t(error)} <button onClick={sync.reconnect}>{ui.t("다시 연결")}</button> <a href={loginHref}>{ui.t("로그인")}</a>
        </div>
      )}
      {!page && !error && <p role="status">{ui.t("여행 일정을 불러오고 있어요.")}</p>}
      {page && plan && current && (
        <>
          <div className={s.workspace} data-collapsed={collapsed}>
            <AccountSchedule
              plan={plan} page={page} day={day} ready={live} changed={changed} hot={hot} point={point} collapsed={collapsed}
              collapse={collapse} select={select} pick={pick} openSearch={panels.openSearch}
              exit={exit} refresh={sync.refresh}
              notice={!live && !error && <ConnectionNotice sync={sync} />}
            />
            <section className={s.map} aria-label={ui.t("여행 경로 지도")}>
              <PlannerMap
                cursors={api.cursors?.(trip)}
                plan={plan}
                day={day}
                onSelect={(v) => pick(v.id)}
                hot={hot}
                onHover={point}
              />
              <button className={s.oni} data-over-map aria-label={ui.t("온이와 대화하기")} onClick={panels.openChat}>
                <Image src="/planner/oni_map.png" width={84} height={84} alt="" />
              </button>
            </section>
          </div>
          <CollaborationPanels
            api={api} trip={trip} plan={plan} dayId={current.dayId} ready={ready}
            panels={panels} exit={exit} pick={pick}
            choose={visit => edit({ visit, dayId: current.dayId })}
            liveMembers={sync.roster?.members} refreshMembers={sync.refreshMembers}
          />
          {panels.adding && (
            <AccountSearch
              api={api} day={day} ready={ready} panels={panels} choosePlace={choosePlace}
              notice={!live && <ConnectionNotice sync={sync} />}
            />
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
  const ui = usePlannerLocale();
  const message = {
    connecting: ui.t('실시간 연결 중이에요.'),
    retrying: ui.t('연결이 끊겨 다시 연결하고 있어요.'),
    failed: ui.t('실시간 연결에 실패했어요.'),
    connected: ui.t('최신 일정을 확인하고 있어요.'),
  }[sync.link];
  return (
    <div className={s.accounts}>
      <small role="status">{message} {ui.t("연결이 완료되면 장소를 추가하고 일정을 수정할 수 있어요.")}</small>
      {(sync.link === 'failed' || sync.link === 'retrying' || sync.error) && (
        <button type="button" className={s.soft} onClick={sync.reconnect}>{ui.t("다시 연결")}</button>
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
  const ui = usePlannerLocale();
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
    <Sheet title={pending ? ui.t('저장 전 검토') : existing ? ui.t('방문 정보') : ui.t('일정에 담기')} close={dismiss}>
      <h3>{visit.name}</h3>
      {!sync.ready && <ConnectionNotice sync={sync} />}
      {existing && lock.notice && (
        <p role="status">
          {ui.t(lock.notice || '')} {locked && <button onClick={lock.retry}>{ui.t("다시 시도")}</button>}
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
          {ui.t(draft.error || '')}
          {draft.error.startsWith('로그인') && (
            <a href={loginHref} rel="noopener" target="_blank">
              {' '}
              {ui.t("다시 로그인해 주세요")}
            </a>
          )}
        </p>
      )}
      {(!day || changed) && !draft.uncertain ? (
        <p role="alert">{ui.t("다른 사용자가 방문 정보를 변경했어요. 닫은 뒤 다시 확인해 주세요.")}</p>
      ) : pending ? (
        <>
          {remove && <p>{ui.t("이 장소를 일정에서 뺄까요?")}</p>}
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
                    {v.arrivalMin === null ? ui.t('미정') : time(v.arrivalMin)} –{' '}
                    {v.departureMin === null ? ui.t('미정') : time(v.departureMin)}
                  </strong>
                </div>
              ))}
            </div>
          ))}
          {draft.uncertain ? (
            <p role="alert">{ui.t("저장 결과를 확인하지 못했어요. 같은 요청으로 다시 확인해 주세요.")}</p>
          ) : (
            <>
              {stale && <p role="alert">{ui.t("일정이나 편집 권한이 변경됐어요. 다시 미리 보세요.")}</p>}
              <button className={s.soft} disabled={draft.busy} onClick={draft.reset}>
                {ui.t("다시 편집")}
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
            {draft.busy ? ui.t('저장 중…') : draft.uncertain ? ui.t('같은 요청 재시도') : ui.t('저장 확정')}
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
            {ui.t("방문 시각")}
            <input disabled={blocked} type="time" value={start} onChange={(e) => arrival(e.target.value)} />
          </label>
          <label className={s.row}>
            {ui.t("머무는 시간 (분)")}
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
            {ui.t("예상 지출 (원)")}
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
              {ui.t("일정에서 빼기")}
              <input disabled={blocked} type="checkbox" checked={remove} onChange={(e) => deleting(e.target.checked)} />
            </label>
          ) : (
            <label className={s.row}>
              {ui.t("방문 메모")}
              <input disabled={blocked} maxLength={240} value={memo} onChange={(e) => note(e.target.value)} />
            </label>
          )}
          <button className={s.primary} disabled={blocked}>
            {draft.busy ? ui.t('확인 중…') : ui.t('미리 보기')}
          </button>
        </form>
      )}
    </Sheet>
  );
}
