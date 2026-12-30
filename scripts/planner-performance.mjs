import { chromium } from 'playwright';
import { run } from '../e2e/planner-performance-fixture.mjs';
const browser = await chromium.launch();
try {
  console.log(
    JSON.stringify({ browser: browser.version(), platform: process.platform, node: process.version }),
  );
  await run(browser, 'http://localhost:3000/ko/planner?planId=fixture');
} catch {
  console.error('Planner benchmark stopped');
  process.exitCode = 1;
} finally {
  await browser.close();
}
