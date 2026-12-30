import { useEffect, useState } from 'react';
import type { Planner, Trip } from '../application/planner';
import { status } from './plannerStatus';

export { status };
export { useSchedule } from './useSchedule';
export { useVisitDraft } from './useVisitDraft';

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
