import type { StampEligibilityItem } from '../domain/models';
import type { StampRepository } from './ports';

const MAX_ELIGIBILITY_BATCH = 30;

export function uniquePlaceIds(placeIds: readonly string[]) {
  return [...new Set(placeIds.filter(Boolean))];
}

export function eligiblePlaceIds(items: StampEligibilityItem[], code: string) {
  return new Set(items
    .filter(item => item.eligible && item.regionCodes.includes(code))
    .map(item => item.placeId));
}

export async function loadStampEligibility(
  repository: Pick<StampRepository, 'getEligibility'>,
  placeIds: string[],
): Promise<StampEligibilityItem[]> {
  const uniqueIds = uniquePlaceIds(placeIds);
  const batches: string[][] = [];
  for (let index = 0; index < uniqueIds.length; index += MAX_ELIGIBILITY_BATCH) {
    batches.push(uniqueIds.slice(index, index + MAX_ELIGIBILITY_BATCH));
  }
  const responses = await Promise.all(batches.map((batch) => repository.getEligibility(batch)));
  const byId = new Map(responses.flatMap((response) => response.items).map((item) => [item.placeId, item]));
  return uniqueIds.flatMap((placeId) => {
    const item = byId.get(placeId);
    return item ? [item] : [];
  });
}
