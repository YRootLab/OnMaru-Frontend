import { describe, expect, it } from 'vitest';
import { resolveViewportRenderMode } from './viewportRenderMode';

describe('resolveViewportRenderMode', () => {
  it.each([
    [3, 'PLACE'],
    [4, 'CLUSTER'],
    [5, 'CLUSTER'],
    [6, 'CLUSTER'],
    [7, 'CLUSTER'],
    [8, 'DISTRICT'],
    [10, 'DISTRICT'],
    [11, 'REGION'],
  ] as const)('maps Kakao level %i to %s', (level, expected) => {
    expect(resolveViewportRenderMode(level)).toBe(expected);
  });
});
