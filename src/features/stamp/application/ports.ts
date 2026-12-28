import type {
  CheckInResponse,
  StampBookResponse,
  StampCatalogResponse,
  StampLeaderboardResponse,
  StampRankingStatusResponse,
  StampEligibilityResponse,
  StampListeningRequest,
  StampListeningResponse,
  StampRewardCode,
  StampRewardProgress,
  EquipableStampRewardSlot,
} from '../domain/models';

export interface CheckInPosition {
  latitude: number;
  longitude: number;
  accuracyMeters: number;
}

export interface StampRepository {
  getCatalog(): Promise<StampCatalogResponse>;
  getMyStampBook(signal?: AbortSignal): Promise<StampBookResponse>;
  checkIn(placeId: string, body: CheckInPosition, idempotencyKey: string, signal?: AbortSignal): Promise<CheckInResponse>;
  getLeaderboard(limit?: number): Promise<StampLeaderboardResponse>;
  getMyRanking(): Promise<StampRankingStatusResponse>;
  updateRankingParticipation(participating: boolean): Promise<StampRankingStatusResponse>;
  getEligibility(placeIds: string[]): Promise<StampEligibilityResponse>;
  getRewards(signal?: AbortSignal): Promise<StampRewardProgress>;
  claimReward(code: StampRewardCode, equip: boolean, idempotencyKey: string, signal?: AbortSignal): Promise<StampRewardProgress>;
  setRewardEquipment(
    slot: EquipableStampRewardSlot,
    code: StampRewardCode | null,
    idempotencyKey: string,
    signal?: AbortSignal,
  ): Promise<StampRewardProgress>;
  trackListening(
    body: StampListeningRequest,
    idempotencyKey: string,
    signal?: AbortSignal,
  ): Promise<StampListeningResponse>;
}

export interface PositionProvider {
  getCurrentPosition(): Promise<CheckInPosition>;
}

export interface LegacyStampStorage {
  removeLegacyStampData(): void;
}
