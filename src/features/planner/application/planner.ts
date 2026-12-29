export type Trip = { planId: string; roomId: string; title: string; startDate: string; endDate: string };
export type Day = { dayId: string; date: string; dayVersion: number; stops: { stopId: string; name: string; arrivalMin: number }[] };
export type Page = {
  roomId: string;
  meta: Omit<Trip, 'roomId'> & { planRevision: number; metaVersion: number };
  summary: Pick<Day, 'dayId' | 'date'>[];
  days: Day[];
};
export type Place = { placeId: string; catalogRevisionId?: string; name: string; address: string };
export type Command = ReturnType<typeof appendVisit>;
export type Preview = { opId: string; atRevision: number; days: { dayId: string; visits: { visitKey: string; arrivalMin: number; departureMin: number }[] }[] };
export type Signal = { type: 'ready' | 'head'; revision: number } | { type: 'closed' } | { type: 'ended' };

export interface Planner {
  list(cursor?: string, signal?: AbortSignal): Promise<{ items: Trip[]; nextCursor: string | null }>;
  read(id: string, day?: string, signal?: AbortSignal): Promise<Page>;
  search(query: string, page: number, signal: AbortSignal): Promise<{ items: Place[]; coverage: string; hasMore: boolean }>;
  preview(id: string, command: Command): Promise<Preview>;
  save(id: string, command: Command): Promise<{ opId: string; planRevision: number }>;
  changes(id: string, after: number, signal: AbortSignal): Promise<{ items: { revision: number }[]; throughRevision: number; hasMore: boolean }>;
  subscribe(trip: Trip, receive: (signal: Signal) => void): () => void;
}

export function appendVisit(page: Page, day: Day, place: Place, stayMin: number, fixedStartMin: number | null, opId: string, clientId: string) {
  const last = day.stops.at(-1);
  return {
    opId, baseRevision: page.meta.planRevision, expectedMetaVersion: page.meta.metaVersion,
    expectedDayVersions: { [day.dayId]: day.dayVersion }, leaseProofs: [],
    operations: [{
      type: 'addVisit' as const, clientId, toDayId: day.dayId,
      place: { placeId: place.placeId, catalogRevisionId: place.catalogRevisionId },
      anchor: { afterStopId: last?.stopId ?? null, beforeStopId: null },
      incomingLeg: last ? { mode: 'WALK' as const, travelMin: null } : null,
      outgoingLeg: null, stayMin, fixedStartMin, costKrw: null, memo: null,
    }],
  };
}

export async function catchUp(api: Pick<Planner, 'changes'>, id: string, revision: number, target: number, signal: AbortSignal) {
  if (revision + 1 >= target) return;
  while (!signal.aborted && revision < target) {
    const changes = await api.changes(id, revision, signal);
    if (!changes.items.every((item, index) => item.revision === revision + index + 1)
      || changes.throughRevision !== revision + changes.items.length
      || changes.throughRevision <= revision) return;
    revision = changes.throughRevision;
    if (!changes.hasMore) return;
  }
}
