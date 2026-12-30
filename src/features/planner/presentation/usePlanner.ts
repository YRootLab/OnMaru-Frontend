import { useEffect, useState, useRef } from 'react';
import { trackMembers, type Roster } from '../application/presence';
import {
  appendVisit,
  editVisit,
  catchUp,
  readSchedule,
  type LeaseProof,
  type VisitInput,
  type Command,
  type Page,
  type NewVisit,
  type Planner,
  type Preview,
  type Trip,
} from '../application/planner';

export function status(error: unknown) {
  const value = error as { status?: number; code?: string } | null;
  if (value?.status === 401) return '로그인 후 내 플랜을 확인해 주세요.';
  if (value?.status === 403) return '이 일정에 접근할 권한이 없어요.';
  if (value?.status === 410 || value?.status === 404) return '더 이상 열 수 없는 일정이에요.';
  if (value?.code === 'PLACE_CHANGED') return '장소 정보가 변경됐어요. 다시 검색해 주세요.';
  if (value?.status === 409) return '일정이 변경됐어요. 최신 일정을 확인하고 다시 미리 보세요.';
  if (value?.status === 429) return '요청이 많아요. 잠시 후 다시 시도해 주세요.';
  if (value?.status === 422 || value?.status === 400) return '방문 시각과 입력값을 확인해 주세요.';
  return '플래너에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.';
}

export function useTrips(api: Planner, cursor?: string) {
  const [result, setResult] = useState<Awaited<ReturnType<Planner['list']>>>();
  const [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    api.list(cursor, controller.signal).then(
      (value) => {
        if (!controller.signal.aborted) setResult(value);
      },
      (failure) => {
        if (!controller.signal.aborted) setError(status(failure));
      },
    );
    return () => controller.abort();
  }, [api, cursor]);
  return { result, error };
}

export function useSelectedTrip(api: Planner, planId: string) {
  const [trip, setTrip] = useState<Trip>();
  const [error, fail] = useState('');
  useEffect(() => {
    const ctrl = new AbortController();
    api.read(planId, undefined, ctrl.signal).then(
      (page) => {
        if (ctrl.signal.aborted) return;
        if (page.meta?.planId !== planId || !page.roomId) {
          fail(status(null));
          return;
        }
        setTrip({ ...page.meta, roomId: page.roomId });
      },
      (e) => {
        if (!ctrl.signal.aborted) fail(status(e));
      },
    );
    return () => ctrl.abort();
  }, [api, planId]);
  return { trip, error };
}

