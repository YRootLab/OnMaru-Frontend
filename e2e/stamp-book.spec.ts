import { expect, test } from '@playwright/test';
import fixture from '../src/features/stamp/infrastructure/__fixtures__/stampContract.json';

// #1009 sample IDs are fictional. Keep all member traffic inside the test.
for (const width of [1320, 390]) {
  test(`stamp book joins #1009 member data by code at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 940 });
    let member = false;
    const writes: string[] = [];
    await page.route('**/api/v1/**', async route => {
      const path = new URL(route.request().url()).pathname.split('/api/v1/')[1];
      if (route.request().method() !== 'GET') {
        writes.push(path);
        return route.abort();
      }
      if (path === 'members/me' && member) {
        return route.fulfill({ json: { id: 'fixture-member', displayName: '온이', onboardingCompleted: true } });
      }
      if (path === 'stamps') return route.fulfill({ json: fixture.catalog });
      if (path === 'me/stamp-book' && member) {
        return route.fulfill({ json: { ...fixture.book, stamps: [...fixture.book.stamps].reverse() } });
      }
      if (path === 'me/stamp-rewards' && member) return route.fulfill({ json: fixture.before });
      return route.fulfill({ status: 401, json: { code: 'AUTH_REQUIRED' } });
    });

    await page.goto('/ko/stamps');
    const guest = page.getByRole('button', { name: /로그인 후 획득 상태 확인$/ });
    await expect(guest).toHaveCount(fixture.catalog.stamps.length);
    member = true;
    await page.reload();
    const collected = page.getByRole('button', { name: /— 획득 완료$/ });
    await expect(collected).toHaveCount(fixture.book.summary.collectedCount);
    await expect(guest).toHaveCount(0);
    await expect(collected.first()).toBeVisible();
    await collected.first().click();
    await expect(page.getByRole('dialog').first()).toBeVisible();
    expect(writes).toEqual([]);
  });
}
