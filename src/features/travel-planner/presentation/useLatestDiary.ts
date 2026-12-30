import { exportApi, type ExportPort } from '../exports';
import { useResource } from '../exports/presentation/useExports';

export async function latestDiary(signal: AbortSignal, api: Pick<ExportPort, 'listExports' | 'getDiary'> = exportApi) {
  const seen = new Set<string>();
  let cursor: string | undefined;
  do {
    const page = await api.listExports(cursor, signal);
    const trip = page.items.find((t) => t.diary?.state === 'SUCCEEDED');
    if (trip?.diary) {
      const job = await api.getDiary(trip.diary.jobId, signal);
      if (
        job.exportId !== trip.exportId ||
        job.version !== trip.version ||
        !job.result?.length ||
        job.state !== 'SUCCEEDED'
      )
        throw Error('Diary mismatch');
      return { trip, pages: job.result, jobId: job.jobId };
    }
    cursor = page.nextCursor ?? undefined;
    if (cursor && seen.has(cursor)) throw Error('Invalid cursor');
    if (cursor) seen.add(cursor);
  } while (cursor);
  return null;
}

export function useLatestDiary() {
  return useResource('profile-diary', (signal) => latestDiary(signal));
}
