import { expect, test } from '@playwright/test';

// Isolated regression coverage; production two-account QA is recorded separately.
for (const width of [1320, 390]) {
  test(`account selection survives reload and recent searches remain usable at ${width}px`, async ({ page }, testInfo) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width, height: 940 });
    const trip = { planId: 'qa-plan', roomId: 'qa-room', title: '서울 1박 2일 QA', startDate: '2027-01-22', endDate: '2027-01-23' };
    const hotel = '나인트리 바이 파르나스 서울 인사동';
    const days = ['2027-01-22', '2027-01-23'].map((date, i) => ({ dayId: String(i), date, dayVersion: 1,
      stops: i ? [] : [{ stopId: 'hotel', name: hotel, kind: 'STAY', stayMin: 60, costKrw: 180000, arrivalMin: 1020, departureMin: 1080 }], legs: [] }));
    await page.routeWebSocket(/\/map-rooms\//, (socket) => {
      socket.send(JSON.stringify({ v: 1, type: 'WELCOME', payload: { room: { id: trip.roomId }, me: { memberId: 'qa-member' } } }));
      socket.send(JSON.stringify({ v: 1, type: 'PLAN_READY', payload: { ...trip, revision: 1, sessionId: 'qa-session' } }));
    });
    await page.route('**/*', (route) => {
      const request = route.request();
      const url = new URL(request.url());
      const path = url.pathname;
      if (request.resourceType() === 'stylesheet' && url.hostname !== '127.0.0.1' && url.hostname !== 'localhost') {
        return route.fulfill({ contentType: 'text/css', body: '/* Offline font stylesheet */' });
      }
      const reply = (data: unknown) => route.fulfill({ json: data });
      const envelope = (data: unknown) => reply({ schemaVersion: '1.2', data });
      if (path.endsWith('/members/me')) return reply({ id: 'qa-member', displayName: 'QA 회원', onboardingCompleted: true });
      if (path.endsWith('/auth/csrf')) return reply({ token: '00000000-0000-4000-8000-000000000001', headerName: 'X-CSRF-TOKEN' });
      if (path.endsWith('/me/trip-plans')) return envelope({ items: [trip], nextCursor: null });
      if (path.endsWith('/trip-plans/qa-plan')) return envelope({ roomId: trip.roomId, meta: { ...trip, planRevision: 1, metaVersion: 1 }, summary: days, days });
      if (path.endsWith('/catalog/search')) return reply({ items: [{ placeId: 'qa-place', name: '경복궁', address: '서울 종로구', category: 'SIGHT' }], coverage: 'FULL', hasMore: false });
      if (path.includes('/api/')) return reply({ data: { items: [] } });
      if (url.hostname === '127.0.0.1' || url.hostname === 'localhost') return route.continue();
      return route.abort();
    });
    await page.goto('/ko/planner', { waitUntil: 'domcontentloaded' });
    await page.waitForLoadState('networkidle');
    await page.getByRole('button', { name: '지도부터 둘러보기' }).click();
    if (width < 600) await page.getByRole('button', { name: '함께 여행하는 사람' }).click();
    await page.getByRole('button', { name: '내 플랜', exact: true }).click();
    await expect(page.getByRole('dialog', { name: '내 플랜' })).toBeVisible({ timeout: 10000 });
    await page.getByRole('button', { name: /서울 1박 2일 QA/ }).click();
    await expect(page).toHaveURL(/planId=qa-plan/);
    await expect(page.getByRole('heading', { name: trip.title })).toBeVisible();
    const nameBox = await page.getByRole('button', { name: `${hotel} 숙소 · 1시간 · 180,000원` }).boundingBox();
    const timeBox = await page.getByRole('button', { name: '17:00 18:00', exact: true }).boundingBox();
    expect(nameBox).not.toBeNull();
    expect(timeBox).not.toBeNull();
    expect(nameBox!.x + nameBox!.width).toBeLessThanOrEqual(timeBox!.x + 1);
    await page.reload();
    await expect(page.getByRole('heading', { name: trip.title })).toBeVisible();
    // Browsing and recent queries also work when the local server has no HTTPS WebSocket origin.
    await page.getByRole('button', { name: /^(＋ 장소 추가|장소 둘러보기)$/ }).click();
    await page.getByRole('searchbox', { name: '장소 검색' }).fill('경복궁');
    await expect(page.getByRole('button', { name: /경복궁 서울 종로구 (추가|읽기 전용)/ })).toBeVisible();
    await page.getByRole('button', { name: '최근 검색어 보기' }).click();
    await page.getByRole('button', { name: '경복궁', exact: true }).click();
    await expect(page.getByRole('searchbox')).toHaveValue('경복궁');
    await expect(page.getByRole('button', { name: /경복궁 서울 종로구 (추가|읽기 전용)/ })).toBeVisible();
    await page.reload();
    await page.getByRole('button', { name: /^(＋ 장소 추가|장소 둘러보기)$/ }).click();
    await expect(page.getByRole('button', { name: '경복궁', exact: true })).toBeVisible();
    await expect(page.locator('body')).not.toHaveText(/Application error/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await page.screenshot({ path: testInfo.outputPath(`recent-searches-${width}.png`) });
    await page.getByRole('button', { name: '경복궁 검색 기록 삭제' }).click();
    await expect(page.getByText('최근 검색어가 없어요.')).toBeVisible();
  });
}
