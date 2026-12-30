export type Trip = { planId: string; roomId: string; title: string; startDate: string; endDate: string };
export type Day = {
  dayId: string;
  date: string;
  dayVersion: number;
  stops: {
    stopId: string;
    stopVersion?: number;
    name: string;
    arrivalMin: number | null;
    fixedStartMin?: number | null;
    point?: { lat: number; lng: number } | null;
    kind?: string;
    placeId?: string | null;
    stayMin?: number;
    costKrw?: number | null;
    memo?: string | null;
    memoVersion?: number;
    departureMin?: number | null;
  }[];
  legs?: { fromStopId: string; toStopId: string; mode: string; travelMin: number | null }[];
};
export type Page = {
  roomId: string;
  meta: Omit<Trip, 'roomId'> & { planRevision: number; metaVersion: number };
  summary: Pick<Day, 'dayId' | 'date'>[];
  days: Day[];
};
export type Place = {
  placeId: string;
  catalogRevisionId?: string;
  name: string;
  address: string;
  lat?: number;
  lng?: number;
  category?: string;
};
export type ManualVisit = {
  source: 'MANUAL';
  point?: { lat: number; lng: number };
  name: string;
  category: 'HANOK' | 'FOOD' | 'CAFE' | 'STAY' | 'SIGHT' | 'OTHER';
};
export type NewVisit = Place | ManualVisit;

export function manualVisit(input: string, category: ManualVisit['category'] = 'OTHER'): ManualVisit | undefined {
  const name = input.trim();
  if (!name || name.length > 80 || /\p{Cc}/u.test(name)) return;
  return { source: 'MANUAL', name, category };
}

function visitReference(place: NewVisit) {
  if ('placeId' in place) {
    return { placeId: place.placeId, catalogRevisionId: place.catalogRevisionId };
  }
  const manual = manualVisit(place.name, place.category);
  if (!manual || place.source !== 'MANUAL') throw new Error('Invalid manual place');
  return { custom: { name: manual.name, kind: manual.category, point: place.point ?? null } };
}
export type LeaseProof = { stopId: string; sessionId: string; leaseId: string };
export type VisitInput = {
  stayMin: number;
  fixedStartMin: number | null;
  costKrw: number | null;
  memo: string | null;
};
export type Edit =
  | {
      type: 'updateVisit';
      dayId: string;
      stopId: string;
      expectedStopVersion: number;
      stayMin: number;
      fixedStartMin: number | null;
      costKrw: number | null;
    }
  | {
      type: 'removeVisit';
      fromDayId: string;
      stopId: string;
      expectedStopVersion: number;
      bridgeLeg: { mode: 'WALK'; travelMin: null } | null;
    };
export type Command = Omit<ReturnType<typeof appendVisit>, 'operations' | 'leaseProofs'> & {
  operations: (ReturnType<typeof appendVisit>['operations'][number] | Edit)[];
  leaseProofs: LeaseProof[];
};
export type Preview = {
  opId: string;
  atRevision: number;
  days: {
    dayId: string;
    visits: { visitKey: string; arrivalMin: number | null; departureMin: number | null }[];
  }[];
};
export type RoomMember = {
  memberId: string;
  displayName: string;
  role: 'OWNER' | 'MEMBER';
  online: boolean;
  // Not sent by the server yet. Without them the avatar falls back to the first letter.
  characterId?: string;
  backgroundId?: string;
};
export type Signal =
  | { type: 'welcome'; self: string }
  | { type: 'membersChanged' }
  | { type: 'presence'; memberId: string; online: boolean }
  | { type: 'ready'; revision: number; sessionId: string }
  | { type: 'head'; revision: number }
  | { type: 'closed' };

export interface Planner {
  roomMembers?(roomId: string, signal: AbortSignal): Promise<RoomMember[]>;
  cursors?(trip: Trip): import('./cursors').CursorChannel;
  list(cursor?: string, signal?: AbortSignal): Promise<{ items: Trip[]; nextCursor: string | null }>;
  read(id: string, day?: string, signal?: AbortSignal): Promise<Page>;
  search(
    query: string,
    page: number,
    signal: AbortSignal,
  ): Promise<{ items: Place[]; coverage: string; hasMore: boolean }>;
  preview(id: string, command: Command): Promise<Preview>;
  save(id: string, command: Command): Promise<{ opId: string; planRevision: number }>;
  changes(
    id: string,
    after: number,
    signal: AbortSignal,
  ): Promise<{ items: { revision: number }[]; throughRevision: number; hasMore: boolean }>;
  subscribe(trip: Trip, receive: (signal: Signal) => void): () => void;
}

