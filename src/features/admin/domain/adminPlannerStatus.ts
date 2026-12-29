export const plannerStates = ['OK', 'WARNING', 'CRITICAL', 'UNKNOWN'] as const;
export const plannerSubscribers = ['LOCAL_ONLY', 'CONNECTING', 'SUBSCRIBED', 'DISCONNECTED'] as const;
export const plannerCounters = [
  'PUBLISH_RETRY', 'SUBSCRIBER_FAILURE', 'DELIVERY_FAILURE',
  'CURSOR_DROP', 'SERVER_ERROR', 'CONFLICT',
] as const;

export interface AdminPlannerStatus {
  state: (typeof plannerStates)[number];
  subscriber: (typeof plannerSubscribers)[number];
  localSockets: number;
  localPlans: number;
  sampledAt: string | null;
  pending: number | null;
  oldestSeconds: number | null;
  sinceStart: Record<(typeof plannerCounters)[number], number>;
}
