import { apiRequest, getApiV1BaseUrl, USE_MOCK, type ApiRequestOptions } from '@/lib/api/client';
import type { ExportPort, ExportRef, Job, ReviewSnapshot, Shelf } from '../application/port';
const shelf = '/me/trip-plan-exports';
const jobs = '/me/diary-jobs/';
function id(value: string) {
  if (!/^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(value)) throw Error('Invalid id');
  return value;
}
async function data<T>(path: string, options: ApiRequestOptions) {
  if (USE_MOCK) throw Error('Unavailable');
  const response = await apiRequest<{ schemaVersion: string; data: T }>(path, {
    cache: 'no-store',
    retry: false,
    ...options,
  });
  if (response?.schemaVersion !== '1.2' || !response.data) throw Error('Invalid response');
  return response.data;
}
function snapshot(value: ReviewSnapshot) {
  const { meta, days, summary, totals } = value;
  if (
    !id(meta.planId) ||
    typeof meta.title !== 'string' ||
    !Number.isInteger(meta.planRevision) ||
    !Number.isInteger(totals.unknownLegCount) ||
    !Array.isArray(days) ||
    !days.length ||
    days.length !== summary.length ||
    days.length !== (Date.parse(meta.endDate) - Date.parse(meta.startDate)) / 86400000 + 1 ||
    !days.every(
      (d, i) =>
        d.dayId === summary[i].dayId &&
        Date.parse(d.date) === Date.parse(meta.startDate) + i * 86400000 &&
        Array.isArray(d.legs) &&
        Array.isArray(d.stops) &&
        d.stops.every(
          (s) =>
            typeof s.name === 'string' &&
            typeof s.stopId === 'string' &&
            Number.isFinite(s.stayMin) &&
            (s.arrivalMin === null || Number.isFinite(s.arrivalMin)),
        ),
    )
  )
    throw Error('Invalid review');
  return value;
}
function validRef(ref: ExportRef) {
  return id(ref.exportId) && Number.isInteger(ref.version) && Number.isInteger(ref.sourceRevision);
}
function job(j: Job) {
  if (
    !id(j.jobId) ||
    !id(j.exportId) ||
    !Number.isInteger(j.version) ||
    !Number.isInteger(j.remaining) ||
    !['QUEUED', 'RUNNING', 'FAILED', 'EXPIRED', 'SUCCEEDED'].includes(j.state) ||
    (j.state === 'SUCCEEDED' &&
      (!Array.isArray(j.result) ||
        !j.result.length ||
        !j.result.every(
          (p) => typeof p.title === 'string' && typeof p.body === 'string' && typeof p.imageUrl === 'string',
        )))
  )
    throw Error('Invalid job');
  return j;
}
export const exportApi: ExportPort = {
  async reviewPlan(key, revision, signal) {
    const review = snapshot(
      await data<ReviewSnapshot>('/trip-plans/' + id(key) + '/review', { params: { revision }, signal }),
    );
    if (review.meta.planId !== key || review.meta.planRevision !== revision) throw Error('Stale review');
    return review;
  },
  async saveExport(room, key, revision, opId) {
    const ref = await data<ExportRef>('/map-rooms/' + id(room) + '/trip-plan-exports', {
      method: 'POST',
      csrf: true,
      body: {
        opId,
        planId: id(key),
        expectedRevision: revision,
        replaceExportId: null,
        expectedExportVersion: null,
      },
    });
    if (!validRef(ref) || ref.sourceRevision !== revision) throw Error('Invalid export');
    return ref;
  },
  async listExports(cursor, signal) {
    const list = await data<Shelf>(shelf, { params: { cursor }, signal });
    if (
      !Array.isArray(list.items) ||
      !list.items.every(
        (item) =>
          validRef(item) &&
          typeof item.title === 'string' &&
          Number.isFinite(Date.parse(item.startDate)) &&
          Number.isFinite(Date.parse(item.endDate)) &&
          (!item.diary || id(item.diary.jobId)),
      ) ||
      !(list.diaryRemaining === null || Number.isInteger(list.diaryRemaining)) ||
      !(list.nextCursor === null || typeof list.nextCursor === 'string')
    )
      throw Error('Invalid list');
    return list;
  },
  async getExport(ref, signal) {
    const result = await data<ExportRef & { snapshot: ReviewSnapshot }>(shelf + '/' + id(ref.exportId), {
      params: { version: ref.version },
      signal,
    });
    if (
      result.exportId !== ref.exportId ||
      result.version !== ref.version ||
      result.sourceRevision !== ref.sourceRevision ||
      result.snapshot.meta.planRevision !== ref.sourceRevision
    )
      throw Error('Export mismatch');
    return snapshot(result.snapshot);
  },
  async requestDiary(ref, opId) {
    const result = job(
      await data<Job>(shelf + '/' + id(ref.exportId) + '/diaries', {
        method: 'POST',
        csrf: true,
        body: { opId, version: ref.version },
      }),
    );
    if (result.exportId !== ref.exportId || result.version !== ref.version) throw Error('Job mismatch');
    return result;
  },
  async getDiary(jobId, signal) {
    const result = job(await data<Job>(jobs + id(jobId), { signal }));
    if (result.jobId !== jobId) throw Error('Job mismatch');
    return result;
  },
  async getDiaryArt(jobId, page, art, signal) {
    const base = new URL(getApiV1BaseUrl(), window.location.origin);
    const relative = art.imageUrl.startsWith('/api/v1/');
    const url = relative ? new URL(base.href + art.imageUrl.slice('/api/v1'.length)) : new URL(art.imageUrl);
    const privateArt = art.imageSource === 'GENERATED';
    if (
      USE_MOCK ||
      !art.imageUrl ||
      (!relative && url.protocol !== 'https:') ||
      url.username ||
      url.password ||
      (privateArt && (!relative || url.href !== base.href + jobs + id(jobId) + '/art/' + page))
    )
      throw Error('Unexpected art URL');
    const response = await fetch(url, {
      signal,
      credentials: privateArt ? 'include' : 'omit',
      redirect: 'error',
      cache: privateArt ? 'no-store' : 'default',
    });
    if (!response.ok || !response.headers.get('content-type')?.startsWith('image/'))
      throw Error('Invalid image');
    return response.blob();
  },
};
