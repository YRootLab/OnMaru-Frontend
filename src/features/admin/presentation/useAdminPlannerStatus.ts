import { useEffect, useRef, useState } from 'react';
import type { ReadPlannerStatus } from '../application/adminPlannerStatus';
import type { AdminPlannerStatus } from '../domain/adminPlannerStatus';

interface Snapshot {
  data: AdminPlannerStatus | null;
  lastSuccess: Date | null;
  issue: 'failed' | 'forbidden' | 'unauthorized' | null;
  loading: boolean;
}

const initial: Snapshot = { data: null, lastSuccess: null, issue: null, loading: true };

export function useAdminPlannerStatus(read: ReadPlannerStatus, reauthenticate: () => void) {
  const [snapshot, setSnapshot] = useState(initial);
  const retry = useRef<() => void>(() => {});

  useEffect(() => {
    let stopped = false;
    let active: AbortController | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function poll() {
      if (stopped || active || document.hidden) return;
      clearTimeout(timer);
      const controller = new AbortController();
      active = controller;
      setSnapshot((previous) => ({ ...previous, loading: true }));
      try {
        const result = await read(controller.signal).catch(() => ({ kind: 'failed' } as const));
        if (stopped || controller.signal.aborted) return;
        if (result.kind === 'success') {
          setSnapshot({ data: result.data, lastSuccess: new Date(), issue: null, loading: false });
        } else if (result.kind === 'failed') {
          setSnapshot((previous) => ({ ...previous, loading: false, issue: 'failed' }));
        } else {
          stopped = true;
          setSnapshot({ ...initial, loading: false, issue: result.kind });
          if (result.kind === 'unauthorized') reauthenticate();
        }
      } finally {
        active = undefined;
        if (!stopped && !document.hidden) {
          if (controller.signal.aborted) void poll();
          else timer = setTimeout(poll, 10_000);
        }
      }
    }

    function onVisibilityChange() {
      if (document.hidden) {
        clearTimeout(timer);
        active?.abort();
      } else {
        void poll();
      }
    }

    retry.current = () => { void poll(); };
    document.addEventListener('visibilitychange', onVisibilityChange);
    void poll();
    return () => {
      stopped = true;
      clearTimeout(timer);
      active?.abort();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [read, reauthenticate]);

  return { ...snapshot, retry: () => retry.current() };
}
