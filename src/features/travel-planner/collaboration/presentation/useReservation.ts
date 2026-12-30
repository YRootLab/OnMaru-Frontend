import { useEffect, useState } from 'react';
import type { Collaboration, Proof } from '../application/contracts';

type Reservation = { key: string; proof?: Proof; notice: string; until?: number };

export function useReservation(api: Collaboration, plan?: string, session?: string, stop?: string) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<Reservation>();
  const key = JSON.stringify([plan, session, stop, attempt]);
  useEffect(() => {
    if (!plan || !session || !stop) return;
    let disposed = false;
    let timer: ReturnType<typeof setTimeout>;
    let deadline: ReturnType<typeof setTimeout>;
    let held: Proof | undefined;
    function release() {
      if (held) void api.release(plan!, held).catch(() => undefined);
      held = undefined;
    }
    function lost(notice: string) {
      clearTimeout(timer);
      clearTimeout(deadline);
      disposed = true;
      release();
      setState({ key, notice });
    }
    async function acquire() {
      if (disposed) return;
      const started = Date.now();
      const renewing = !!held;
      try {
        const proof = held ?? { stopId: stop!, sessionId: session!, leaseId: crypto.randomUUID() };
        await api.reserve(plan!, proof, renewing);
        held = proof;
        if (disposed) return release();
        // The server grants 30 seconds. Budget for network latency from request start.
        const until = started + 28000;
        if (Date.now() >= until) return lost('편집 시간이 지났어요. 일정을 새로고침해 주세요.');
        clearTimeout(deadline);
        deadline = setTimeout(
          () => lost('편집 시간이 지났어요. 일정을 새로고침해 주세요.'),
          until - Date.now(),
        );
        setState({ key, proof, until, notice: renewing ? '' : '이제 수정할 수 있어요.' });
        timer = setTimeout(acquire, Math.max(0, started + 10000 - Date.now()));
      } catch {
        if (disposed) return;
        lost('편집 상태를 확인할 수 없어요. 최신 일정을 확인한 뒤 다시 시도해 주세요.');
        try {
          const active = (await api.list(plan!)).some((l) => l.stopId === stop);
          if (active && !renewing)
            setState((prev) =>
              prev?.key === key
                ? { key, notice: '다른 화면에서 편집 중이에요. 이 방문은 읽기만 가능해요.' }
                : prev,
            );
        } catch {
          /* Keep confirmation disabled until a new reservation succeeds. */
        }
      }
    }
    queueMicrotask(acquire);
    return () => {
      disposed = true;
      clearTimeout(timer);
      clearTimeout(deadline);
      release();
    };
  }, [api, key, plan, session, stop]);
  const current = state?.key === key ? state : undefined;
  const proof = current?.proof;
  return {
    editable: !stop || !!proof,
    leaseProofs: proof ? [proof] : [],
    notice: !stop
      ? ''
      : !session
        ? '실시간 연결을 기다리고 있어요.'
        : (current?.notice ?? '편집 상태를 확인하고 있어요.'),
    retry: () => setAttempt((n) => n + 1),
  };
}
