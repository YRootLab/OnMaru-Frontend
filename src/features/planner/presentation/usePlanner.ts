import { useEffect, useState, useRef } from 'react';
import { appendVisit, catchUp, type Command, type Page, type Place, type Planner, type Preview, type Trip } from '../application/planner';

export function status(error: unknown) {
  const value = error as { status?: number; code?: string } | null;
  if (value?.status === 401) return 'Sign in to open your plans.';
  if (value?.status === 409) return 'The plan changed. Review the latest schedule before previewing again.';
  return value?.status ? 'Planner request failed (' + value.status + ').' : 'Unable to load the planner.';
}

export function useTrips(api: Planner, cursor?: string) {
  const [result, setResult] = useState<Awaited<ReturnType<Planner['list']>>>();
  const [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    api.list(cursor, controller.signal).then(value => {
      if (!controller.signal.aborted) setResult(value);
    }, failure => {
      if (!controller.signal.aborted) setError(status(failure));
    });
    return () => controller.abort();
  }, [api, cursor]);
  return { result, error };
}

export function useSchedule(api: Planner, trip: Trip, anchor?: string) {
  const [page, setPage] = useState<Page>();
  const [error, setError] = useState('');
  const [ready, setReady] = useState(false);
  const refresh = useRef<(revision?: number) => void>(() => {});
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let revision = 0;
    let target = 0;
    let hasReady = false;
    let reading = false;
    let dirty = false;
    let attempts = 0;
    let timer: ReturnType<typeof setTimeout>;
    let close: (() => void) | undefined;

    const stop = () => {
      controller.abort();
      clearTimeout(timer);
      close?.();
      close = undefined;
    };

    const read = async (minimum = 0) => {
      target = Math.max(target, minimum);
      dirty = true;
      if (reading || signal.aborted) return;
      reading = true;
      try {
        while (dirty && !signal.aborted) {
          dirty = false;
          if (revision && target > revision + 1) {
            try { await catchUp(api, trip.planId, revision, target, signal); } catch {
              // A fresh snapshot is authoritative when change history is unavailable.
            }
            if (signal.aborted) return;
          }
          const next = await api.read(trip.planId, anchor, signal);
          if (signal.aborted) return;
          if (next.roomId !== trip.roomId || next.meta.planId !== trip.planId
            || next.meta.planRevision < revision) throw new Error('Invalid plan snapshot');
          if (next.meta.planRevision < target) continue;
          if (next.meta.planRevision !== revision || revision === 0) setPage(next);
          revision = next.meta.planRevision;
          setError('');
          setReady(hasReady && revision >= target);
        }
      } catch (failure) {
        if (signal.aborted) return;
        setError(status(failure));
        setReady(false);
        const code = (failure as { status?: number } | null)?.status;
        if (code === 401 || code === 403 || code === 404 || code === 410) {
          stop();
          setPage(undefined);
        }
      } finally { reading = false; }
    };

    const connect = () => {
      if (signal.aborted) return;
      let disconnected = false;
      close = api.subscribe(trip, message => {
        if (signal.aborted || disconnected) return;
        if (message.type === 'ended') {
          stop();
          setPage(undefined);
          setReady(false);
          setError('This planner room is no longer available.');
        } else if (message.type === 'closed') {
          disconnected = true;
          hasReady = false;
          setReady(false);
          close?.();
          close = undefined;
          if (attempts < 5) timer = setTimeout(connect, 1000 * 2 ** attempts++);
          void read();
        } else if (message.type === 'ready') {
          hasReady = true;
          attempts = 0;
          void read(message.revision);
        } else if (hasReady && message.revision > revision && (!reading || message.revision > target)) {
          setReady(false);
          void read(message.revision);
        }
      });
    };

    refresh.current = minimum => {
      setReady(false);
      void read(minimum);
    };
    connect();
    void read();
    return stop;
  }, [api, trip, anchor]);
  return { page, error, ready, refresh: (revision?: number) => refresh.current(revision) };
}

export function useVisitDraft(api: Planner, id: string, refresh: (revision?: number) => void) {
  const [pending, setPending] = useState<{ command: Command; preview: Preview; placeName: string }>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [uncertain, setUncertain] = useState(false);
  const locked = useRef(false);
  async function preview(page: Page, day: Page['days'][number], place: Place, stay: number, start: number | null) {
    if (locked.current || uncertain) return;
    locked.current = true;
    setBusy(true);
    setPending(undefined);
    setError('');
    try {
      const command = appendVisit(page, day, place, stay, start, crypto.randomUUID(), crypto.randomUUID());
      const result = await api.preview(id, command);
      if (result.opId !== command.opId || result.atRevision !== command.baseRevision) {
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
      if (receipt.opId !== pending.command.opId || receipt.planRevision <= pending.command.baseRevision) {
        throw new Error('Invalid receipt');
      }
      setPending(undefined);
      setUncertain(false);
      refresh(receipt.planRevision);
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
  return { busy, error, pending, uncertain, preview, save };
}

export function useCatalog(api: Planner, query: string, page: number) {
  const [result, setResult] = useState<Awaited<ReturnType<Planner['search']>>>();
  const [error, setError] = useState('');
  useEffect(() => {
    if (!query) return;
    const controller = new AbortController();
    api.search(query, page, controller.signal).then(value => {
      if (!controller.signal.aborted) setResult(value);
    }, failure => {
      if (!controller.signal.aborted) setError(status(failure));
    });
    return () => controller.abort();
  }, [api, query, page]);
  return { result, error };
}
