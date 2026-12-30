import type { components } from '@/types/api.generated';

export type JourneyCredits = components['schemas']['JourneyCreditBalance'];

export interface CreditsRepository {
  getBalance(): Promise<JourneyCredits>;
  isGuestError(error: unknown): boolean;
  isUnavailableError(error: unknown): boolean;
}
