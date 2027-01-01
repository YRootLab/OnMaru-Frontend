import { usePlannerLocale } from './locale';
import Image from 'next/image';
import { useState, useRef, useSyncExternalStore } from 'react';
import type { PlannerActions } from '@/features/planner/application/planner';
import { status } from '@/features/planner/public/editor';
import { hasAuthenticatedUser } from '@/features/auth/public/session';
import { dateAt, label, type Plan } from '../domain/plan';
import { Sheet } from './Parts';
import s from './Planner.module.css';

function useStart(api: PlannerActions, plan: Plan, account: (id: string) => void) {
  const room = useRef(''),
    opId = useRef('');
  const [error, warn] = useState(''),
    [busy, setBusy] = useState(false);
  async function create() {
    if (busy) return;
    setBusy(true);
    warn('');
    try {
      if (!room.current) room.current = await api.createRoom();
      if (!opId.current) opId.current = crypto.randomUUID();
      try {
        const ref = await api.createPlan(room.current, {
          opId: opId.current,
          title: plan.title,
          startDate: plan.start,
          endDate: dateAt(plan.start, plan.days - 1),
          timeZone: 'Asia/Seoul',
        });
        account(ref.planId);
      } catch (problem) {
        try {
          const ref = await api.findRoomPlan(room.current);
          account(ref.planId);
        } catch {
          throw problem;
        }
      }
    } catch (error) {
      warn(status(error));
    } finally {
      setBusy(false);
    }
  }
  return { error, busy, create };
}
export function StartTrip({
  plan,
  api,
  account,
  loginHref,
  close,
  back,
  local,
}: {
  plan: Plan;
  api: PlannerActions;
  account: (id: string) => void;
  loginHref: string;
  close: () => void;
  back: () => void;
  local: () => void;
}) {
  const ui = usePlannerLocale();
  const [cancel, setCancel] = useState(false);
  const signed = useSyncExternalStore(
    () => () => {},
    () => {
      try {
        return hasAuthenticatedUser();
      } catch {
        return false;
      }
    },
    () => false,
  );
  const { error, busy, create } = useStart(api, plan, account);
  const href = new URL(loginHref, 'https://localhost');
  const path = href.searchParams.get('returnTo')?.split('?')[0] ?? '/planner';
  href.searchParams.set('returnTo', path + '?start=' + plan.start + '&days=' + plan.days);
  const span = ui.label(plan.start, 0) + ' – ' + ui.label(plan.start, plan.days - 1);
  return (
    <Sheet
      variant="login"
      title={ui.t("새 여행")}
      close={() => {
        if (!busy) close();
      }}
    >
      <div className={s.authTop}>
        <strong>{ui.t("새 여행")}</strong>
        {!cancel && !signed && <button onClick={() => setCancel(true)}>{ui.t("로그인 취소")}</button>}
      </div>
      {signed && (
        <Image src="/planner/oni_first_day.png" width={80} height={130} alt="" style={{ alignSelf: 'flex-start' }} />
      )}
      <h2>
        {signed ? ui.t('첫날, 어디부터 갈까요?') : cancel ? ui.t('로그인을 취소했어요') : ui.t('로그인하고 일정을 만들어요')}
      </h2>
      <p>{cancel ? ui.t('선택한 ') + span + ui.t('은 그대로예요.') : span}</p>
      <small>
        {signed
          ? ui.t('한옥이나 식당을 찾거나 지도에서 직접 골라요.')
          : cancel
            ? ui.t('이 탭을 닫으면 선택한 날짜가 사라져요.')
            : ui.t('선택한 날짜는 로그인 후에도 유지돼요.')}
      </small>
      {error && <p role="alert">{error}</p>}
      {signed ? (
        <button disabled={busy} className={s.primary} onClick={create}>
          {busy ? ui.t('여행 만드는 중…') : ui.t('계정에 여행 만들기')}
        </button>
      ) : (
        <a className={s.primary} href={loginHref.startsWith('/') ? href.pathname + href.search : href.href}>
          {ui.t("로그인하고 계속하기")}
        </a>
      )}
      <button className={s.backDate} disabled={busy} onClick={back}>
        {cancel ? ui.t('날짜로 돌아가기') : ui.t('날짜 다시 선택')}
      </button>
      <button disabled={busy} onClick={local}>
        {ui.t("이 브라우저에서만 시작")}
      </button>
    </Sheet>
  );
}