export function appendVisit(
  page: Page,
  day: Day,
  place: NewVisit,
  stayMin: number,
  fixedStartMin: number | null,
  opId: string,
  clientId: string,
  costKrw: number | null = null,
  memo: string | null = null,
) {
  const last = day.stops.at(-1);
  return {
    opId,
    baseRevision: page.meta.planRevision,
    expectedMetaVersion: page.meta.metaVersion,
    expectedDayVersions: { [day.dayId]: day.dayVersion },
    leaseProofs: [],
    operations: [
      {
        type: 'addVisit' as const,
        clientId,
        toDayId: day.dayId,
        place: visitReference(place),
        anchor: { afterStopId: last?.stopId ?? null, beforeStopId: null },
        incomingLeg: last ? { mode: 'WALK' as const, travelMin: null } : null,
        outgoingLeg: null,
        stayMin,
        fixedStartMin,
        costKrw,
        memo,
      },
    ],
  };
}

export function editVisit(
  page: Page,
  day: Day,
  stopId: string,
  input: VisitInput,
  leaseProofs: LeaseProof[],
  opId: string,
  remove: boolean,
): Command {
  const index = day.stops.findIndex((s) => s.stopId === stopId);
  const version = day.stops[index]?.stopVersion;
  if (!version || !leaseProofs.some((proof) => proof.stopId === stopId)) throw Error('Missing edit lease');
  const operation: Edit = remove
    ? {
        type: 'removeVisit',
        fromDayId: day.dayId,
        stopId,
        expectedStopVersion: version,
        bridgeLeg: index > 0 && index < day.stops.length - 1 ? { mode: 'WALK', travelMin: null } : null,
      }
    : {
        type: 'updateVisit',
        dayId: day.dayId,
        stopId,
        expectedStopVersion: version,
        stayMin: input.stayMin,
        fixedStartMin: input.fixedStartMin,
        costKrw: input.costKrw,
      };
  return {
    opId,
    baseRevision: page.meta.planRevision,
    expectedMetaVersion: page.meta.metaVersion,
    expectedDayVersions: { [day.dayId]: day.dayVersion },
    leaseProofs,
    operations: [operation],
  };
}

// The editor and the map must display the same revision, including trips longer than one week.
export async function readSchedule(api: Pick<Planner, 'read'>, trip: Trip, signal: AbortSignal) {
  const first = await api.read(trip.planId, undefined, signal);
  const { summary, meta } = first;
  if (
    first.roomId !== trip.roomId ||
    meta.planId !== trip.planId ||
    !Number.isSafeInteger(meta.planRevision) ||
    !Array.isArray(summary) ||
    !summary.length ||
    summary.length > 60 ||
    !Number.isFinite(Date.parse(meta.startDate)) ||
    summary.some((d, i) => Date.parse(d.date) !== Date.parse(meta.startDate) + i * 86400000) ||
    new Set(summary.map((d) => d.dayId)).size !== summary.length
  )
    throw Error('Invalid schedule');
  const days = new Map<string, Day>();
  let page = first;
  for (;;) {
    signal.throwIfAborted();
    if (
      page.roomId !== first.roomId ||
      page.meta.planId !== meta.planId ||
      page.meta.planRevision !== meta.planRevision
    )
      throw Object.assign(Error('Snapshot changed'), { status: 409 });
    for (const day of page.days) {
      if (!Array.isArray(day.stops) || !summary.some((d) => d.dayId === day.dayId && d.date === day.date))
        throw Error('Invalid day');
      days.set(day.dayId, day);
    }
    const missing = summary.find((d) => !days.has(d.dayId));
    if (!missing) return { ...first, days: summary.map((d) => days.get(d.dayId)!) };
    page = await api.read(trip.planId, missing.dayId, signal);
    if (!page.days.some((d) => d.dayId === missing.dayId)) throw Error('Missing day');
  }
}

export async function catchUp(
  api: Pick<Planner, 'changes'>,
  id: string,
  revision: number,
  target: number,
  signal: AbortSignal,
) {
  while (revision + 1 < target) {
    const changes = await api.changes(id, revision, signal);
    if (
      !changes.items.every((item, index) => item.revision === revision + index + 1) ||
      changes.throughRevision !== revision + changes.items.length ||
      changes.throughRevision <= revision
    )
      return;
    revision = changes.throughRevision;
    if (!changes.hasMore) return;
  }
}
export type PlanAnswer = { threadId: string; opId: string; dayId: string; answer: string; items: Place[] };
export type Question = {
  opId: string;
  dayId: string;
  question: string;
  search: { page: number; query: string };
};
export type RoomPlan = { roomId: string; planId: string; planRevision: number };
export interface PlannerActions extends Planner {
  createRoom(): Promise<string>;
  createPlan(
    room: string,
    body: { title: string; startDate: string; endDate: string; opId: string; timeZone: 'Asia/Seoul' },
  ): Promise<RoomPlan>;
  findRoomPlan(room: string): Promise<RoomPlan>;
  history(
    id: string,
    before?: string,
    signal?: AbortSignal,
  ): Promise<{
    items: { cursor: string; threadId: string; question: string; response: PlanAnswer }[];
    nextCursor: string | null;
  }>;
  ask(id: string, thread: string, body: Question): Promise<PlanAnswer>;
  suggest(id: string, dayId: string, query: string): Promise<{ items: Place[]; dayId: string }>;
}
