export interface PlanChange {
  revision: number;
  opId: string;
  changedDayIds: string[];
  metaChanged: boolean;
}

export interface ChangePage {
  items: PlanChange[];
  throughRevision: number;
  hasMore: boolean;
}

export interface RevisionState {
  confirmedRevision: number;
  requestedRevision: number;
  confirmedOpIds: ReadonlySet<string>;
}

export type RevisionEffect =
  | { type: "ignore" }
  | { type: "read"; revision: number }
  | { type: "changes"; after: number; targetRevision: number };

export function acceptRevisionSignal(
  state: RevisionState,
  signal: { revision: number; opId?: string },
): { state: RevisionState; effect: RevisionEffect } {
  if (
    signal.revision <= state.confirmedRevision ||
    signal.revision <= state.requestedRevision ||
    (signal.opId !== undefined && state.confirmedOpIds.has(signal.opId))
  ) {
    return { state, effect: { type: "ignore" } };
  }

  const effect: RevisionEffect =
    signal.revision === state.confirmedRevision + 1
      ? { type: "read", revision: signal.revision }
      : {
          type: "changes",
          after: state.confirmedRevision,
          targetRevision: signal.revision,
        };

  return {
    state: { ...state, requestedRevision: signal.revision },
    effect,
  };
}

export function confirmRevision(
  state: RevisionState,
  revision: number,
  opIds: Iterable<string> = [],
): RevisionState {
  if (revision < state.confirmedRevision) return state;
  const confirmedOpIds = new Set(state.confirmedOpIds);
  for (const opId of opIds) confirmedOpIds.add(opId);
  return {
    confirmedRevision: revision,
    requestedRevision: Math.max(state.requestedRevision, revision),
    confirmedOpIds,
  };
}

/** Allow PLAN_HEAD or a reconnect to retry a failed read of the latest request. */
export function releaseRevisionRequest(
  state: RevisionState,
  revision: number,
): RevisionState {
  if (
    revision !== state.requestedRevision ||
    revision <= state.confirmedRevision
  )
    return state;
  return { ...state, requestedRevision: state.confirmedRevision };
}

export interface RecoverySummary {
  kind: "changes" | "full-read";
  throughRevision: number;
  changedDayIds: string[];
  metaChanged: boolean;
}

/** Validates a contiguous changes history; any hole falls back to readPlan. */
export function summarizeRecovery(
  afterRevision: number,
  targetRevision: number,
  pages: ChangePage[],
): RecoverySummary {
  let expectedRevision = afterRevision + 1;
  let throughRevision = afterRevision;
  let metaChanged = false;
  const changedDayIds = new Set<string>();

  for (const page of pages) {
    for (const change of page.items) {
      if (change.revision !== expectedRevision) {
        return {
          kind: "full-read",
          throughRevision,
          changedDayIds: [],
          metaChanged: true,
        };
      }
      throughRevision = change.revision;
      expectedRevision += 1;
      metaChanged ||= change.metaChanged;
      change.changedDayIds.forEach((dayId) => changedDayIds.add(dayId));
    }
    if (page.throughRevision !== throughRevision) {
      return {
        kind: "full-read",
        throughRevision,
        changedDayIds: [],
        metaChanged: true,
      };
    }
    if (!page.hasMore) break;
  }

  if (throughRevision < targetRevision) {
    return {
      kind: "full-read",
      throughRevision,
      changedDayIds: [],
      metaChanged: true,
    };
  }

  return {
    kind: "changes",
    throughRevision,
    changedDayIds: [...changedDayIds],
    metaChanged,
  };
}

export interface PlanStop {
  stopId: string;
  placeId: string | null;
  position: number;
  point: { lat: number; lng: number } | null;
}

export interface PlanDay {
  dayId: string;
  date: string;
  stops: PlanStop[];
}

export function normalizePlanDays(days: PlanDay[]): PlanDay[] {
  return [...days]
    .map((day) => ({
      ...day,
      stops: [...day.stops].sort((a, b) => a.position - b.position),
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function createPlanView(days: PlanDay[]) {
  const list = normalizePlanDays(days).flatMap((day) =>
    day.stops.map((stop) => ({ dayId: day.dayId, ...stop })),
  );
  const map = list.filter((stop) => stop.point !== null);
  return { list, map };
}
