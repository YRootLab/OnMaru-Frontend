import { distanceInMeters } from '../utils/geo';
import type { SorimaruStorySummary } from '../../sorimaru-audio/domain/sorimaruStory';

export type Point = { lat: number; lng: number };
export type Stop = Point & {
  id: string;
  name: string;
  kind?: 'CAFE' | 'FOOD' | 'SIGHT';
  story?: SorimaruStorySummary;
};
export type PlanDay = {
  dayId: string;
  dayVersion: number;
  date: string;
  stops: { stopId: string; name: string; point: Point | null; placeId: string | null }[];
};
export type Plan = {
  meta: { planRevision: number; metaVersion: number; title: string };
  days: PlanDay[];
  nextCursor: string | null;
};

export function walkOptions(start: Stop, candidates: Stop[]) {
  const used = [start];
  for (const kind of ['SIGHT', 'CAFE', 'FOOD']) {
    const last = used[used.length - 1];
    const choices = candidates.filter(
      (p) =>
        p.kind === kind &&
        distanceInMeters(start, p) <= 500 &&
        used.every(
          (s) => s.id !== p.id && s.name.trim() !== p.name.trim() && distanceInMeters(s, p) >= 25,
        ),
    );
    choices.sort((a, b) => distanceInMeters(last, a) - distanceInMeters(last, b));
    if (choices[0]) used.push(choices[0]);
  }
  return used;
}

export function appendWalk(plan: Plan, day: PlanDay, stops: Stop[], uuid: () => string) {
  const last = day.stops.at(-1);
  const additions = stops.filter(
    (p) =>
      !day.stops.some(
        (s) => s.placeId === p.id || (s.name === p.name && s.point && distanceInMeters(s.point, p) < 10),
      ),
  );
  const ids = additions.map(() => uuid());
  return {
    opId: uuid(),
    baseRevision: plan.meta.planRevision,
    expectedMetaVersion: plan.meta.metaVersion,
    expectedDayVersions: { [day.dayId]: day.dayVersion },
    leaseProofs: [],
    operations: additions.map((p, i) => ({
      type: 'addVisit',
      clientId: ids[i],
      toDayId: day.dayId,
      place: p.id.startsWith('p-tourapi-')
        ? { placeId: p.id }
        : { custom: { name: p.name, kind: p.kind ?? 'SIGHT', point: { lat: p.lat, lng: p.lng } } },
      anchor: {
        afterStopId: i ? null : (last?.stopId ?? null),
        beforeStopId: null,
        ...(i ? { afterClientId: ids[i - 1] } : {}),
      },
      incomingLeg: i || last ? { mode: 'WALK', travelMin: null } : null,
      outgoingLeg: null,
      stayMin: 30,
      fixedStartMin: null,
      costKrw: null,
      memo: p.story ? '소리마루 · ' + p.story.title : null,
    })),
  };
}
