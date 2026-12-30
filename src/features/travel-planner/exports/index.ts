export { exportApi } from './infrastructure/api';
export type {
  ExportPort,
  ExportRef,
  Journey,
  Shelf,
  ReviewSnapshot,
  Job,
  DiaryPage,
} from './application/port';
import { plannerApi } from '@/features/planner/infrastructure/plannerApi';

export async function findEditableTrip(id: string, signal: AbortSignal) {
  const seen = new Set<string>();
  let cursor: string | undefined;
  do {
    const page = await plannerApi.list(cursor, signal);
    const trip = page.items.find((item) => item.planId === id);
    if (trip) return trip;
    cursor = page.nextCursor ?? undefined;
    if (cursor && seen.has(cursor)) throw Error('Invalid cursor');
    if (cursor) seen.add(cursor);
  } while (cursor);
  return null;
}
