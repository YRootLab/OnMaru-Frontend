import { describe, expect, it, vi } from 'vitest';
import type { StampListeningRequest } from '../domain/models';
import { createStampListening } from './stampListening';

function ports() {
  return {
    send: vi.fn(async (body: StampListeningRequest) => ({
      ...body, startedAt: '2026-12-28T10:00:00Z', touchedAt: '2026-12-28T10:01:00Z',
      completed: body.positionSeconds >= 29,
    })),
    createId: vi.fn().mockReturnValueOnce('first-session').mockReturnValueOnce('second-session'),
    onComplete: vi.fn(),
    onError: vi.fn(),
  };
}

describe('stamp listening protocol', () => {
  it('starts at zero, sends integer positions in order and refreshes once on completion', async () => {
    const dependencies = ports();
    const tracker = createStampListening(dependencies);
    await tracker.prepare('odii-story', 0);
    await tracker.report(14.9);
    await tracker.report(15.8);
    await tracker.report(29.9, true);
    await tracker.report(30, true);
    expect(dependencies.send.mock.calls.map(([body]) => body)).toEqual([
      { storyId: 'odii-story', sessionId: 'first-session', positionSeconds: 0 },
      { storyId: 'odii-story', sessionId: 'first-session', positionSeconds: 15 },
      { storyId: 'odii-story', sessionId: 'first-session', positionSeconds: 29 },
    ]);
    expect(dependencies.onComplete).toHaveBeenCalledOnce();
  });

  it('restarts from zero after an invalid seek and disables tracking for unknown lengths', async () => {
    const dependencies = ports();
    const tracker = createStampListening(dependencies);
    await tracker.prepare('odii-story', 0);
    dependencies.send.mockRejectedValueOnce({ status: 409, code: 'PLAYBACK_RESTART' });
    await tracker.report(45);
    await tracker.prepare('odii-story', 45);
    dependencies.send.mockRejectedValueOnce({ status: 422, code: 'DURATION_UNKNOWN' });
    await tracker.prepare('odii-story', 0);
    await tracker.report(15);
    await tracker.prepare('odii-story', 0);
    expect(dependencies.onError.mock.calls).toEqual([['PLAYBACK_RESTART']]);
    expect(dependencies.send.mock.calls.map(([body]) => [body.sessionId, body.positionSeconds]))
      .toEqual([['first-session', 0], ['first-session', 45], ['second-session', 0]]);
    expect(dependencies.onComplete).not.toHaveBeenCalled();
  });
});
