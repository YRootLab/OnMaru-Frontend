import { chromium } from 'playwright';
import { pair } from '../e2e/planner-performance-fixture.mjs';
const url = 'http://localhost:3000/ko/planner?planId=fixture';
const browser = await chromium.launch();
try {
  for (const mobile of [false, true])
    for (const count of [14, 60]) {
      const {
        pages: [page],
        contexts,
      } = await pair(browser, url, count, mobile);
      try {
        for (let i = 0; i < 30; i++) {
          await page.goto(url, { waitUntil: 'commit', timeout: 60000 });
          await page.getByText('실시간 연결됨', { exact: true }).waitFor();
          await page.locator('[aria-label="1일차 1번 Start"]').waitFor();
          await page.evaluate(
            () =>
              new Promise((resolve) =>
                requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
              ),
          );
          await page.keyboard.press('Shift');
          await page.waitForFunction(() => window.lcp > 0);
          console.log(JSON.stringify({ mobile, count, i, lcp: await page.evaluate(() => window.lcp) }));
        }
      } finally {
        await Promise.all(contexts.map((c) => c.close()));
      }
    }
} catch {
  console.error('Initial navigation failed');
  process.exitCode = 1;
} finally {
  await browser.close();
}
