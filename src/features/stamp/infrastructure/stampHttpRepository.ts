import { apiRequest, type ApiRequestOptions } from '@/lib/api/client';
import { normalizeApiError } from '@/lib/api/errors';
import type {
  CheckInResponse,
  StampBookResponse,
  StampCatalogResponse,
  StampLeaderboardResponse,
  StampRankingStatusResponse,
  StampRewardProgress,
  StampEligibilityResponse,
  StampListeningResponse,
  StampSummary,
} from '../domain/models';
import type { CheckInPosition, StampRepository } from '../application/ports';

type ApiRequester = (path: string, options?: ApiRequestOptions) => Promise<unknown>;
const member = { auth: false, cache: 'no-store' } as const;
const publicRequest = { ...member, credentials: 'omit' } as const;
const write = { ...member, csrf: true, retry: false } as const;
const idempotentWrite = { ...write, retryResponseLoss: true } as const;

function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

const rarities = ['COMMON', 'REGIONAL', 'RARE', 'LEGENDARY'];

function isStampSummary(value: unknown): value is StampSummary {
  return isRecord(value) && isCount(value.collectedCount) && isCount(value.totalCount)
    && isCount(value.visitedRegionCount) && isCount(value.requiredRegionCount)
    && isCount(value.completionRate) && value.completionRate <= 100;
}

function isStampBook(value: unknown): value is StampBookResponse {
  return isRecord(value) && value.schemaVersion === '1.3' && isStampSummary(value.summary)
    && Array.isArray(value.stamps) && value.stamps.length === value.summary.totalCount
    && value.stamps.every((row) => isRecord(row)
      && typeof row.code === 'string' && typeof row.collected === 'boolean'
      && rarities.includes(String(row.rarity))
      && (row.collectedAt === undefined || row.collectedAt === null || typeof row.collectedAt === 'string')
      && (row.triggerPlaceId === undefined || row.triggerPlaceId === null || typeof row.triggerPlaceId === 'string'))
    && new Set(value.stamps.map((row) => row.code)).size === value.stamps.length
    && value.stamps.filter((row) => row.collected).length === value.summary.collectedCount;
}

function isCheckIn(value: unknown): value is CheckInResponse {
  return isRecord(value) && value.schemaVersion === '1.3' && isStampSummary(value.summary)
    && isRecord(value.checkIn) && typeof value.checkIn.id === 'string'
    && typeof value.checkIn.placeId === 'string' && typeof value.checkIn.checkedInAt === 'string'
    && isCount(value.checkIn.distanceMeters) && typeof value.checkIn.alreadyCheckedIn === 'boolean'
    && Array.isArray(value.newAwards) && (!value.checkIn.alreadyCheckedIn || value.newAwards.length === 0)
    && value.newAwards.every((row) => isRecord(row) && typeof row.code === 'string'
      && typeof row.name === 'string' && typeof row.sealText === 'string'
      && rarities.includes(String(row.rarity)) && typeof row.collectedAt === 'string');
}

function isEligibility(value: unknown): value is StampEligibilityResponse {
  return isRecord(value) && Array.isArray(value.items) && value.items.every((row) => isRecord(row)
    && typeof row.placeId === 'string' && typeof row.eligible === 'boolean'
    && ['ELIGIBLE', 'NOT_ELIGIBLE', 'NOT_FOUND'].includes(String(row.reason))
    && Array.isArray(row.regionCodes) && row.regionCodes.every((code) => typeof code === 'string'));
}

function isListening(value: unknown): value is StampListeningResponse {
  return isRecord(value) && typeof value.sessionId === 'string' && typeof value.storyId === 'string'
    && isCount(value.positionSeconds) && typeof value.completed === 'boolean'
    && typeof value.startedAt === 'string' && typeof value.touchedAt === 'string';
}

