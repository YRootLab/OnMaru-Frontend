import { expect as baseExpect, test, type Locator, type Page } from '@playwright/test';
import stamps from '../src/features/stamp/infrastructure/__fixtures__/stampContract.json';

const expect = baseExpect.configure({ timeout: 15_000 });
const origin = 'http://127.0.0.1:34764';
const stories = Array.from({ length: 3 }, (_, i) => ({
  storyId: 'story-' + i,
  title: '한옥 이야기 ' + (i + 1),
  audioTitle: '고요한 한옥의 소리 ' + (i + 1),
  category: '한옥',
  region: { regionCode: 'region-' + i, name: '서울특별시', level: 'PROVINCE', parentRegionCode: null },
  coordinates: null,
  durationSeconds: 180,
  imageUrl: '/images/hanok/hanok-main.png',
  linkedPlaceId: null,
  contentTags: ['한옥'],
  savedByMe: false,
}));

async function isolate(page: Page, member: boolean) {
  await page.context().route('**/*', route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin !== origin || request.method() !== 'GET') return route.abort();
    const path = url.pathname;
    if (!path.startsWith('/api/')) return route.continue();
    if (member && path.endsWith('/members/me')) {
      return route.fulfill({ json: {
        schemaVersion: '1.0', id: 'test-user', displayName: '테스트 회원', onboardingCompleted: true,
      } });
    }
    if (path.endsWith('/stamps')) return route.fulfill({ json: stamps.catalog });
    if (path.endsWith('/odii/stories')) {
      return route.fulfill({ json: {
        schemaVersion: '1.2', items: stories, totalCount: stories.length, nextCursor: null, hasMore: false,
      } });
    }
    if (path.endsWith('/odii/regions')) return route.fulfill({ json: { groups: [] } });
    return route.fulfill({
      status: member ? 503 : 401,
      json: { code: member ? 'SERVICE_UNAVAILABLE' : 'AUTH_REQUIRED' },
    });
  });
}

async function keyboardActivate(control: Locator) {
  await control.focus();
  await expect(control).toBeFocused();
  await control.press('Enter');
}

async function checkWidth(page: Page) {
  await expect.poll(() => page.evaluate(() =>
    document.documentElement.scrollWidth - window.innerWidth,
  )).toBeLessThanOrEqual(0);
}

