import { expect, test } from '@playwright/test';
import { attachPageErrorCollector, corsHeaders, mockQaStories } from './helpers/qa-fixtures';

test.describe('QA Edge Cases: Input Validation & Duplicate Submit', () => {
  test('admin login rejects empty, whitespace-only, and handles emoji/non-ASCII & long input', async ({
    page,
  }) => {
    await page.goto('/dalbit-7c42ab19/manage/login', { waitUntil: 'load' });

    const emailInput = page.getByLabel('이메일 주소');
    const passwordInput = page.getByLabel('비밀번호');
    const submitButton = page.getByRole('button', { name: '로그인', exact: true });

    await expect(emailInput).toBeVisible();
    await expect(passwordInput).toBeVisible();

    // 1. Empty submit
    await submitButton.click();
    await expect(page.getByText('이메일을 입력해 주세요.')).toBeVisible();

    // 2. Whitespace-only email
    await emailInput.fill('     ');
    await submitButton.click();
    await expect(page.getByText('이메일을 입력해 주세요.')).toBeVisible();

    // 3. Valid email + whitespace-only password
    await emailInput.fill('qa@onmaru.kr');
    await passwordInput.fill('    ');
    await submitButton.click();
    await expect(page.getByText('비밀번호를 입력해 주세요.')).toBeVisible();

    // 4. Emoji / non-ASCII & long string input does not crash form
    const longNonAscii = `한옥🇰🇷✨${'가'.repeat(120)}`;
    await passwordInput.fill(longNonAscii);
    await expect(passwordInput).toHaveValue(longNonAscii);
  });

  test('admin login prevents duplicate submission during in-flight request', async ({ page }) => {
    let requestCount = 0;
    let releaseResponse: (() => void) | null = null;
    const responseGate = new Promise<void>((resolve) => {
      releaseResponse = resolve;
    });

    await page.route('**/auth/csrf', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: corsHeaders,
        body: JSON.stringify({ token: 'qa-csrf-token', headerName: 'X-CSRF-TOKEN' }),
      });
    });

    await page.route('**/auth/admin/login', async (route) => {
      requestCount += 1;
      await responseGate;
      await route.fulfill({
        status: 401,
        contentType: 'application/json',
        headers: corsHeaders,
        body: JSON.stringify({ code: 'INVALID_CREDENTIALS', message: 'Invalid credentials' }),
      });
    });

    await page.goto('/dalbit-7c42ab19/manage/login', { waitUntil: 'load' });
    await page.getByLabel('이메일 주소').fill('qa@onmaru.kr');
    await page.getByLabel('비밀번호').fill('wrong-password-1234');

    const submitButton = page.getByRole('button', { name: '로그인', exact: true });
    await submitButton.click();

    const loadingButton = page.getByRole('button', { name: '인증 확인 중...' });
    await expect(loadingButton).toBeDisabled();

    // Attempt rapid duplicate clicks while disabled
    await loadingButton.click({ force: true });
    await loadingButton.click({ force: true });

    releaseResponse?.();

    await expect(page.getByText('이메일 또는 비밀번호를 확인해 주세요.')).toBeVisible();
    await expect(page.getByRole('button', { name: '로그인', exact: true })).toBeEnabled();
    expect(requestCount).toBe(1);
  });
});

test.describe('QA Edge Cases: Network Errors, Delay, Offline & Back Navigation', () => {
  test('sorimaru handles 500 server error without unhandled page crash', async ({ page }) => {
    const pageErrors = attachPageErrorCollector(page);

    await page.route('**/api/v1/odii/stories**', (route) =>
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        headers: corsHeaders,
        body: JSON.stringify({ code: 'INTERNAL_ERROR', message: 'Server error' }),
      }),
    );
    await page.route('**/api/v1/odii/regions**', (route) =>
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        headers: corsHeaders,
        body: JSON.stringify({ code: 'INTERNAL_ERROR' }),
      }),
    );

    await page.goto('/ko/sorimaru', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('main, [data-variant="hanji-journey"]').first()).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test('sorimaru recovers from delayed API response and renders content', async ({ page }) => {
    test.setTimeout(60_000);
    let releaseStories: (() => void) | null = null;
    const gate = new Promise<void>((resolve) => {
      releaseStories = resolve;
    });

    await page.route('**/api/v1/odii/stories**', async (route) => {
      await gate;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: corsHeaders,
        body: JSON.stringify({
          schemaVersion: '1.2',
          items: mockQaStories,
          totalCount: mockQaStories.length,
          nextCursor: null,
          hasMore: false,
        }),
      });
    });
    await page.route('**/api/v1/odii/regions**', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: corsHeaders,
        body: JSON.stringify({ groups: [] }),
      }),
    );

    await page.goto('/ko/sorimaru', { waitUntil: 'domcontentloaded' });
    releaseStories?.();

    await expect(page.getByText('QA 테스트 이야기 1').first()).toBeVisible({ timeout: 15_000 });
  });

  test('offline transition does not crash active page and online recovery works', async ({
    page,
    context,
  }) => {
    test.setTimeout(60_000);
    const pageErrors = attachPageErrorCollector(page);

    await page.goto('/ko/hanok', { waitUntil: 'load' });
    await expect(page.locator('#hanok-stays')).toBeVisible();

    await context.setOffline(true);
    const seoulFilter = page.locator('#hanok-stays').getByRole('button', { name: /^서울 \d+곳$/ });
    await seoulFilter.click();
    await expect(page.locator('#hanok-stays').getByRole('status')).toContainText(/서울 \d+곳/);

    await context.setOffline(false);
    const allFilter = page.locator('#hanok-stays').getByRole('button', { name: /^전체 \d+곳$/ });
    await allFilter.click();
    await expect(page.locator('#hanok-stays').getByRole('status')).toContainText(/전국 \d+곳/);

    expect(pageErrors).toEqual([]);
  });

  test('browser back and forward navigation preserves page stability', async ({ page }) => {
    test.setTimeout(60_000);
    const pageErrors = attachPageErrorCollector(page);

    await page.goto('/ko/hanok', { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveURL(/\/hanok/, { timeout: 15_000 });
    await expect(page.locator('#hanok-stays')).toBeVisible({ timeout: 15_000 });

    await page.goto('/ko/sorimaru', { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveURL(/\/sorimaru/, { timeout: 15_000 });

    await page.goBack({ waitUntil: 'domcontentloaded' });
    await expect(page).toHaveURL(/\/hanok/, { timeout: 15_000 });
    await expect(page.locator('#hanok-stays')).toBeVisible({ timeout: 15_000 });

    await page.goForward({ waitUntil: 'domcontentloaded' });
    await expect(page).toHaveURL(/\/sorimaru/, { timeout: 15_000 });

    expect(pageErrors).toEqual([]);
  });
});
