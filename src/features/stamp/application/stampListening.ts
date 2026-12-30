import { isOnmaruApiError } from '@/shared/api/errors';
import type { StampListeningRequest, StampListeningResponse } from '../domain/models';

interface ListeningPorts {
  send(body: StampListeningRequest): Promise<StampListeningResponse | null>;
  createId(): string;
  onComplete(): void;
  onError(code: string): void;
}

export function createStampListening(ports: ListeningPorts) {
  let playback: { storyId: string; sessionId: string; position: number } | null = null;
  let blockedStory: string | null = null;
  let busy = false;
  let finishedPosition: number | null = null;
  let completed = false;
  let disposed = false;

  async function report(position: number, ended = false): Promise<void> {
    if (!playback || completed || disposed || !Number.isFinite(position)) return;
    const seconds = Math.max(0, Math.floor(position));
    if (busy) {
      if (ended) finishedPosition = seconds;
      return;
    }
    if (!ended && seconds >= playback.position && seconds - playback.position < 15) return;
    await send(seconds);
  }

  async function send(positionSeconds: number): Promise<void> {
    if (!playback || busy || disposed) return;
    const request = playback;
    busy = true;
    try {
      const result = await ports.send({ sessionId: request.sessionId, storyId: request.storyId, positionSeconds });
      if (!result || playback !== request || disposed) return;
      request.position = positionSeconds;
      completed = result.completed;
      if (completed) ports.onComplete();
    } catch (error) {
      if (playback !== request || disposed) return;
      const code = isOnmaruApiError(error) ? error.code : 'SERVICE_UNAVAILABLE';
      if (code !== 'PLAYBACK_RESTART') blockedStory = request.storyId;
      playback = null;
      if (code !== 'DURATION_UNKNOWN') ports.onError(code);
    } finally {
      busy = false;
      const end = finishedPosition;
      finishedPosition = null;
      if (end !== null) await report(end, true);
    }
  }

  return {
    async prepare(storyId: string, position: number) {
      if (disposed || busy || blockedStory === storyId) return;
      if (blockedStory !== storyId) blockedStory = null;
      if (playback?.storyId === storyId && !completed) return;
      if (Math.floor(position) !== 0) return;
      completed = false;
      playback = { sessionId: ports.createId(), storyId, position: 0 };
      await send(0);
    },
    report,
    dispose() {
      disposed = true;
    },
  };
}
