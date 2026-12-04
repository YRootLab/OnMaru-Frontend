import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createJourneyReactionReporter } from './journeyReactionReporter';

describe('journey reaction reporter', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('batches reactions reported within the delay and sends each with its own eventId', async () => {
    const recordTurnReaction = vi.fn().mockResolvedValue(undefined);
    let n = 0;
    const reporter = createJourneyReactionReporter({
      repository: { recordTurnReaction },
      flushDelayMs: 1000,
      createEventId: () => `event-${++n}`,
    });

    reporter.report({ explorationId: 'exp-1', turnId: 'turn-1', type: 'LIKE' });
    reporter.report({ explorationId: 'exp-1', turnId: 'turn-1', type: 'CARD_CLICK' });
    expect(recordTurnReaction).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(1000);

    expect(recordTurnReaction.mock.calls).toEqual([
      [{ explorationId: 'exp-1', turnId: 'turn-1', eventId: 'event-1', type: 'LIKE' }],
      [{ explorationId: 'exp-1', turnId: 'turn-1', eventId: 'event-2', type: 'CARD_CLICK' }],
    ]);
  });

  it('keeps sending later reactions when one request fails, without throwing', async () => {
    const recordTurnReaction = vi
      .fn()
      .mockRejectedValueOnce(new Error('network'))
      .mockResolvedValueOnce(undefined);
    const reporter = createJourneyReactionReporter({
      repository: { recordTurnReaction },
      flushDelayMs: 0,
      createEventId: () => crypto.randomUUID(),
    });

    reporter.report({ explorationId: 'exp-1', turnId: 'turn-1', type: 'DISLIKE' });
    reporter.report({ explorationId: 'exp-1', turnId: 'turn-2', type: 'CHIP_EDIT' });

    await expect(reporter.flush()).resolves.toBeUndefined();
    expect(recordTurnReaction).toHaveBeenCalledTimes(2);
  });

  it('flush sends pending reactions immediately', async () => {
    const recordTurnReaction = vi.fn().mockResolvedValue(undefined);
    const reporter = createJourneyReactionReporter({
      repository: { recordTurnReaction },
      flushDelayMs: 60_000,
      createEventId: () => 'e',
    });

    reporter.report({ explorationId: 'exp-1', turnId: 'turn-1', type: 'CLARIFICATION_SKIP' });
    await reporter.flush();

    expect(recordTurnReaction).toHaveBeenCalledTimes(1);
  });
});
