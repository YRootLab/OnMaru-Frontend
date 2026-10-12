import { describe, expect, it } from 'vitest';
import { MONTH_STORIES } from './hanokYear';

describe('MONTH_STORIES', () => {
  it('classifies November as autumn and only December, January, February as winter', () => {
    expect(MONTH_STORIES.filter((story) => story.season === 'winter').map((story) => story.month).sort((a, b) => a - b)).toEqual([1, 2, 12]);
    expect(MONTH_STORIES.find((story) => story.month === 11)?.season).toBe('autumn');
  });
});
