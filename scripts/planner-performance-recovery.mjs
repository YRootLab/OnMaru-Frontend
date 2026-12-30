import { chromium } from 'playwright';
import { pair } from '../e2e/planner-performance-fixture.mjs';
const url = 'http://localhost:3000/ko/planner?planId=fixture';
const browser = await chromium.launch();
async function check(count, mobile) {
  const { pages, contexts, sockets, state, meta, frame, stop, stops } = await pair(
    browser,
    url,
    count,
    mobile,
  );
  const [a, b] = pages;
  const ready = (p) => p.getByText('실시간 연결됨', { exact: true }).waitFor();
  try {
    await Promise.all(
      pages.map(async (p) => {
        await p.goto(url, { waitUntil: 'commit', timeout: 60000 });
        await ready(p);
        await p.locator('[aria-label="1일차 1번 Start"]').waitFor();
      }),
    );
    // Count sends synchronously inside the sender, before route delivery jitter.
    const rate = await a.evaluate(async () => {
      const ws = window.room;
      const send = ws.send.bind(ws);
      const times = [];
      ws.send = (raw) => {
        if (JSON.parse(raw).type === 'CURSOR') times.push(performance.now());
        send(raw);
      };
      const start = performance.now();
      for (let i = 0; i < 1000; i++) {
        window.testMap.mousemove({ latLng: new window.kakao.maps.LatLng(35 + i / 10000, 127) });
        await new Promise((done) =>
          setTimeout(done, Math.max(0, start + (i + 1) * 10 - performance.now())),
        );
      }
      await new Promise((done) => setTimeout(done, 200));
      const peak = Math.max(...times.map((t) => times.filter((v) => v >= t && v < t + 1000).length));
      return {
        peak,
        hz: times.filter((t) => t < start + 10000).length / 10,
        includingTail: times.length,
      };
    });
    if (!rate.hz) throw Error('missing cursor');
    const recovery = [];
    for (let i = 0; i < 30; i++) {
      const start = performance.now();
      await sockets[1].close({ code: 1001 });
      await b.getByText('읽기 전용', { exact: true }).waitFor();
      stops.push(stop('A' + i), stop('B' + i));
      meta.planRevision += 2;
      sockets[0].send(
        frame('PLAN_HEAD', { roomId: 'demo', planId: meta.planId, revision: meta.planRevision }),
      );
      await Promise.all(
        pages.map(async (p) => {
          await p.getByText('계정 일정 · 버전 ' + meta.planRevision, { exact: true }).waitFor();
          await ready(p);
          const list = await p
            .locator('[aria-label$=" 방문 정보"]')
            .evaluateAll((nodes) => nodes.map((n) => n.ariaLabel.split(' ')[0]));
          const pins = await p
            .locator('[aria-label="여행 경로 지도"] button[aria-label*="번 "]')
            .evaluateAll((nodes) => nodes.map((n) => n.ariaLabel.split(' ')[2]));
          for (const names of [list, pins])
            if (names.join() !== stops.map((s) => s.name).join()) throw Error('order');
        }),
      );
      recovery.push(Math.round(performance.now() - start));
    }
    console.log(JSON.stringify({ count, mobile, ...rate, recovery, changes: state.changes }));
  } finally {
    await Promise.all(contexts.map((c) => c.close()));
  }
}
try {
  for (const mobile of [false, true]) for (const count of [14, 60]) await check(count, mobile);
} catch {
  console.error('Rate or recovery assertion failed');
  process.exitCode = 1;
} finally {
  await browser.close();
}
