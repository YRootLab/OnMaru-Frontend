import { expect, test } from '@playwright/test';
import { attachPageErrorCollector } from './helpers/qa-fixtures';

test.use({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
});

test.describe('QA Touch & Gestures (Mobile Viewport)', () => {
  test('tap, double-tap, long-press, and vertical scroll work without errors on /hanok', async ({
    page,
  }) => {
    test.setTimeout(60_000);
    const pageErrors = attachPageErrorCollector(page);

    await page.addInitScript(() => localStorage.setItem('onmaru-color-mode', 'light'));
    await page.goto('/ko/hanok', { waitUntil: 'load' });

    const section = page.locator('#hanok-stays');
    await expect(section).toBeVisible();
    await expect(section.getByRole('status')).toContainText(/전국 \d+곳/);
    await section.scrollIntoViewIfNeeded();

    const counter = section.getByTestId('stay-page-counter');
    const nextButton = section.getByRole('button', { name: '다음 스테이 페이지' });
    await expect(counter).toContainText(/^1 \/ \d+$/);
    await expect(nextButton).toBeEnabled();

    // 1. Tap
    await nextButton.tap();
    await expect(counter).toContainText(/^2 \/ \d+$/);

    // 2. Double-tap on filter button
    const seoulButton = section.getByRole('button', { name: /^서울 \d+곳$/ });
    await seoulButton.tap();
    await seoulButton.tap();
    await expect(section.getByRole('status')).toContainText(/서울 \d+곳/);

    // 3. Long-press pointer sequence on filter button
    const allButton = section.getByRole('button', { name: /^전체 \d+곳$/ });
    const box = await allButton.boundingBox();
    expect(box).not.toBeNull();
    if (box) {
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
      );
      await page.mouse.up();
    }
    await expect(section.getByRole('status')).toContainText(/전국 \d+곳/);

    // 4. Vertical scroll
    await page.evaluate(() => window.scrollTo(0, 400));
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

    expect(pageErrors).toEqual([]);
  });

  test('horizontal swipe/drag and pinch touch events dispatch cleanly on /sorimaru', async ({
    page,
  }) => {
    const pageErrors = attachPageErrorCollector(page);

    await page.goto('/ko/sorimaru', { waitUntil: 'domcontentloaded' });
    const stage = page.locator('[data-variant="hanji-journey"], main').first();
    await expect(stage).toBeVisible();

    const box = await stage.boundingBox();
    expect(box).not.toBeNull();

    if (box) {
      const startX = box.x + box.width * 0.8;
      const endX = box.x + box.width * 0.2;
      const midY = box.y + Math.min(box.height * 0.5, 300);

      await page.mouse.move(startX, midY);
      await page.mouse.down();
      await page.mouse.move(endX, midY, { steps: 8 });
      await page.mouse.up();
    }

    await page.evaluate(() => {
      const target = document.querySelector('main') ?? document.body;
      const makeTouch = (id: number, x: number, y: number) =>
        new Touch({ identifier: id, target, clientX: x, clientY: y, pageX: x, pageY: y });

      target.dispatchEvent(
        new TouchEvent('touchstart', {
          bubbles: true,
          cancelable: true,
          touches: [makeTouch(1, 150, 300), makeTouch(2, 240, 300)],
        }),
      );
      target.dispatchEvent(
        new TouchEvent('touchmove', {
          bubbles: true,
          cancelable: true,
          touches: [makeTouch(1, 110, 300), makeTouch(2, 280, 300)],
        }),
      );
      target.dispatchEvent(
        new TouchEvent('touchend', {
          bubbles: true,
          cancelable: true,
          touches: [],
        }),
      );
    });

    await expect(stage).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test('primary form controls meet 44px touch target height and are not blocked by overlays', async ({
    page,
  }) => {
    await page.goto('/dalbit-7c42ab19/manage/login', { waitUntil: 'load' });

    const submitButton = page.getByRole('button', { name: '로그인', exact: true });
    await expect(submitButton).toBeVisible();

    const box = await submitButton.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.height).toBeGreaterThanOrEqual(44);
    expect(box!.width).toBeGreaterThanOrEqual(44);

    const hitSelf = await submitButton.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      const topEl = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
      return topEl === el || el.contains(topEl);
    });
    expect(hitSelf).toBe(true);
  });

  test('keyboard focus and portrait-to-landscape rotation keep controls within viewport', async ({
    page,
  }) => {
    await page.goto('/dalbit-7c42ab19/manage/login', { waitUntil: 'load' });

    const emailInput = page.getByLabel('이메일 주소');
    const submitButton = page.getByRole('button', { name: '로그인', exact: true });

    await emailInput.tap();
    await expect(emailInput).toBeFocused();
    await emailInput.fill('mobile@onmaru.kr');

    await page.setViewportSize({ width: 844, height: 390 });
    await submitButton.scrollIntoViewIfNeeded();

    const box = await submitButton.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(844);
    expect(box!.height).toBeGreaterThanOrEqual(44);

    await submitButton.tap();
    await expect(page.getByText('비밀번호를 입력해 주세요.')).toBeVisible();
  });
});