function isStampCatalogResponse(value: unknown): value is StampCatalogResponse {
  if (!value || typeof value !== 'object') return false;

  const candidate = value as Record<string, unknown>;
  if (candidate.schemaVersion !== '1.3' || !Array.isArray(candidate.stamps)) return false;

  return candidate.stamps.every((stamp) => {
    if (!stamp || typeof stamp !== 'object') return false;
    const definition = stamp as Record<string, unknown>;
    return typeof definition.code === 'string'
      && typeof definition.name === 'string'
      && typeof definition.description === 'string'
      && typeof definition.conditionLabel === 'string'
      && typeof definition.sealText === 'string'
      && typeof definition.iconName === 'string'
      && typeof definition.color === 'string'
      && rarities.includes(String(definition.rarity))
      && ['REGION_VISIT', 'NIGHT_VISIT', 'REGION_COUNT'].includes(String(definition.conditionType))
      && (definition.requiredCount == null || isCount(definition.requiredCount))
      && (definition.regionGroup == null || typeof definition.regionGroup === 'string')
      && isCount(definition.sortOrder);
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isRewardProgress(value: unknown): value is StampRewardProgress {
  if (!isRecord(value) || !isCount(value.visitDays)
    || typeof value.creditedToday !== 'boolean' || !Array.isArray(value.rewards)) return false;
  return value.rewards.every((reward) => isRecord(reward)
    && ['smile_profile', 'hanok_cover', 'travel_postcard'].includes(String(reward.code))
    && ['PROFILE', 'COVER', 'POSTCARD'].includes(String(reward.slot))
    && (reward.requiredDays === 30 || reward.requiredDays === 90 || reward.requiredDays === 120)
    && ['LOCKED', 'AVAILABLE', 'CLAIMED'].includes(String(reward.state))
    && (reward.claimedAt === null || typeof reward.claimedAt === 'string')
    && typeof reward.equipped === 'boolean');
}

async function decode<T>(value: Promise<unknown>, validate: (data: unknown) => data is T): Promise<T> {
  const response = await value;
  if (!validate(response)) throw new Error('Invalid stamp API response');
  return response;
}

export function createStampHttpRepository(
  request: ApiRequester = apiRequest as ApiRequester,
): StampRepository {
  return {
    async getCatalog() {
      return decode(request('/stamps', {
        method: 'GET',
        ...publicRequest,
      }), isStampCatalogResponse);
    },
    getMyStampBook: (signal) => decode(request('/me/stamp-book', {
      method: 'GET',
      ...member,
      signal,
    }), isStampBook),
    checkIn: (placeId: string, body: CheckInPosition, idempotencyKey: string, signal) => (
      decode(request(`/places/${encodeURIComponent(placeId)}/check-ins`, {
        ...idempotentWrite,
        method: 'POST',
        body,
        idempotencyKey,
        signal,
        validateResponse: (status, payload) => {
          if (!isCheckIn(payload) || status !== (payload.checkIn.alreadyCheckedIn ? 200 : 201)) {
            throw normalizeApiError(502, { code: 'INVALID_STAMP_RESPONSE' });
          }
        },
      }), isCheckIn)
    ),
    getLeaderboard: (limit = 20) => request('/stamps/leaderboard', {
      method: 'GET',
      params: { limit },
      ...publicRequest,
    }) as Promise<StampLeaderboardResponse>,
    getMyRanking: () => request('/me/stamp-ranking', {
      method: 'GET',
      ...member,
    }) as Promise<StampRankingStatusResponse>,
    updateRankingParticipation: (participating: boolean) => (
      request('/me/stamp-ranking', {
        ...write,
        method: 'PUT',
        body: { participating },
      }) as Promise<StampRankingStatusResponse>
    ),
    getEligibility: (placeIds: string[]) => decode(request('/stamps/eligibility', {
      method: 'GET',
      params: { placeIds: placeIds.join(',') },
      ...publicRequest,
    }), isEligibility),
    getRewards: (signal) => decode(request('/me/stamp-rewards', {
      method: 'GET',
      ...member,
      signal,
    }), isRewardProgress),
    claimReward: (code, equip, idempotencyKey, signal) => decode(request(
      `/me/rewards/${encodeURIComponent(code)}/claim`,
      {
        ...idempotentWrite,
        method: 'POST',
        body: { equip },
        idempotencyKey,
        signal,
      },
    ), isRewardProgress),
    setRewardEquipment: (slot, code, idempotencyKey, signal) => decode(request(
      `/me/stamp-rewards/equipment/${encodeURIComponent(slot)}`,
      {
        ...idempotentWrite,
        method: 'PUT',
        body: { code },
        idempotencyKey,
        signal,
      },
    ), isRewardProgress),
    trackListening: (body, idempotencyKey, signal) => decode(request('/me/stamp-rewards/listening', {
      ...idempotentWrite,
      method: 'PUT',
      body,
      idempotencyKey,
      signal,
    }), isListening),
  };
}

export const stampHttpRepository = createStampHttpRepository();
