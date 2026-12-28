import type { AdminPlannerStatus } from '../../domain/adminPlannerStatus';

export const adminPlannerStatusExamples = {
  OK: {
    state: 'OK', subscriber: 'SUBSCRIBED', localSockets: 9, localPlans: 3,
    sampledAt: '2026-12-28T08:20:55Z', pending: 0, oldestSeconds: 0,
    sinceStart: { PUBLISH_RETRY: 0, SUBSCRIBER_FAILURE: 0, DELIVERY_FAILURE: 0, CURSOR_DROP: 0, SERVER_ERROR: 0, CONFLICT: 0 },
  },
  WARNING: {
    state: 'WARNING', subscriber: 'DISCONNECTED', localSockets: 9, localPlans: 3,
    sampledAt: '2026-12-28T08:20:55Z', pending: 1, oldestSeconds: 6,
    sinceStart: { PUBLISH_RETRY: 0, SUBSCRIBER_FAILURE: 1, DELIVERY_FAILURE: 0, CURSOR_DROP: 0, SERVER_ERROR: 0, CONFLICT: 0 },
  },
  CRITICAL: {
    state: 'CRITICAL', subscriber: 'SUBSCRIBED', localSockets: 9, localPlans: 3,
    sampledAt: '2026-12-28T08:20:55Z', pending: 42, oldestSeconds: 35,
    sinceStart: { PUBLISH_RETRY: 0, SUBSCRIBER_FAILURE: 0, DELIVERY_FAILURE: 0, CURSOR_DROP: 0, SERVER_ERROR: 0, CONFLICT: 0 },
  },
  UNKNOWN: {
    state: 'UNKNOWN', subscriber: 'CONNECTING', localSockets: 9, localPlans: 3,
    sampledAt: null, pending: null, oldestSeconds: null,
    sinceStart: { PUBLISH_RETRY: 0, SUBSCRIBER_FAILURE: 0, DELIVERY_FAILURE: 0, CURSOR_DROP: 0, SERVER_ERROR: 0, CONFLICT: 0 },
  },
} satisfies Record<string, AdminPlannerStatus>;
