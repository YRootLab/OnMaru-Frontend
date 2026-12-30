import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright';

const origin = 'http://127.0.0.1:34761';
const output = join('build', 'architecture', new Date().toISOString().replaceAll(':', '-'));
const { catalog } = JSON.parse(await readFile(
  new URL('../../src/features/stamp/infrastructure/__fixtures__/stampContract.json', import.meta.url),
  'utf8',
));
const stories = Array.from({ length: 3 }, (_, index) => ({
  storyId: `visual-story-${index + 1}`,
  title: `라이트 모드 이야기 ${index + 1}`,
  audioTitle: `고요한 한옥의 소리 ${index + 1}`,
  category: '한옥',
  region: {
    regionCode: `visual-region-${index + 1}`,
    name: '서울특별시',
    level: 'PROVINCE',
    parentRegionCode: null,
  },
  coordinates: null,
  durationSeconds: 180,
  imageUrl: '/images/hanok/hanok-main.png',
  linkedPlaceId: null,
  contentTags: ['한옥'],
  savedByMe: false,
}));

const screens = process.argv.includes('--member-and-audio') ? [
  ['mypage', '마이페이지'],
  ['sorimaru', '라이트 모드 이야기 1'],
] : [
  ['planner', '첫날, 어디부터 갈까요?'],
  ['stamps', /로그인 후 획득 상태 확인$/],
  ['journey', '어디로 떠나고 싶으세요?'],
  ['map', '지도 다시 불러오기'],
  ['discover', '장면 속으로'],
  ['home', '어떤 장소로 떠나고 싶으세요?'],
];
const devices = {
  desktop: { width: 1440, height: 900 },
  mobile: { width: 390, height: 844 },
};

async function screenRoute(route, name) {
  const request = route.request();
  const url = new URL(request.url());
  if (url.origin !== origin || request.method() !== 'GET') return route.abort();
  if (name === 'mypage' && url.pathname.endsWith('/members/me')) {
    return route.fulfill({
      json: { schemaVersion: '1.0', id: 'test-user', displayName: '테스트 회원', onboardingCompleted: true },
    });
  }
  if (name === 'sorimaru' && url.pathname.endsWith('/odii/stories')) {
    return route.fulfill({
      json: { schemaVersion: '1.2', items: stories, totalCount: stories.length, nextCursor: null, hasMore: false },
    });
  }
  if (name === 'sorimaru' && url.pathname.endsWith('/odii/regions')) return route.fulfill({ json: { groups: [] } });
  if (url.pathname.endsWith('/api/v1/stamps')) return route.fulfill({ json: catalog });
  if (url.pathname.startsWith('/api/')) {
    return route.fulfill({ status: name === 'mypage' ? 503 : 401, json: { code: 'AUTH_REQUIRED' } });
  }
  return route.continue();
}

function observe() {
  let start = 0, last = 0, score = 0;
  window.sample = { cls: 0, lcp: null };
  new PerformanceObserver(list => {
    for (const entry of list.getEntries()) {
      if (entry.hadRecentInput) continue;
      if (!score || entry.startTime - last >= 1000 || entry.startTime - start >= 5000) {
        start = entry.startTime;
        score = 0;
      }
      last = entry.startTime;
      score += entry.value;
      window.sample.cls = Math.max(window.sample.cls, score);
    }
  }).observe({ type: 'layout-shift', buffered: true });
  new PerformanceObserver(list => {
    window.sample.lcp = Math.round(list.getEntries().at(-1).startTime);
  }).observe({ type: 'largest-contentful-paint', buffered: true });
}

function measure() {
  const [navigation] = performance.getEntriesByType('navigation');
  const [paint] = performance.getEntriesByName('first-contentful-paint');
  return {
    ttfb: Math.round(navigation.responseStart),
    fcp: paint ? Math.round(paint.startTime) : null,
    lcp: window.sample.lcp,
    cls: Number(window.sample.cls.toFixed(4)),
    end: Math.round(performance.now()),
    overflow: Math.max(0, document.documentElement.scrollWidth - innerWidth),
  };
}

async function capture(browser, device, viewport, [name, marker]) {
  const context = await browser.newContext({
    viewport, isMobile: device === 'mobile', hasTouch: device === 'mobile',
    locale: 'ko-KR', timezoneId: 'Asia/Seoul', colorScheme: 'light',
    reducedMotion: 'reduce', serviceWorkers: 'block',
  });
  try {
    await context.route('**/*', (route) => screenRoute(route, name));
    await context.addInitScript(observe);
    const page = await context.newPage();
    let errors = 0;
    page.on('pageerror', () => errors++);
    const path = name === 'home' ? '/ko' : '/ko/' + name;
    const response = await page.goto(origin + path, { timeout: 120000 });
    if (response?.status() !== 200 || new URL(page.url()).pathname !== path) {
      throw new Error(`Unexpected navigation for ${name}`);
    }
    const ready = name === 'stamps'
      ? page.getByRole('button', { name: marker })
      : page.getByText(marker, { exact: true });
    await ready.first().waitFor({ state: 'visible', timeout: 15000 });
    // The SDK error can appear before the separately loaded mobile panel.
    if (name === 'map' && device === 'mobile') {
      await page.getByText('지도에서 찾은 곳', { exact: true }).filter({ visible: true }).first().waitFor({ state: 'visible', timeout: 45000 });
    }
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(2000);
    if (name === 'stamps' && await ready.count() !== catalog.stamps.length) {
      throw new Error('Guest stamp count mismatch');
    }
    // The guest recommendation error image can finish decoding after the text.
    if (name === 'home') {
      const mascot = page.locator('img[src*="Oni_tea"]').first();
      await mascot.waitFor({ state: 'attached', timeout: 20000 });
      await mascot.evaluate((image) => image.decode());
    }
    const metrics = await page.evaluate(measure);
    await page.screenshot({
      path: join(output, device + '-' + name + '.png'),
      animations: 'disabled', style: 'nextjs-portal { display: none !important; }',
    });
    if (errors || !metrics.fcp || !metrics.lcp) {
      throw new Error(`Check ${device} ${name}: ${errors} page errors, FCP ${metrics.fcp}, LCP ${metrics.lcp}`);
    }
    return { device, path, ...metrics };
  } finally {
    await context.close();
  }
}

await mkdir(output, { recursive: true });
console.log(output);
const browser = await chromium.launch();
try {
  const rows = [];
  for (const [device, viewport] of Object.entries(devices)) {
    for (const screen of screens) {
      const row = await capture(browser, device, viewport, screen);
      rows.push(row);
      console.log(row);
    }
  }
  const report = { chromium: browser.version(), devices, rows };
  await writeFile(join(output, 'metrics.json'), JSON.stringify(report, null, 2) + '\n');
} finally {
  await browser.close();
}
