import { useCallback, useEffect, useRef, useState } from 'react';
import type { ExportPort, ExportRef, Job } from '../application/port';

function failure(error: unknown) {
  const status = (error as { status?: number })?.status;
  if (status === 401) return '로그인 후 계정에 저장한 여행을 볼 수 있어요.';
  if (status === 403) return '이 여행에 접근할 권한이 없어요.';
  if (status === 409) return '여행이 변경됐어요. 최신 일정을 다시 확인해 주세요.';
  if (status === 429) return '요청이 많아요. 잠시 후 다시 시도해 주세요.';
  if (status === 422) return '여행 일정과 날짜를 확인해 주세요.';
  return '요청을 완료하지 못했어요. 다시 시도해 주세요.';
}
export function useResource<T>(key: string, read: (signal: AbortSignal) => Promise<T>) {
  const [attempt, retry] = useState(0);
  const [state, set] = useState<{ key: string; attempt: number; data?: T; error?: string }>();
  const load = useRef(read);
  useEffect(() => {
    load.current = read;
  }, [read]);
  useEffect(() => {
    if (!key) {
      set(undefined);
      return;
    }
    const ctrl = new AbortController();
    load
      .current(ctrl.signal)
      .then((data) => {
        if (!ctrl.signal.aborted) set({ key, attempt, data });
      })
      .catch((e) => {
        if (!ctrl.signal.aborted) set({ key, attempt, error: failure(e) });
      });
    return () => ctrl.abort();
  }, [key, attempt]);
  const current = state?.key === key && state.attempt === attempt ? state : undefined;
  const reload = useCallback(() => retry((v) => v + 1), []);
  return { data: current?.data, error: current?.error, retry: reload };
}

export function useExportDetail(api: Pick<ExportPort, 'getExport'>, entry?: ExportRef) {
  const key = entry ? JSON.stringify([entry.exportId, entry.version, entry.sourceRevision]) : '';
  return useResource(key, signal => api.getExport(entry!, signal));
}

export function useCommand<T>(execute: (opId: string) => Promise<T>) {
  const lock = useRef(false),
    id = useRef('');
  const [result, set] = useState<{ pending?: boolean; error?: string; data?: T }>({});
  async function run() {
    if (lock.current) return;
    lock.current = true;
    set({ pending: true });
    try {
      id.current ||= crypto.randomUUID();
      const data = await execute(id.current);
      id.current = '';
      set({ data });
      return data;
    } catch (e) {
      set({ error: failure(e) });
    } finally {
      lock.current = false;
    }
  }
  return { ...result, run, dismiss: () => set({}) };
}

export function useDiaryJob(api: ExportPort, ref: ExportRef, initial?: string) {
  const [jobId, select] = useState(initial);
  const [previous, keep] = useState<Job>();
  const command = useCommand((opId) => api.requestDiary(ref, opId));
  const key = jobId ? JSON.stringify([ref.exportId, ref.version, jobId]) : '';
  const query = useResource(key, async (signal) => {
    const result = await api.getDiary(jobId!, signal);
    if (result.exportId !== ref.exportId || result.version !== ref.version) throw Error('Mismatched diary');
    return result;
  });
  const job = query.data;
  const pending = !!jobId && !query.error && (!job || job.state === 'RUNNING' || job.state === 'QUEUED');
  const retry = query.retry;
  useEffect(() => {
    if (!pending || !job) return;
    const timer = setTimeout(retry, 2500);
    return () => clearTimeout(timer);
  }, [pending, job, retry]);
  async function request() {
    if (job?.state === 'SUCCEEDED') keep(job);
    const result = await command.run();
    if (result) select(result.jobId);
  }
  return {
    job,
    previous,
    pending: pending || command.pending,
    error: query.error ?? command.error,
    request,
    retry: query.error ? retry : request,
    restore: () => {
      command.dismiss();
      if (previous) select(previous.jobId);
    },
  };
}
