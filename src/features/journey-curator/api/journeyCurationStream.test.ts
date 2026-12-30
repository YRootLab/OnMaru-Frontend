import { describe, expect, it, vi } from 'vitest';
import { streamJourneyCuration, type CurationStreamUpdate } from './journeyCurationApi';

class FakeSource {
  listeners = new Map<string, ((event: Event) => void)[]>();
  closed = false;
  addEventListener(name: string, fn: (event: Event) => void) {
    this.listeners.set(name, [...(this.listeners.get(name) ?? []), fn]);
  }
  close() { this.closed = true; }
  fire(name: string, data?: unknown) {
    const event = Object.assign(new Event(name), { data: data === undefined ? undefined : JSON.stringify(data) });
    (this.listeners.get(name) ?? []).forEach((fn) => fn(event));
  }
}

const place = (id: string, rank: number) => ({ placeId: id, rank, tasteTitle: id, vibeTags: [], whyForYou: 'why', highlight: '', bestFor: '' });

describe('streamJourneyCuration', () => {
  it('holds old streams until shared context arrives or the stream finishes', () => {
    const source = new FakeSource();
    const updates: CurationStreamUpdate[] = [];
    streamJourneyCuration('e1', 'r1', 'q', (u) => updates.push(u), () => source as unknown as EventSource);

    source.fire('place', place('b', 2));
    source.fire('place', place('a', 1));
    source.fire('overview', { intro: '도입', closing: '맺음' });
    source.fire('done', { generated: true, places: 2 });

    expect(updates.map((u) => u.curation.places.map((p) => p.placeId))).toEqual([[], [], [], ['a', 'b']]);
    expect(updates.at(-1)).toMatchObject({ done: true, curation: { intro: '도입', generated: true } });
    expect(source.closed).toBe(true);
  });

  it('buffers rank two, deduplicates it and releases only a continuous prefix', () => {
    const source = new FakeSource();
    const updates: CurationStreamUpdate[] = [];
    streamJourneyCuration('order', 'r', null, u => updates.push(u), () => source as unknown as EventSource);
    source.fire('overview', { intro: '소개' });
    source.fire('reviews', {});
    source.fire('place', place('b', 2));
    source.fire('place', place('b', 2));
    expect(updates.at(-1)?.curation.places).toEqual([]);
    source.fire('place', place('a', 1));
    expect(updates.at(-1)?.curation.places.map(p => p.placeId)).toEqual(['a', 'b']);
    source.fire('place', place('d', 4));
    expect(updates.at(-1)?.curation.places).toHaveLength(2);
    source.fire('done', { generated: true });
    expect(updates.at(-1)?.curation.places.map(p => p.rank)).toEqual([1, 2, 4]);
  });

  it('keeps received places when the stream breaks midway', () => {
    const source = new FakeSource();
    const onUpdate = vi.fn();
    streamJourneyCuration('e2', 'r2', null, onUpdate, () => source as unknown as EventSource);
    source.fire('place', place('a', 1));
    source.fire('error');
    expect(onUpdate).toHaveBeenLastCalledWith(expect.objectContaining({ done: true }));
    expect(onUpdate.mock.calls.at(-1)?.[0].curation.places).toHaveLength(1);
  });
});

describe('curation busy flag', () => {
  it('stays busy until every running curation releases, and release is idempotent', async () => {
    const { markCurationBusy, isCurationBusy, subscribeCurationBusy } = await import('./journeyCurationApi');
    const seen: boolean[] = [];
    const unsubscribe = subscribeCurationBusy(() => seen.push(isCurationBusy()));
    const a = markCurationBusy();
    const b = markCurationBusy();
    a();
    a();
    expect(isCurationBusy()).toBe(true);
    b();
    expect(isCurationBusy()).toBe(false);
    expect(seen).toEqual([true, true, true, false]);
    unsubscribe();
  });
});