export function useSchedule(api: Planner, trip: Trip) {
  const [link, setLink] = useState<'connecting' | 'retrying' | 'failed' | 'connected'>('connecting');
  const [roster, setRoster] = useState<Roster>();
  const refreshMembers = useRef<() => void>(() => {});
  const [page, setPage] = useState<Page>();
  const [error, setError] = useState('');
  const [expired, setExpired] = useState(false);
  const [ready, setReady] = useState(false);
  const [sessionId, setSession] = useState<string>();
  const latest = useRef(0);
  const [connection, reconnect] = useState(0);
  const refresh = useRef<(revision?: number) => void>(() => {});
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const people = trackMembers(api, trip.roomId, signal, setRoster);
    refreshMembers.current = people.refresh;
    const refreshPeople = () => {
      if (!document.hidden) void people.refresh();
    };
    // Also refresh roles/removals, which don't have a dedicated socket event.
    const poll = setInterval(refreshPeople, 30000);
    document.addEventListener('visibilitychange', refreshPeople);
    signal.addEventListener('abort', () => {
      clearInterval(poll);
      document.removeEventListener('visibilitychange', refreshPeople);
    });
    let revision = latest.current;
    let target = 0;
    let hasReady = false;
    let reading = false;
    let dirty = false;
    let attempts = 0;
    let recovery: ReturnType<typeof setTimeout>;
    let staleReads = 0;
    let timer: ReturnType<typeof setTimeout>;
    let close: (() => void) | undefined;
    let handshake: ReturnType<typeof setTimeout>;
    let offline = () => {};
    let waiting = false;

    const read = async (minimum = 0) => {
      if (minimum && (minimum <= revision || (reading && minimum <= target))) return;
      clearTimeout(recovery);
      target = Math.max(target, minimum);
      dirty = true;
      if (reading || signal.aborted) return;
      reading = true;
      try {
        while (dirty && !signal.aborted) {
          dirty = false;
          if (revision && target > revision + 1) {
            try {
              await catchUp(api, trip.planId, revision, target, signal);
            } catch {
              if (signal.aborted) return;
            }
          }
          const next = await readSchedule(api, trip, signal);
          if (signal.aborted) return;
          if (
            next.roomId !== trip.roomId ||
            next.meta.planId !== trip.planId ||
            next.meta.planRevision < revision
          )
            throw new Error('Invalid plan snapshot');
          if (next.meta.planRevision < target) {
            if (dirty) continue;
            throw Object.assign(Error('Revision pending'), { status: 409 });
          }
          staleReads = 0;
          dirty = false;
          revision = next.meta.planRevision;
          latest.current = revision;
          setPage(next);
          setError('');
          setExpired(false);
          setReady(hasReady && revision >= target);
        }
      } catch (failure) {
        if (signal.aborted) return;
        setError(status(failure));
        setReady(false);
        const code = (failure as { status?: number } | null)?.status;
        if (code === 409 && staleReads < 3) {
          recovery = setTimeout(() => void read(), 250 * 2 ** staleReads++);
        }
        if (code === 401 || code === 403 || code === 404 || code === 410) {
          setExpired(code === 401);
          latest.current = 0;
          people.disconnect();
          controller.abort();
          clearTimeout(timer);
          close?.();
          setSession(undefined);
          setPage(undefined);
        }
      } finally {
        reading = false;
      }
    };

    const connect = () => {
      if (signal.aborted) return;
      waiting = false;
      let disconnected = false;
      const loseConnection = () => {
        if (disconnected || signal.aborted) return;
        disconnected = true;
        waiting = true;
        clearTimeout(handshake);
        close?.();
        close = undefined;
        people.disconnect();
        hasReady = false;
        setSession(undefined);
        setReady(false);
        // A successful HTTP refresh must not clear a failed socket state.
        void read();
        if (attempts < 5) {
          setLink('retrying');
          timer = setTimeout(connect, 1000 * 2 ** attempts++);
        } else setLink('failed');
      };
      offline = loseConnection;
      handshake = setTimeout(loseConnection, 15000);
      close = api.subscribe(trip, (message) => {
        if (signal.aborted || disconnected) return;
        if (message.type === 'welcome') {
          people.welcome(message.self);
        } else if (message.type === 'presence') {
          people.presence(message.memberId, message.online);
        } else if (message.type === 'membersChanged') {
          void people.refresh();
        } else if (message.type === 'closed') {
          loseConnection();
        } else if (message.type === 'ready') {
          clearTimeout(handshake);
          setLink('connected');
          hasReady = true;
          setSession(message.sessionId);
          attempts = 0;
          if (revision >= Math.max(target, message.revision) && !reading) setReady(true);
          else void read(message.revision);
        } else if (hasReady && message.revision > revision) {
          setReady(false);
          void read(message.revision);
        }
      });
    };

    refresh.current = (minimum) => {
      if (minimum && minimum <= revision) return;
      setReady(false);
      void read(minimum);
    };
    const onOnline = () => {
      if (!waiting || signal.aborted) return;
      clearTimeout(timer);
      attempts = 0;
      setLink('connecting');
      connect();
      void read();
    };
    const onOffline = () => offline();
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    signal.addEventListener('abort', () => {
      clearTimeout(handshake);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    });
    connect();
    void read();
    void people.refresh();
    return () => {
      controller.abort();
      clearTimeout(recovery);
      clearTimeout(timer);
      close?.();
    };
  }, [api, trip, connection]);
  return {
    link,
    roster: sessionId && roster?.self && roster.roomId === trip.roomId ? roster : undefined,
    refreshMembers: () => refreshMembers.current(),
    page,
    error,
    ready,
    sessionId,
    expired,
    reconnect: () => {
      setLink('connecting');
      setRoster(undefined);
      setReady(false);
      setSession(undefined);
      setError('');
      setExpired(false);
      reconnect((v) => v + 1);
    },
    refresh: (revision?: number) => refresh.current(revision),
  };
}

