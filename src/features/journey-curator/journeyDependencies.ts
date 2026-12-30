import type { ConversationRepository } from './application/conversationRepository';
import type { CreditsRepository } from './application/creditsRepository';
import { conversationHttpRepository } from './infrastructure/conversationHttpRepository';
import { getJourneyCredits, isCreditsUnavailableError, isGuestCreditsError } from './api/journeyCreditsApi';

export const conversationRepository: ConversationRepository = conversationHttpRepository;
export const creditsRepository: CreditsRepository = {
  getBalance: getJourneyCredits,
  isGuestError: isGuestCreditsError,
  isUnavailableError: isCreditsUnavailableError,
};
