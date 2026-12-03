import { beforeEach, describe, expect, it } from 'vitest';
import { useRecentPlacesStore } from './useRecentPlacesStore';

beforeEach(() => {
  useRecentPlacesStore.getState().clear();
});

describe('useRecentPlacesStore', () => {
  it('prepends newest, deduplicates by id (moving it to front), and caps at 12', () => {
    const { record } = useRecentPlacesStore.getState();

    for (let i = 0; i < 15; i += 1) record({ id: `p-${i}`, name: `장소 ${i}` });

    const after = useRecentPlacesStore.getState().recent;
    expect(after).toHaveLength(12);
    expect(after[0].id).toBe('p-14'); // 가장 최근이 맨 앞
    expect(after.at(-1)?.id).toBe('p-3'); // 12개 상한으로 오래된 것부터 밀려남

    // 이미 있는 id를 다시 보면 중복 없이 맨 앞으로 이동
    record({ id: 'p-10', name: '장소 10 재방문' });
    const moved = useRecentPlacesStore.getState().recent;
    expect(moved[0]).toMatchObject({ id: 'p-10', name: '장소 10 재방문' });
    expect(moved.filter((p) => p.id === 'p-10')).toHaveLength(1);
  });

  it('ignores an entry without an id', () => {
    useRecentPlacesStore.getState().record({ id: '', name: '빈 아이디' });
    expect(useRecentPlacesStore.getState().recent).toHaveLength(0);
  });
});
