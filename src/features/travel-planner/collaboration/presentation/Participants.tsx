import { usePlannerLocale } from '../../presentation/locale';
import { useEffect, useState } from 'react';
import { useLocale } from 'next-intl';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Panel, Thumb } from '../../presentation/VisitPanel';
import { Icon } from '../../presentation/Parts';
import type { Plan } from '../../domain/plan';
import { minutes } from '../../domain/plan';
import users from '../../presentation/visit-assets/users.svg';
import lock from '../../presentation/visit-assets/lock.svg';
import mapIcon from '../../presentation/visit-assets/map.svg';
import undo from '../../presentation/visit-assets/undo.svg';
import type { Change, Collaboration, Invitation, Member, Lease, Management } from '../application/contracts';
import s from './controls.module.css';
import v from '../../presentation/Visits.module.css';

export type TeamProps = {
  liveMembers?: readonly Member[];
  refreshMembers?: () => void;
  roomId: string;
  planId: string;
  plan?: Plan;
  close?: () => void;
  exit?: () => void;
  find?: () => void;
  selectStop?: (id: string) => void;
};
type Screen = 'people' | 'invite' | 'copied' | 'locked' | 'available' | 'changes' | 'manage';
const heights = {
  people: 500,
  invite: 410,
  copied: 270,
  locked: 374,
  available: 294,
  changes: 457,
  manage: 420,
};
const actions = {
  transfer: '방장 이관',
  remove: '동행 내보내기',
  leave: '여행에서 나가기',
  close: '공동 여행 닫기',
};
function useParticipants(
  api: Collaboration,
  room: string,
  plan: string,
  locale: string,
  refreshMembers?: () => void,
) {
  const ui = usePlannerLocale();
  const [panel, show] = useState<Screen>('people');
  const [members, setMembers] = useState<Member[]>([]);
  const [owner, setOwner] = useState(false);
  const [leases, setLeases] = useState<Lease[]>([]);
  const [selected, select] = useState<Lease>();
  const [invite, setInvite] = useState<Invitation>();
  const [earlier, setEarlier] = useState<Pick<Invitation, 'id' | 'expiresAt'>[]>([]);
  const [changes, setChanges] = useState<Change[]>([]);
  const [more, setMore] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [confirmation, ask] = useState<Management>();
  function go(p: Screen) {
    if (p === 'invite') setEarlier((api.issued?.(room) ?? []).filter((item) => item.id !== invite?.id));
    show(p);
    setMessage('');
    ask(undefined);
  }
  async function run(action: () => Promise<void>, error: string) {
    if (busy) return;
    setBusy(true);
    setMessage('');
    try {
      await action();
    } catch {
      setMessage(error);
    } finally {
      setBusy(false);
    }
  }
  async function load() {
    const [people, active] = await Promise.all([api.members(room), api.list(plan)]);
    setMembers(people.members);
    setOwner(people.owner);
    setLeases(active);
    return active;
  }
  function open() {
    go('people');
    setMembers([]);
    void run(loadPeople, '참여자를 불러오지 못했어요. 다시 시도해 주세요.');
  }
  async function loadPeople() {
    await load();
  }
  useEffect(() => {
    let current = true;
    queueMicrotask(() => {
      if (!current) return;
      setBusy(true);
      Promise.all([api.members(room), api.list(plan)])
        .then(([people, active]) => {
          if (!current) return;
          setMembers(people.members);
          setOwner(people.owner);
          setLeases(active);
        })
        .catch(() => {
          if (current) setMessage(ui.t('참여자를 불러오지 못했어요. 다시 시도해 주세요.'));
        })
        .finally(() => {
          if (current) setBusy(false);
        });
    });
    return () => {
      current = false;
    };
  }, [api, room, plan]);
  function check() {
    void run(async () => {
      const active = await load();
      const held = active.find((l) => l.stopId === selected?.stopId);
      if (held) {
        select(held);
        setMessage(ui.t('아직 편집 중이에요.'));
      } else go('available');
    }, '편집 상태를 확인하지 못했어요.');
  }
  function history(next = false) {
    go('changes');
    if (!next) setChanges([]);
    const previous = next ? changes : [];
    void run(async () => {
      const page = await api.changes(plan, previous.at(-1)?.revision ?? 0);
      setChanges([...previous, ...page.items]);
      setMore(page.hasMore);
    }, '변경 기록을 불러오지 못했어요.');
  }
  function copy() {
    void run(async () => {
      const active = invite && Date.parse(invite.expiresAt) > Date.now() ? invite : await api.invite(room);
      setInvite(active);
      const url = new URL('/' + locale + '/planner/invite', window.location.origin);
      url.hash = new URLSearchParams({ invite: active.token }).toString();
      try {
        await navigator.clipboard.writeText(url.href);
        show('copied');
      } catch {
        setMessage(ui.t('복사할 수 없어요. 클립보드 권한을 확인하고 다시 시도해 주세요.'));
      }
    }, '초대 링크를 만들지 못했어요.');
  }
  function revoke(id: string) {
    void run(async () => {
      await api.revoke(room, id);
      if (invite?.id === id) setInvite(undefined);
      setEarlier((items) => items.filter((item) => item.id !== id));
      setMessage(ui.t('초대 링크를 해제했어요.'));
    }, '링크 해제를 확인하지 못했어요.');
  }
  function manage(exit?: () => void) {
    if (!confirmation) return;
    void run(async () => {
      await api.manage(room, confirmation);
      ask(undefined);
      if (confirmation.type === 'close' || confirmation.type === 'leave') {
        exit?.();
        return;
      }
      refreshMembers?.();
      await load();
      go('people');
    }, '변경 여부를 확인할 수 없어요. 참여자를 다시 조회해 주세요.');
  }
  return {
    panel,
    members,
    owner,
    leases,
    selected,
    invite,
    earlier,
    changes,
    more,
    busy,
    message,
    confirmation,
    open,
    history,
    copy,
    revoke,
    go,
    check,
    ask,
    manage,
    inspect: (lease: Lease) => {
      select(lease);
      go('locked');
    },
  };
}
export function Participants({
  api,
  liveMembers,
  refreshMembers,
  roomId,
  planId,
  plan,
  close,
  exit,
  find,
  selectStop,
}: TeamProps & { api: Collaboration }) {
  const ui = usePlannerLocale();
  const locale = useLocale();
  const router = useRouter();
  const state = useParticipants(api, roomId, planId, locale, refreshMembers);
  const c = { ...state, members: liveMembers ?? state.members };
  const selected = c.selected;
  const stop = plan?.stops.find((p) => p.id === selected?.stopId);
  const name = c.members.find((m) => m.memberId === selected?.holderId)?.displayName || ui.t('동행자');
  const titles = {
    people: ui.t('함께 여행하는 사람'),
    invite: ui.t('친구와 함께 계획하기'),
    copied: ui.t('초대 링크를 복사했어요.'),
    locked: name + ui.t('님이 편집 중이에요'),
    available: ui.t('이제 수정할 수 있어요'),
    changes: ui.t('변경 기록'),
    manage: ui.t('참여자 관리'),
  };
  const body = (
    <div className={s.content} aria-busy={c.busy}>
      {c.panel === 'copied' && (
        <>
          {!close && <strong>{ui.t("초대 링크를 복사했어요.")}</strong>}
          <p role="status">{ui.t("공동 편집 일정으로 바로 이동할까요?")}</p>
          <div className={v.actions}>
            <button className={v.soft} onClick={() => c.go('invite')}>
              {ui.t("나중에")}
            </button>
            <button
              className={v.primary}
              onClick={() => {
                close?.();
                router.replace('/' + locale + '/planner?planId=' + encodeURIComponent(planId));
              }}
            >
              {ui.t("바로 이동")}
            </button>
          </div>
        </>
      )}
      {c.panel === 'people' && (
        <>
          {!liveMembers ? (
            <p role="status">{ui.t("실시간 접속 상태를 확인할 수 없어요.")}</p>
          ) : c.members.length > 0 && (
            <p>{ui.t("지금")} {c.members.filter((m) => m.online).length}{ui.t("명이 이 일정을 보고 있어요.")}</p>
          )}
          {c.members.map((m) => {
            const lease = c.leases.find((l) => l.holderId === m.memberId);
            const visit = plan?.stops.find((p) => p.id === lease?.stopId);
            const owner = m.role === 'OWNER';
            return (
              <button
                key={m.memberId}
                className={s.row}
                data-tone={lease ? 'purple' : owner ? 'green' : 'blue'}
                onClick={() => (lease ? c.inspect(lease) : c.go('manage'))}
              >
                <i>
                  <Image
                    alt=""
                    unoptimized
                    src={lease ? lock : owner ? users : mapIcon}
                    width={22}
                    height={22}
                  />
                </i>
                <span>
                  {m.displayName || ui.t('동행자')}
                  <small>
                    {owner && ui.t('여행을 만든 사람 · ')}
                    {lease
                      ? (visit?.name || ui.t('방문')) + ui.t(' 편집 중')
                      : !liveMembers
                        ? ui.t('접속 상태 미확인')
                        : m.online ? ui.t('접속 중') : ui.t('오프라인')}
                  </small>
                </span>
                {lease && <Icon name="right" />}
              </button>
            );
          })}
          {c.message ? (
            <button onClick={c.open}>{ui.t("다시 시도")}</button>
          ) : (
            <button
              className={s.manage}
              disabled={c.busy || !c.members.length}
              onClick={() => c.go('manage')}
            >
              {ui.t("참여자 관리")}
            </button>
          )}
          <div className={v.actions}>
            <button className={v.soft} disabled={c.busy || !c.members.length} onClick={() => c.history()}>
              {ui.t("변경 기록")}
            </button>
            <button
              className={v.primary}
              disabled={c.busy || !c.members.length}
              onClick={() => c.go('invite')}
            >
              {ui.t("친구 초대")}
            </button>
          </div>
        </>
      )}
      {c.panel === 'invite' && (
        <>
          <p>{ui.t("로그인하고 참여한 친구만 함께 수정할 수 있어요.")}</p>
          <button className={s.row} onClick={c.open}>
            <Image alt="" unoptimized src={users} width={22} height={22} />
            <span>
              {plan?.title || ui.t('함께 여행하는 사람')}
              <small>
                {c.invite
                  ? new Date(c.invite.expiresAt).toLocaleString('ko-KR') + ui.t(' 만료')
                  : ui.t('링크 발급 후 72시간 유효')}
              </small>
            </span>
            <Icon name="right" />
          </button>
          <small>{ui.t("참여한 뒤에는 링크가 만료되어도 편집할 수 있어요.")}</small>
          <button className={v.primary + ' ' + v.bottom} disabled={c.busy} onClick={c.copy}>
            {ui.t("초대 링크 복사")}
          </button>
          {c.invite && (
            <button className={v.soft} disabled={c.busy} onClick={() => c.revoke(c.invite!.id)}>
              {ui.t("초대 링크 해제")}
            </button>
          )}
          {c.earlier.map((item) => (
            <button className={v.soft} key={item.id} disabled={c.busy} onClick={() => c.revoke(item.id)}>
              {new Date(item.expiresAt).toLocaleString('ko-KR')} {ui.t("만료 링크 해제")}
            </button>
          ))}
        </>
      )}
      {c.panel === 'locked' && (
        <>
          <p>{stop?.name || ui.t('이 방문')} {ui.t("편집이 끝나면 시간을 바꿀 수 있어요.")}</p>
          <div className={s.row}>
            {stop && <Thumb place={stop} />}
            <span>
              {stop?.name || ui.t('방문')}
              <small>{ui.t("읽기 전용")} {stop && ' · ' + ui.minutes(stop.duration)}</small>
            </span>
          </div>
          <p>{ui.t("기다리는 동안 다른 장소를 찾을 수 있어요.")}</p>
          <div className={v.actions}>
            <button className={v.soft} onClick={find ?? c.open}>
              {find ? ui.t('장소 찾기') : ui.t('참여자 보기')}
            </button>
            <button className={v.primary} disabled={c.busy} onClick={c.check}>
              {ui.t("편집 상태 새로고침")}
            </button>
          </div>
        </>
      )}
      {c.panel === 'available' && (
        <>
          <p>
            {name}{ui.t("님이")} {stop?.name || ui.t('방문')} {ui.t("편집을 마쳤어요.")}
          </p>
          <div className={v.actions}>
            <button className={v.soft} onClick={close ?? c.open}>
              {ui.t("닫기")}
            </button>
            <button
              className={v.primary}
              onClick={() => (stop && selectStop ? selectStop(stop.id) : c.open())}
            >
              {stop && selectStop ? stop.name + ui.t(' 열기') : ui.t('참여자 보기')}
            </button>
          </div>
        </>
      )}
      {c.panel === 'changes' && (
        <>
          <p>{ui.t("최근 변경과 변경한 동행자를 확인하세요.")}</p>
          {[...c.changes].reverse().map((change) => (
            <div key={change.revision} className={s.row}>
              <Image alt="" unoptimized src={undo} width={22} height={22} />
              <span>
                {c.members.find((m) => m.memberId === change.actorId)?.displayName || ui.t('동행자')} {ui.t("· 버전")}{' '}
                {change.revision}
                <small>
                  {new Date(change.createdAt).toLocaleString('ko-KR')} ·{' '}
                  {change.changedDayIds.length
                    ? change.changedDayIds.length + ui.t('일 일정 변경')
                    : ui.t('여행 정보 변경')}
                </small>
              </span>
            </div>
          ))}
          {!c.busy && !c.changes.length && !c.message && <p>{ui.t("아직 변경 기록이 없어요.")}</p>}
          {(c.more || c.message) && (
            <button disabled={c.busy} onClick={() => c.history(true)}>
              {c.message ? ui.t('다시 시도') : ui.t('더 보기')}
            </button>
          )}
          <div className={v.actions}>
            <button className={v.soft} onClick={close ?? c.open}>
              {ui.t("닫기")}
            </button>
            <button className={v.primary} disabled={c.busy} onClick={c.open}>
              {ui.t("참여자 보기")}
            </button>
          </div>
        </>
      )}
      {c.panel === 'manage' &&
        (c.confirmation ? (
          <>
            <h3>
              {'memberId' in c.confirmation
                ? c.members.find(
                    (m) => 'memberId' in c.confirmation! && m.memberId === c.confirmation.memberId,
                  )?.displayName
                : ''}{' '}
              {actions[c.confirmation.type]}
            </h3>
            <p>
              {c.confirmation.type === 'close'
                ? ui.t('모든 참여자가 이 여행에 접근할 수 없게 돼요.')
                : c.confirmation.type === 'leave'
                  ? ui.t('다시 참여하려면 유효한 초대 링크가 필요해요.')
                  : c.confirmation.type === 'remove'
                    ? ui.t('유효한 링크가 남아 있으면 다시 참여할 수 있어요.')
                    : ui.t('방장 권한이 이 동행자에게 넘어가요.')}
            </p>
            <div className={v.actions}>
              <button className={v.soft} disabled={c.busy} onClick={() => c.ask(undefined)}>
                {ui.t("취소")}
              </button>
              <button className={v.danger} disabled={c.busy} onClick={() => c.manage(exit)}>
                {actions[c.confirmation.type]}
              </button>
            </div>
          </>
        ) : (
          <>
            {c.owner &&
              c.members
                .filter((m) => m.role === 'MEMBER')
                .map((m) => (
                  <div key={m.memberId} className={s.row}>
                    <span>{m.displayName}</span>
                    <button onClick={() => c.ask({ type: 'transfer', memberId: m.memberId })}>
                      {ui.t("방장 이관")}
                    </button>
                    <button className={v.red} onClick={() => c.ask({ type: 'remove', memberId: m.memberId })}>
                      {ui.t("내보내기")}
                    </button>
                  </div>
                ))}
            {exit && (
              <button className={v.soft} onClick={() => c.ask({ type: c.owner ? 'close' : 'leave' })}>
                {c.owner ? ui.t('공동 여행 닫기') : ui.t('여행에서 나가기')}
              </button>
            )}
            <button className={v.primary + ' ' + v.bottom} onClick={c.open}>
              {ui.t("참여자 새로고침")}
            </button>
          </>
        ))}
      {(c.busy || c.message) && <small role="status">{c.busy ? ui.t('처리 중이에요…') : ui.t(c.message)}</small>}
    </div>
  );
  return close ? (
    <Panel
      wide
      title={titles[c.panel]}
      height={heights[c.panel]}
      close={c.panel === 'people' || c.panel === 'copied' ? close : c.open}
    >
      {body}
    </Panel>
  ) : (
    body
  );
}
