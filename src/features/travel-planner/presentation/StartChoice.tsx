import { useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { useTrips } from '@/features/planner/public/editor';
import type { PlannerActions, Trip } from '@/features/planner/application/planner';
import { hasAuthenticatedUser } from '@/features/auth/public/session';
import type { PlannerServices } from '../application/planner';
import type { Plan } from '../domain/plan';
import { usePlannerLocale } from './locale';
import { Icon, Sheet } from './Parts';
import s from './Planner.module.css';

function Resume({ title, period, open }: { title: string; period: string; open: () => void }) {
  const ui = usePlannerLocale();
  return (
    <button className={s.choice} onClick={open}>
      <span>
        {title === '새 여행' ? ui.t('새 여행') : title}
        <small>{period}</small>
      </span>
      <Icon name="right" />
    </button>
  );
}

function AccountResume({ api, select, divided }: { api: PlannerActions; select: (trip: Trip) => void; divided: boolean }) {
  const ui = usePlannerLocale();
  const { result, error } = useTrips(api, undefined);
  const trip = result?.items[0];
  if (error || (result && !trip)) return null;
  return (
    <>
      {!divided && <h3>{ui.t('이어서 하기')}</h3>}
      {trip ? (
        <Resume title={trip.title} period={trip.startDate + ' – ' + trip.endDate} open={() => select(trip)} />
      ) : (
        <p role="status" className={s.choice}>{ui.t('여행 목록을 불러오고 있어요.')}</p>
      )}
    </>
  );
}

const never = () => () => {};

/** 플래너에 처음 들어왔을 때 지도보다 먼저 묻는 창. */
export function StartChoice({ services, api, close, alone, together, resume, account }: {
  services: PlannerServices;
  api: PlannerActions;
  close: () => void;
  alone: () => void;
  together: () => void;
  resume: (plan: Plan) => void;
  account: (trip: Trip) => void;
}) {
  const ui = usePlannerLocale();
  // 누르지 않은 첫 버튼에 초점 테두리가 생기지 않도록 질문부터 읽게 한다.
  const question = useRef<HTMLHeadingElement>(null);
  useEffect(() => question.current?.focus(), []);
  // 저장한 여행과 로그인 상태는 브라우저에만 있어 첫 렌더 뒤에 읽는다.
  const client = useSyncExternalStore(never, () => true, () => false);
  const { saved, signed } = useMemo(() => {
    const read = <T,>(get: () => T) => {
      try {
        return client ? get() : undefined;
      } catch {
        return undefined; // 저장 공간을 읽을 수 없어도 새 여행은 시작할 수 있다.
      }
    };
    return { saved: read(() => services.list()[0]), signed: read(hasAuthenticatedUser) };
  }, [client, services]);
  return (
    <Sheet variant="login" title={ui.t('어떤 여행을 계획할까요?')} close={close}>
      <div className={s.startIntro}>
        <Image src="/planner/oni_twin.png" width={132} height={132} alt="" />
        <h2 ref={question} tabIndex={-1}>{ui.t('어떤 여행을 계획할까요?')}</h2>
      </div>
      {(saved || signed) && (
        <section className={s.startGroup}>
          {saved && (
            <>
              <h3>{ui.t('이어서 하기')}</h3>
              <Resume
                title={saved.title}
                period={ui.label(saved.start, 0) + ' – ' + ui.label(saved.start, saved.days - 1)}
                open={() => resume(saved)}
              />
            </>
          )}
          {signed && <AccountResume api={api} select={account} divided={!!saved} />}
        </section>
      )}
      <div className={s.startGroup}>
        <button className={s.choice} data-main onClick={alone}>
          <span>
            {ui.t('혼자 계획하기')}
            <small>{ui.t('로그인 없이 바로 시작해요')}</small>
          </span>
          <Icon name="right" />
        </button>
        <button className={s.choice} onClick={together}>
          <span>
            {ui.t('함께 계획하기')}
            <small>{ui.t('로그인하고 친구를 초대해 같이 편집해요')}</small>
          </span>
          <Icon name="right" />
        </button>
      </div>
      <button className={s.backDate} onClick={close}>{ui.t('지도부터 둘러보기')}</button>
    </Sheet>
  );
}
