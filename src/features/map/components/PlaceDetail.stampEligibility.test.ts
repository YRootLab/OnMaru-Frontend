import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const source = readFileSync(new URL('./PlaceDetail.tsx', import.meta.url), 'utf8');

describe('PlaceDetail stamp eligibility gate', () => {
  it('renders the check-in banner only from server eligibility', () => {
    expect(source).toContain('useStampEligibility(detailId || null)');
    expect(source).toContain('stampEligibility.item?.eligible');
    expect(source).not.toContain('[TEMP] 도장첩 체크인 배너');
  });
});
