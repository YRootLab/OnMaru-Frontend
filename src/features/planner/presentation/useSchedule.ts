import { useEffect, useState, useRef } from 'react';
import { trackMembers, type Roster } from '../application/presence';
import { catchUp, readSchedule, type Page, type Planner, type Trip } from '../application/planner';
import { status } from './plannerStatus';

function watchMembers(api: Planner, trip: Trip, signal: AbortSignal, setRoster: (roster?: Roster) => void) {
  const people = trackMembers(api, trip.roomId, signal, setRoster);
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
  return people;
}

function followRevisions(api: Planner, trip: Trip, signal: AbortSignal, latest: { current: number }, {
  onSnapshot, onFailure, onExpired,
}: {
  onSnapshot: (page: Page, caughtUp: boolean) => void;
  onFailure: (error: unknown) => void;
  onExpired: (expired: boolean) => void;
}) {
  let revision = latest.current;
  let target = 0;
  let reading = false;
  let dirty = false;
  let recovery: ReturnType<typeof setTimeout>;
  let staleReads = 0;
  signal.addEventListener('abort', () => clearTimeout(recovery));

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
        onSnapshot(next, revision >= target);
      }
    } catch (failure) {
      if (signal.aborted) return;
      onFailure(failure);
      const code = (failure as { status?: number } | null)?.status;
      if (code === 409 && staleReads < 3) {
        recovery = setTimeout(() => void read(), 250 * 2 ** staleReads++);
      }
      if (code === 401 || code === 403 || code === 404 || code === 410) {
        latest.current = 0;
        onExpired(code === 401);
      }
    } finally {
      reading = false;
    }
  };
  return {
    read,
    current: (minimum: number) => revision >= minimum,
    caughtUp: (minimum: number) => revision >= Math.max(target, minimum) && !reading,
  };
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
  const [scope, setScope] = useState({ api, trip });
  const active = useRef(scope);
  const sameScope = scope.api === api && scope.trip === trip;
  const refresh = useRef<(revision?: number) => void>(() => {});
  useEffect(() => {
    if (active.current.api !== api || active.current.trip !== trip) {
      active.current = { api, trip };
      latest.current = 0;
      setScope(active.current);
      setPage(undefined);
      setSession(undefined);
      setRoster(undefined);
      setReady(false);
      setLink('connecting');
      setError('');
      setExpired(false);
    }
    const controller = new AbortController();
    const { signal } = controller;
    const people = watchMembers(api, trip, signal, setRoster);
    refreshMembers.current = people.refresh;
    let hasReady = false;
    let attempts = 0;
    let timer: ReturnType<typeof setTimeout>;
    let close: (() => void) | undefined;
    let handshake: ReturnType<typeof setTimeout>;
    let offline = () => {};
    let waiting = false;
    const { read, current, caughtUp } = followRevisions(api, trip, signal, latest, {
      onSnapshot(next, upToDate) {
        setPage(next);
        setError('');
        setExpired(false);
        setReady(hasReady && upToDate);
      },
      onFailure(failure) {
        setError(status(failure));
        setReady(false);
      },
      onExpired(expired) {
        setExpired(expired);
        people.disconnect();
        controller.abort();
        clearTimeout(timer);
        close?.();
        setSession(undefined);
        setPage(undefined);
      },
    });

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
          if (caughtUp(message.revision)) setReady(true);
          else void read(message.revision);
        } else if (hasReady && !current(message.revision)) {
          setReady(false);
          void read(message.revision);
        }
      });
    };

    refresh.current = (minimum) => {
      if (minimum && current(minimum)) return;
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
    return () => {
      controller.abort();
      clearTimeout(timer);
      close?.();
    };
  }, [api, trip, connection]);
  return {
    link: sameScope ? link : 'connecting' as const,
    roster: sameScope && sessionId && roster?.self && roster.roomId === trip.roomId ? roster : undefined,
    refreshMembers: () => refreshMembers.current(),
    page: sameScope ? page : undefined,
    error: sameScope ? error : '',
    ready: sameScope && ready,
    sessionId: sameScope ? sessionId : undefined,
    expired: sameScope && expired,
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
