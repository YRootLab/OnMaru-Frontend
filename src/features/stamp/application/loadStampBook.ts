import type { StampBookResponse } from '../domain/models';
import type { LegacyStampStorage, StampRepository } from './ports';

export async function loadPersonalStampBook(
  repository: Pick<StampRepository, 'getMyStampBook'>,
  storage: LegacyStampStorage,
  signal?: AbortSignal,
): Promise<StampBookResponse> {
  const book = await repository.getMyStampBook(signal);
  signal?.throwIfAborted();
  storage.removeLegacyStampData();
  return book;
}
