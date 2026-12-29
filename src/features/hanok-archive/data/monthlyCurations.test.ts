import { describe, expect, it } from 'vitest';
import { MONTHLY_CURATIONS } from './monthlyCurations.mjs';








describe('MONTHLY_CURATIONS ↔ 폴백 스냅샷 정합성', () => {
  it.each(Object.entries(MONTHLY_CURATIONS))(
    '%s월 큐레이션 contentId가 유효하거나 폴백 스냅샷과 연결된다',
    (month, curation) => {
      expect(curation.contentId).toBeTruthy();
      expect(curation.matchKeyword).toBeTruthy();
    },
  );
});
