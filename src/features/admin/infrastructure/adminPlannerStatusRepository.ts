import { apiRequest, getApiRootBaseUrl } from '@/lib/api/client';
import { isOnmaruApiError, isRecord } from '@/lib/api/errors';
import type { ReadPlannerStatus } from '../application/adminPlannerStatus';
import {
  plannerCounters, plannerStates, plannerSubscribers, type AdminPlannerStatus,
} from '../domain/adminPlannerStatus';

function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

export function decodePlannerStatus(value: unknown): AdminPlannerStatus {
  if (!isRecord(value)) throw new Error('Invalid planner status');
  const state = plannerStates.find((item) => item === value.state);
  const subscriber = plannerSubscribers.find((item) => item === value.subscriber);
  const { localSockets, localPlans, sinceStart, sampledAt, pending, oldestSeconds } = value;
  if (!state || !subscriber || !isCount(localSockets) || !isCount(localPlans) ||
      !isRecord(sinceStart) ||
      !plannerCounters.every((counter) => isCount(sinceStart[counter])) ||
      (sampledAt != null && (typeof sampledAt !== 'string' || !Number.isFinite(Date.parse(sampledAt)))) ||
      (pending != null && !isCount(pending)) ||
      (oldestSeconds != null &&
        (typeof oldestSeconds !== 'number' || !Number.isFinite(oldestSeconds) || oldestSeconds < 0))) {
    throw new Error('Invalid planner status');
  }
  return {
    state, subscriber, localSockets, localPlans, sampledAt: sampledAt ?? null,
    pending: pending ?? null, oldestSeconds: oldestSeconds ?? null,
    sinceStart: Object.fromEntries(plannerCounters.map((key) => [key, sinceStart[key]])) as AdminPlannerStatus['sinceStart'],
  };
}

export const readAdminPlannerStatus: ReadPlannerStatus = async (signal) => {
  const base = getApiRootBaseUrl();
  if (!base) return { kind: 'failed' };
  try {
    const payload = await apiRequest<unknown>(
      base.endsWith('/api/v1') ? '/admin/dashboard/planner' : '/api/v1/admin/dashboard/planner',
      { rootPath: true, cache: 'no-store', signal, retry: false, timeoutMs: 10_000 },
    );
    return { kind: 'success', data: decodePlannerStatus(payload) };
  } catch (error) {
    if (isOnmaruApiError(error)) {
      if (error.status === 401) return { kind: 'unauthorized' };
      if (error.status === 403) return { kind: 'forbidden' };
    }
    return { kind: 'failed' };
  }
};
