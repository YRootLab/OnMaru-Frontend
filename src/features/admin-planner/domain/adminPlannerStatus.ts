export type AdminPlannerState = "OK" | "WARNING" | "CRITICAL" | "UNKNOWN";
export type AdminPlannerSubscriber =
  "LOCAL_ONLY" | "CONNECTING" | "SUBSCRIBED" | "DISCONNECTED";

export const ADMIN_PLANNER_COUNTERS = [
  "PUBLISH_RETRY",
  "SUBSCRIBER_FAILURE",
  "DELIVERY_FAILURE",
  "CURSOR_DROP",
  "SERVER_ERROR",
  "CONFLICT",
] as const;

export type AdminPlannerCounter = (typeof ADMIN_PLANNER_COUNTERS)[number];

export interface AdminPlannerStatus {
  state: AdminPlannerState;
  subscriber: AdminPlannerSubscriber;
  localSockets: number;
  localPlans: number;
  sampledAt: string | null;
  pending: number | null;
  oldestSeconds: number | null;
  sinceStart: Record<AdminPlannerCounter, number>;
}

const states: readonly string[] = ["OK", "WARNING", "CRITICAL", "UNKNOWN"];
const subscribers: readonly string[] = [
  "LOCAL_ONLY",
  "CONNECTING",
  "SUBSCRIBED",
  "DISCONNECTED",
];

function isNonNegativeNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

export function parseAdminPlannerStatus(value: unknown): AdminPlannerStatus {
  if (typeof value !== "object" || value === null)
    throw new Error("Invalid planner status payload");
  const payload = value as Record<string, unknown>;
  const counters = payload.sinceStart;
  if (
    typeof payload.state !== "string" ||
    !states.includes(payload.state) ||
    typeof payload.subscriber !== "string" ||
    !subscribers.includes(payload.subscriber) ||
    !isNonNegativeNumber(payload.localSockets) ||
    !Number.isInteger(payload.localSockets) ||
    !isNonNegativeNumber(payload.localPlans) ||
    !Number.isInteger(payload.localPlans) ||
    typeof counters !== "object" ||
    counters === null
  )
    throw new Error("Invalid planner status payload");

  for (const key of ADMIN_PLANNER_COUNTERS) {
    const counter = (counters as Record<string, unknown>)[key];
    if (!isNonNegativeNumber(counter) || !Number.isInteger(counter))
      throw new Error("Invalid planner status payload");
  }
  const nullableNumber = (candidate: unknown) =>
    candidate === null ||
    candidate === undefined ||
    isNonNegativeNumber(candidate);
  if (
    !nullableNumber(payload.pending) ||
    !nullableNumber(payload.oldestSeconds)
  )
    throw new Error("Invalid planner status payload");
  if (
    payload.sampledAt !== null &&
    payload.sampledAt !== undefined &&
    typeof payload.sampledAt !== "string"
  ) {
    throw new Error("Invalid planner status payload");
  }

  return {
    state: payload.state as AdminPlannerState,
    subscriber: payload.subscriber as AdminPlannerSubscriber,
    localSockets: payload.localSockets,
    localPlans: payload.localPlans,
    sampledAt: (payload.sampledAt as string | null | undefined) ?? null,
    pending: (payload.pending as number | null | undefined) ?? null,
    oldestSeconds: (payload.oldestSeconds as number | null | undefined) ?? null,
    sinceStart: counters as Record<AdminPlannerCounter, number>,
  };
}
