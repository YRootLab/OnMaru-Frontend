import { usePlannerLocale } from './locale';
import { useState, useRef } from 'react';
import type { PlanAnswer, PlannerActions, Question, Place } from '@/features/planner/application/planner';
import { status } from '@/features/planner/public/editor';
import { Sheet, Icon } from './Parts';
import s from './Planner.module.css';
type Props = {
  api: PlannerActions;
  planId: string;
  dayId: string;
  title: string;
  readOnly: boolean;
  choose: (p: Place) => void;
  close: () => void;
};
function useAccountChat({ api, planId, dayId }: Props) {
  const [history, list] = useState<Awaited<ReturnType<PlannerActions['history']>>>();
  const [result, answer] = useState<{ items: Place[]; answer?: string }>();
  const [busy, set] = useState(false),
    [error, warn] = useState('');
  const thread = useRef(''),
    request = useRef<Question | null>(null);
  async function submit(action: 'ask' | 'suggest' | 'history', text = '') {
    if (busy) return;
    set(true);
    warn('');
    try {
      if (action === 'history') {
        list(await api.history(planId, text || undefined));
        return;
      }
      if (action === 'suggest') {
        answer(await api.suggest(planId, dayId, text.slice(0, 80)));
        list(undefined);
        return;
      }
      if (!thread.current) thread.current = crypto.randomUUID();
      if (!request.current || request.current.question !== text)
        request.current = {
          dayId,
          question: text,
          opId: crypto.randomUUID(),
          search: { query: text.slice(0, 80), page: 1 },
        };
      const reply = await api.ask(planId, thread.current, request.current);
      request.current = null;
      answer(reply);
      list(undefined);
    } catch (e) {
      warn(status(e));
    } finally {
      set(false);
    }
  }
  function select(reply: PlanAnswer) {
    thread.current = reply.threadId;
    request.current = null;
    answer(reply);
    list(undefined);
  }
  return { submit, history, result, select, error, busy, back: () => list(undefined) };
}
export function AccountChat(props: Props) {
  const ui = usePlannerLocale();
  const { submit, history, result, select, error, busy, back } = useAccountChat(props);
  const [query, type] = useState('');
  return (
    <Sheet variant="drawer" title={ui.t("온이와 대화하기")} close={props.close}>
      <div className={s.chatTop}>
        <button onClick={history ? back : props.close}>{history ? ui.t('뒤로') : ui.t('닫기')}</button>
        <button disabled={busy} onClick={() => submit('history')}>
          {ui.t("이전 대화")}
          <Icon name="right" />
        </button>
      </div>
      <strong>{props.title}</strong>
      <h2>{history ? ui.t('온이와 나눈 대화') : ui.t('어떤 여행을 만들까요?')}</h2>
      {error && <p role="alert">{error}</p>}
      {busy && <small role="status">{ui.t("잠시만 기다려 주세요.")}</small>}
      {history ? (
        <>
          {!history.items.length && <small>{ui.t("아직 나눈 대화가 없어요.")}</small>}
          {history.items.map((v) => (
            <button className={s.course} key={v.cursor} onClick={() => select(v.response)}>
              {v.question}
            </button>
          ))}
          {history.nextCursor && (
            <button onClick={() => submit('history', history.nextCursor!)}>{ui.t("더 보기")}</button>
          )}
        </>
      ) : (
        <>
          {result && (
            <>
              <p>{result.answer}</p>
              {!result.items.length && <small>{ui.t("추천 장소가 없어요.")}</small>}
              {props.readOnly && result.items.length > 0 && (
                <small role="status">{ui.t("실시간 연결 후 추천 장소를 일정에 담을 수 있어요.")}</small>
              )}
              {result.items.map((v) => (
                <button key={v.placeId} disabled={props.readOnly} className={s.course} onClick={() => props.choose(v)}>
                  <span>
                    {v.name}
                    <small>{v.address}</small>
                  </span>
                  <Icon name="right" />
                </button>
              ))}
            </>
          )}
          <button
            disabled={busy || !query.trim()}
            className={s.soft}
            onClick={() => submit('suggest', query.trim())}
          >
            {ui.t("추천 장소 찾기")}
          </button>
          <form
            className={s.ask}
            onSubmit={(e) => {
              e.preventDefault();
              if (query.trim()) void submit('ask', query.trim());
            }}
          >
            <input
              maxLength={500}
              value={query}
              onChange={(e) => type(e.target.value)}
              placeholder={ui.t("온이에게 물어보세요")}
            />
            <button disabled={busy || !query.trim()} aria-label={ui.t("온이에게 보내기")}>
              <Icon name="send-oni" />
            </button>
          </form>
        </>
      )}
    </Sheet>
  );
}