const flows: Record<string, (page: Page, mobile: boolean) => Promise<void>> = {
  async journey(page) {
    const question = '비 오는 날 조용한 서울 한옥 산책';
    await expect(page.getByRole('button', { name: '카카오 로그인' })).toBeVisible();
    await keyboardActivate(page.getByRole('button', { name: question }));
    const input = page.getByRole('textbox', { name: '여행 질문' });
    await expect(input).toHaveValue(question);
    await expect(input).toBeFocused();
    await expect(page.getByText('로그인 후 질문을 보낼 수 있어요.')).toBeVisible();
  },

  async stamps(page, mobile) {
    const seals = page.getByRole('button', { name: /로그인 후 획득 상태 확인$/ });
    await expect(seals).toHaveCount(12);
    await keyboardActivate(seals.first());
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByText('다른 인장 둘러보기')).toBeVisible();
    await checkWidth(page);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(seals.first()).toBeFocused();
    if (mobile) await page.getByRole('button', { name: '여행과 활동' }).click();
    await page.getByRole('button', { name: /방문 선물함/ }).click();
    await expect(page.getByRole('heading', { name: '나의 보상함' })).toBeVisible();
    await expect(page.getByRole('button', { name: /선물 미리 보기/ })).toHaveCount(3);
  },

  async planner(page) {
    await page.getByRole('button', { name: '지도부터 둘러보기' }).click();
    await expect(page.getByText('지도 설정이 없어 일정을 목록으로만 볼 수 있어요.')).toBeVisible();
    await page.getByRole('button', { name: /이름 수정$/ }).click();
    const title = page.getByRole('textbox', { name: '여행 제목' });
    await title.fill('전주 산책');
    await title.press('Enter');
    await page.getByRole('button', { name: '＋ 장소 추가' }).click();
    await page.getByRole('button', { name: '검색에 없는 장소 직접 추가' }).click();
    await page.getByPlaceholder('장소 이름을 적어 주세요').fill('전주한옥마을');
    await page.getByRole('button', { name: '날짜와 시간 확인' }).click();
    await page.getByRole('button', { name: '1일차에 추가' }).click();
    await expect(page.getByRole('button', { name: /^전주한옥마을 기타/ })).toBeVisible();
    await page.getByRole('button', { name: /^(일정 )?저장$/ }).click();
    await page.getByRole('button', { name: '내 플랜에 저장', exact: true }).click();
    await expect(page.getByRole('dialog', { name: '내 플랜에 저장했어요' })).toBeVisible();
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('onmaru.planner.local.v1') ?? '[]'));
    expect(saved[0]).toMatchObject({ title: '전주 산책', stops: [{ name: '전주한옥마을' }] });
  },

  async map(page) {
    const retry = page.getByRole('button', { name: '지도 다시 불러오기' });
    await retry.click({ timeout: 15_000 });
    await expect(page.getByText('지도를 지금 불러올 수 없어요')).toBeVisible();
    const lodging = page.getByRole('group', { name: '카테고리 필터' }).getByRole('button', { name: '숙소' });
    await keyboardActivate(lodging);
    await expect(lodging).toHaveAttribute('aria-pressed', 'true');
  },

  async mypage(page) {
    await expect(page.getByRole('heading', { name: '마이페이지' })).toBeVisible();
    const filters = page.getByRole('navigation', { name: '기록 유형 필터' });
    await keyboardActivate(filters.getByRole('button', { name: '북마크' }));
    await expect(page.getByText('아직 북마크한 한옥 장소가 없어요.')).toBeVisible();
    await expect(page.getByRole('link', { name: '지도에서 장소 둘러보기' })).toBeVisible();
    await filters.getByRole('button', { name: '담은 소리' }).click();
    await expect(page.getByText('마음에 담은 소리')).toBeVisible();
  },

  async home(page) {
    const input = page.getByRole('textbox', { name: '여행하고 싶은 한옥이나 지역 입력' });
    await expect(page.getByRole('button', { name: '다시 시도하기' }).first()).toBeVisible();
    await input.fill('한옥 마을 산책');
    await input.press('Enter');
    await expect(page).toHaveURL(origin + '/ko/journey');
    await expect(page.getByRole('textbox', { name: '여행 질문' })).toHaveValue('한옥 마을 산책');
  },

  async discover(page) {
    await expect(page.getByRole('heading', { name: '장면 속으로' })).toBeVisible();
    await expect(page.getByText('탐색 서비스 준비 중입니다')).toBeVisible();
    await keyboardActivate(page.getByRole('link', { name: /작품 목록/ }));
    await expect(page).toHaveURL(origin + '/ko/discover/works', { timeout: 60_000 });
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  },

  async sorimaru(page) {
    const carousel = page.getByRole('region', { name: '소리마루 추천' });
    const selected = carousel.getByRole('button', { name: /현재 선택됨/ });
    await expect(selected).toBeVisible();
    const initial = await selected.getAttribute('aria-label');
    expect(initial).toBeTruthy();
    await keyboardActivate(carousel.getByRole('button', { name: '다음 이야기' }));
    await expect(selected).not.toHaveAttribute('aria-label', initial!);
    await carousel.getByRole('button', { name: '이전 이야기' }).click();
    await expect(selected).toHaveAttribute('aria-label', initial!);
  },
};

for (const mobile of [false, true]) {
  test.describe(mobile ? 'mobile' : 'desktop', () => {
    test.use({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
      isMobile: mobile, hasTouch: mobile, serviceWorkers: 'block', timezoneId: 'Asia/Seoul',
      colorScheme: 'light', reducedMotion: 'reduce',
    });
    for (const [name, exercise] of Object.entries(flows)) {
      test(name, async ({ page, baseURL }) => {
        test.skip(baseURL !== origin, 'Requires isolated Phase 4 localhost server');
        test.setTimeout(180_000);
        page.setDefaultTimeout(15_000);
        const errors: string[] = [];
        page.on('pageerror', error => errors.push(error.message));
        page.on('console', message => {
          if (message.type() === 'error' && /hydration|did not match|hydrated/i.test(message.text())) {
            errors.push(message.text());
          }
        });
        await isolate(page, name === 'mypage');
        const response = await page.goto(name === 'home' ? '/ko' : '/ko/' + name, { timeout: 90_000 });
        expect(response?.status()).toBe(200);
        await checkWidth(page);
        await exercise(page, mobile);
        await checkWidth(page);
        expect(errors).toEqual([]);
      });
    }
  });
}
