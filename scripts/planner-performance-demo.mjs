import { chromium } from 'playwright';
import { pair } from '../e2e/planner-performance-fixture.mjs';
const url = 'http://localhost:3000/ko/planner?planId=fixture';
const browser = await chromium.launch();
async function demo(mobile) {
  const { contexts, pages, meta, frame, sockets, stops, dayTwo, stop, state } = await pair(
    browser,
    url,
    14,
    mobile,
  );
  const [a, b] = pages;
  const ready = (p) => p.getByText('실시간 연결됨', { exact: true }).waitFor();
  const save = (p) => p.getByRole('button', { name: '저장 확정' });
  const verify = async (p, day, expected) => {
    await p.locator('[aria-label="' + day + '일차"]').evaluate((el) => el.click());
    await p.locator('[aria-label="' + day + '일차 1번 ' + expected[0] + '"]').waitFor();
    const rows = await p
      .locator('[aria-label$=" 방문 정보"]')
      .evaluateAll((nodes) => nodes.map((el) => el.ariaLabel.split(' ')[0]));
    const pins = await p
      .locator('[aria-label="여행 경로 지도"] button[aria-label*="번 "]')
      .evaluateAll((nodes) => nodes.map((el) => el.ariaLabel.split(' ')[2]));
    for (const values of [rows, pins])
      if (values.join() !== expected.join()) throw Error('Order mismatch');
  };
  try {
    await Promise.all(
      pages.map(async (p) => {
        await p.goto(url, { timeout: 60000, waitUntil: 'commit' });
        await ready(p);
        await p.locator('[aria-label="1일차 1번 Start"]').waitFor();
        await p.getByText('＋ 장소 추가', { exact: true }).click();
        await p.locator('input[type=search]').last().fill('Cafe');
        await p
          .locator('button')
          .filter({ hasText: /Cafe.*추가/ })
          .last()
          .click();
        await p.getByText('미리 보기', { exact: true }).click();
        await save(p).waitFor();
      }),
    );
    state.httpFirst = mobile;
    await save(a).click();
    await b.getByText(/다시 미리 보세요/).waitFor();
    if (!(await save(b).isDisabled())) throw Error('Stale preview');
    await b.getByText('다시 편집', { exact: true }).click();
    await b.keyboard.press('Escape');
    await Promise.all(pages.map((p) => verify(p, 1, ['Start', 'Cafe1'])));
    await sockets[1].close({ code: 1001 });
    await b.getByText('읽기 전용', { exact: true }).waitFor();
    dayTwo.push(stops.pop(), stop('Second'));
    stops.unshift(stop('First'));
    meta.planRevision += 2;
    sockets[0].send(
      frame('PLAN_HEAD', { planId: meta.planId, roomId: 'demo', revision: meta.planRevision }),
    );
    await Promise.all(
      pages.map(async (p) => {
        await p.getByText('계정 일정 · 버전 4', { exact: true }).waitFor();
        await ready(p);
        await verify(p, 1, ['First', 'Start']);
        await verify(p, 2, ['Cafe1', 'Second']);
      }),
    );
    console.log(
      JSON.stringify({
        mobile,
        revision: meta.planRevision,
        changes: state.changes,
        staleBlocked: true,
        daysVerified: 2,
      }),
    );
  } finally {
    await Promise.all(contexts.map((c) => c.close()));
  }
}
try {
  await demo(false);
  await demo(true);
} catch {
  console.error('Two-browser demo failed');
  process.exitCode = 1;
} finally {
  await browser.close();
}
