import { expect, it, vi } from 'vitest';
import { createMockPresenceTransport } from './mockPresenceTransport';

it('replaces the opening timer and drops reactions from the old room', () => {
  vi.useFakeTimers();
  const transport = createMockPresenceTransport({ connectDelayMs: 10 });
  try {
    const snapshots = vi.fn();
    const reactions = vi.fn();
    transport.onSnapshot(snapshots);
    transport.onWarmth(reactions);
    transport.connect('first', 'visitor');
    transport.sendWarmth({ roomId: 'first', type: 'firefly', x: 0.3 });
    transport.close();
    transport.connect('second', 'visitor');
    vi.advanceTimersByTime(200);
    expect(snapshots).toHaveBeenCalledTimes(1);
    expect(snapshots).toHaveBeenCalledWith(expect.objectContaining({ roomId: 'second' }));
    expect(reactions).not.toHaveBeenCalled();
    transport.close();
    expect(vi.getTimerCount()).toBe(0);
  } finally {
    transport.destroy();
    vi.useRealTimers();
  }
});