export function useVisitDraft(api: Planner, id: string, refresh: (revision?: number) => void) {
  const [pending, setPending] = useState<{ command: Command; preview: Preview; placeName: string }>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [uncertain, setUncertain] = useState(false);
  const locked = useRef(false);
  async function preview(
    page: Page,
    day: Page['days'][number],
    place: NewVisit | Page['days'][number]['stops'][number],
    input: VisitInput,
    leases: LeaseProof[],
    remove: boolean,
  ) {
    if (locked.current || uncertain) return;
    locked.current = true;
    setBusy(true);
    setPending(undefined);
    setError('');
    try {
      const command: Command =
        'stopId' in place
          ? editVisit(page, day, place.stopId, input, leases, crypto.randomUUID(), remove)
          : appendVisit(
              page,
              day,
              place,
              input.stayMin,
              input.fixedStartMin,
              crypto.randomUUID(),
              crypto.randomUUID(),
              input.costKrw,
              input.memo,
            );
      const operation = command.operations[0];
      const key = operation.type === 'addVisit' ? operation.clientId : operation.stopId;
      const result = await api.preview(id, command);
      if (
        result.opId !== command.opId ||
        result.atRevision !== command.baseRevision ||
        !result.days.some(
          (d) => d.dayId === day.dayId && d.visits.some((v) => v.visitKey === key) !== remove,
        )
      ) {
        throw new Error('Invalid preview');
      }
      setPending({ command, preview: result, placeName: place.name });
    } catch (failure) {
      setError(status(failure));
      if ((failure as { status?: number } | null)?.status === 409) refresh();
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }
  async function save() {
    if (!pending || locked.current) return;
    locked.current = true;
    setBusy(true);
    setError('');
    try {
      const receipt = await api.save(id, pending.command);
      if (
        receipt.opId !== pending.command.opId ||
        !Number.isSafeInteger(receipt.planRevision) ||
        receipt.planRevision <= pending.command.baseRevision
      ) {
        throw new Error('Invalid receipt');
      }
      setPending(undefined);
      setUncertain(false);
      refresh(receipt.planRevision);
      return true;
    } catch (failure) {
      setError(status(failure));
      const code = (failure as { status?: number } | null)?.status;
      setUncertain(!code || code === 408 || code >= 500);
      if (code === 409) {
        setPending(undefined);
        refresh();
      }
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }
  return {
    busy,
    error,
    pending,
    uncertain,
    preview,
    save,
    reset: () => {
      if (!uncertain && !busy) {
        setPending(undefined);
        setError('');
      }
    },
  };
}

export function useCatalog(api: Planner, query: string, page: number) {
  const [result, setResult] = useState<Awaited<ReturnType<Planner['search']>>>();
  const [error, setError] = useState('');
  useEffect(() => {
    if (!query) return;
    const controller = new AbortController();
    const timer = setTimeout(
      () =>
        api.search(query, page, controller.signal).then(
          (value) => {
            if (!controller.signal.aborted) setResult(value);
          },
          (failure) => {
            if (!controller.signal.aborted) setError(status(failure));
          },
        ),
      300,
    );
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [api, query, page]);
  return { result, error };
}
