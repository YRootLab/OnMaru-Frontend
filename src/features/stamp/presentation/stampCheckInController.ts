import type { CheckInResponse, StampDef, StampSummary } from '../domain/models';

interface ExecuteStampCheckInOptions {
  loggedIn: boolean;
  placeId: string;
  runCheckIn: (placeId: string) => Promise<CheckInResponse>;
  recordSuccess: (placeId: string, summary: StampSummary) => void;
  refreshBook: () => Promise<unknown>;
  resolveAwards: (response: CheckInResponse) => StampDef[];
  enqueueAwards: (stamps: StampDef[]) => void;
  claimCelebration: (checkInId: string) => boolean;
  signal?: AbortSignal;
}

export type StampCheckInOutcome =
  | { kind: 'login-required' }
  | { kind: 'duplicate'; response: CheckInResponse }
  | { kind: 'recorded'; response: CheckInResponse }
  | { kind: 'awarded'; response: CheckInResponse; awardCount: number };

export async function executeStampCheckIn(
  options: ExecuteStampCheckInOptions,
): Promise<StampCheckInOutcome> {
  if (!options.loggedIn) return { kind: 'login-required' };

  const response = await options.runCheckIn(options.placeId);
  options.signal?.throwIfAborted();
  options.recordSuccess(options.placeId, response.summary);

  if (response.checkIn.alreadyCheckedIn) {
    await options.refreshBook().catch(() => undefined);
    return { kind: 'duplicate', response };
  }

  const awards = options.claimCelebration(response.checkIn.id)
    ? options.resolveAwards(response)
    : [];
  if (awards.length > 0) options.enqueueAwards(awards);
  await options.refreshBook().catch(() => undefined);

  if (awards.length > 0) {
    return { kind: 'awarded', response, awardCount: awards.length };
  }
  return { kind: 'recorded', response };
}

type CheckInNotice = 'close' | 'duplicate' | 'limit' | 'network' | 'location';

export function checkInNotice(outcome?: string): CheckInNotice | undefined {
  if (outcome === 'recorded' || outcome === 'awarded') return 'close';
  if (outcome === 'duplicate') return 'duplicate';
  if (outcome === 'CHECK_IN_RATE_LIMITED') return 'limit';
  if (outcome === 'SERVICE_UNAVAILABLE') return 'network';
  if (outcome?.includes('LOCATION') || outcome === 'OUTSIDE_CHECK_IN_RADIUS') return 'location';
}
