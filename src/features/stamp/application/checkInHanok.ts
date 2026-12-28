import type { CheckInResponse } from '../domain/models';
import type { PositionProvider, StampRepository } from './ports';

interface CheckInPorts {
  repository: Pick<StampRepository, 'checkIn'>;
  positionProvider: PositionProvider;
  createId: () => string;
  signal?: AbortSignal;
}

export async function runHanokCheckIn(
  placeId: string,
  ports: CheckInPorts,
): Promise<CheckInResponse> {
  ports.signal?.throwIfAborted();
  const body = Object.freeze(await ports.positionProvider.getCurrentPosition());
  ports.signal?.throwIfAborted();
  const idempotencyKey = ports.createId();
  return ports.signal
    ? ports.repository.checkIn(placeId, body, idempotencyKey, ports.signal)
    : ports.repository.checkIn(placeId, body, idempotencyKey);
}
