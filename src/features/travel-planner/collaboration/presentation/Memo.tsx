import { usePlannerLocale } from '../../presentation/locale';
import { useState } from 'react';
import type { Collaboration, MemoInput, Proof } from '../application/contracts';
import s from './controls.module.css';

export type MemoProps = {
  planId: string;
  stop: { stopId: string; name: string; memo?: string | null; memoVersion?: number };
  proof?: Proof;
  refresh: () => void;
};

function useMemoEditor({ api, planId, stop, proof, refresh }: MemoProps & { api: Collaboration }) {
  const ui = usePlannerLocale();
  const [text, set] = useState(stop.memo ?? '');
  const [pending, hold] = useState<MemoInput>();
  const [busy, wait] = useState(false);
  const [message, notify] = useState('');
  const allowed =
    !!proof &&
    proof.stopId === stop.stopId &&
    stop.memoVersion !== undefined &&
    (!pending || pending.leaseId === proof.leaseId);
  async function save() {
    if (!allowed || busy || !proof || stop.memoVersion === undefined) return;
    const body = pending ?? {
      opId: crypto.randomUUID(),
      sessionId: proof.sessionId,
      leaseId: proof.leaseId,
      expectedMemoVersion: stop.memoVersion,
      text: text.trim() || null,
    };
    hold(body);
    wait(true);
    notify('');
    try {
      await api.memo(planId, stop.stopId, body);
      notify(ui.t('메모를 저장했어요. 최신 일정을 확인하고 있어요.'));
      refresh();
    } catch (reason) {
      const status = (reason as { status?: number })?.status;
      if (status && status >= 400 && status < 500) {
        hold(undefined);
        notify(ui.t('메모를 저장할 수 없어요. 최신 일정과 편집 권한을 확인해 주세요.'));
        refresh();
      } else notify(ui.t('저장 여부를 확인하지 못했어요. 같은 요청을 다시 보낼 수 있어요.'));
    } finally {
      wait(false);
    }
  }
  return { text, set, pending, busy, message, allowed, save };
}
export function Memo(props: MemoProps & { api: Collaboration }) {
  const ui = usePlannerLocale();
  const c = useMemoEditor(props);
  return (
    <section className={s.memo}>
      <label>
        {ui.t("함께 보는 메모")}
        <textarea
          maxLength={240}
          placeholder={ui.t("이 장소에서 기억할 일을 적어 보세요.")}
          value={c.text}
          onChange={(e) => c.set(e.target.value)}
          disabled={!c.allowed || !!c.pending}
        />
      </label>
      <div>
        <button disabled={!c.allowed || !!c.pending || !c.text} onClick={() => c.set('')}>
          {ui.t("메모 지우기")}
        </button>
        <button
          disabled={!c.allowed || c.busy || (!c.pending && c.text.trim() === (props.stop.memo ?? ''))}
          onClick={c.save}
        >
          {c.busy ? ui.t('저장 중') : c.pending ? ui.t('저장 확인') : ui.t('메모 저장')}
        </button>
      </div>
      <small role="status">
        {props.stop.memoVersion === undefined ? ui.t('메모 버전을 확인할 수 없어요.') : c.message}
      </small>
    </section>
  );
}
