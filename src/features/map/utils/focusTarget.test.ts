import { describe, expect, it } from 'vitest';
import { visibleCenterDeltaPx } from './focusTarget';

describe('visibleCenterDeltaPx', () => {
  const map = { left: 80, right: 1440 };

  it('does not move the target when no panel covers the map', () => {
    expect(visibleCenterDeltaPx(map, 0)).toBe(0);
    expect(visibleCenterDeltaPx(map, 60)).toBe(0);
  });

  it('moves the target to the centre of the uncovered area', () => {
    // 상세 패널이 888px까지 가리면 목표점은 (888+1440)/2 = 1164로 옮겨져야 한다.
    expect(visibleCenterDeltaPx(map, 888)).toBe(404);
  });
});
