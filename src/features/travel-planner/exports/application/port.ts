import type { Page } from '@/features/planner/application/planner';
import { fromAccount } from '../../application/account';
export type ReviewSnapshot = Omit<Page, 'roomId'> & { totals: { unknownLegCount: number; costKrw: number } };
// Saved custom stops without a catalog ID must not send their names to the geocoder.
export function savedPlan(snapshot: ReviewSnapshot) {
  const plan = fromAccount({ ...snapshot, roomId: '' });
  return { ...plan, stops: plan.stops.map((stop) => ({ ...stop, manual: !stop.placeId })) };
}
export type ExportRef = { exportId: string; version: number; sourceRevision: number };
export type DiaryPage = {
  title: string;
  body: string;
  imageUrl: string;
  imageSource?: 'DEFAULT' | 'GENERATED';
  alt?: string;
};
export type Job = {
  jobId: string;
  exportId: string;
  version: number;
  state: 'QUEUED' | 'RUNNING' | 'FAILED' | 'EXPIRED' | 'SUCCEEDED';
  result: DiaryPage[] | null;
  remaining: number;
};
export type Journey = ExportRef & {
  title: string;
  startDate: string;
  endDate: string;
  coverUrl: string | null;
  diary: Pick<Job, 'jobId' | 'state'> | null;
};
export type Shelf = { items: Journey[]; nextCursor: string | null; diaryRemaining: number | null };
export type ExportPort = {
  reviewPlan(id: string, revision: number, signal: AbortSignal): Promise<ReviewSnapshot>;
  saveExport(room: string, id: string, revision: number, opId: string): Promise<ExportRef>;
  listExports(cursor: string | undefined, signal: AbortSignal): Promise<Shelf>;
  getExport(ref: ExportRef, signal: AbortSignal): Promise<ReviewSnapshot>;
  requestDiary(ref: ExportRef, opId: string): Promise<Job>;
  getDiary(jobId: string, signal: AbortSignal): Promise<Job>;
  getDiaryArt(jobId: string, page: number, art: DiaryPage, signal: AbortSignal): Promise<Blob>;
};
