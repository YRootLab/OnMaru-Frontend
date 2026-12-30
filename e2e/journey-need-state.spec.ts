import { expect, test } from '@playwright/test';
import { fixtureConversationRepository as fixture } from '../src/features/journey-curator/infrastructure/conversationHttpRepository';

test('need-state chip edits submit a new refinement turn', async ({ page }) => {
  const hydrationErrors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error' && message.text().includes('Hydration failed')) hydrationErrors.push(message.text());
  });

  const explorationId = 'fixture-need-state';
  const api = '**/api/v1/explorations/' + explorationId;
  const snapshot = await fixture.getExploration(explorationId);
  const submitted: string[] = [];
  await page.route('**/api/v1/members/me', route => route.fulfill({
    json: { id: 'journey-member', displayName: '온이', onboardingCompleted: true },
  }));
  await page.route('**/api/v1/explorations?*', route => route.fulfill({
    json: { items: [], nextCursor: null },
  }));
  await page.route('**/auth/csrf', route => route.fulfill({
    json: { headerName: 'X-CSRF-Token', token: crypto.randomUUID() },
  }));
  await page.route(api, route => route.fulfill({ json: snapshot }));
  await page.route(api + '/turns**', async route => {
    const request = route.request();
    if (request.method() === 'POST') {
      const body = request.postDataJSON();
      submitted.push(body.query);
      const accepted = await fixture.createTurn({
        ...body, explorationId, idempotencyKey: request.headers()['idempotency-key'],
      });
      await route.fulfill({ status: 202, json: accepted });
      return;
    }
    await route.fulfill({ json: await fixture.listTurns({ explorationId }) });
  });
  await page.route(api + '/runs/**', route => {
    const path = new URL(route.request().url()).pathname;
    const runId = path.split('/runs/')[1].split('/')[0];
    if (path.endsWith('/events')) {
      const data = { schemaVersion: '1.3', runId, sequence: 1, status: 'COMPLETED', outcome: 'PROPOSAL' };
      return route.fulfill({ contentType: 'text/event-stream',
        body: 'id: 1\nevent: run.terminal\ndata: ' + JSON.stringify(data) + '\n\n' });
    }
    return route.fulfill({ json: { ...snapshot.latestRun, runId } });
  });

  await page.goto('/ko/journey?exploration=fixture-need-state', { waitUntil: 'domcontentloaded' });

  const editRegion = page.getByRole('button', { name: '사찰 조건 수정' });
  await expect(editRegion).toBeVisible();
  await expect(editRegion).toContainText('사찰');

  await editRegion.click();
  const composer = page.getByRole('textbox', { name: '여행 질문' });
  await expect(composer).toHaveValue('사찰 말고 ');
  await composer.fill('사찰 말고 한옥으로 바꿔줘');
  await page.getByRole('button', { name: '보내기' }).click();

  await expect.poll(() => submitted).toEqual(['사찰 말고 한옥으로 바꿔줘']);
  await expect(page.getByText('사찰 말고 한옥으로 바꿔줘', { exact: true }).first()).toBeVisible();
  expect(hydrationErrors).toEqual([]);
});

test('failed AI turn explains timeout and retries once in the same conversation', async ({ page }) => {
  const explorationId = 'fixture-need-state';
  const api = '**/api/v1/explorations/' + explorationId;
  const snapshot = await fixture.getExploration(explorationId);
  const turns = await fixture.listTurns({ explorationId });
  const failure = {
    status: 'FAILED', engine: 'BASELINE', degradedReason: 'AI_TIMEOUT',
    outcome: null, error: { code: 'AI_TIMEOUT', requestId: 'run-timeout' },
  };
  const query = '경주 한옥마을같은 분위기 있는곳 추천해줘';
  const submitted: string[] = [];
  await page.route('**/api/v1/members/me', route => route.fulfill({
    json: { id: 'journey-member', displayName: '온이', onboardingCompleted: true },
  }));
  await page.route('**/api/v1/explorations?*', route => route.fulfill({ json: { items: [], nextCursor: null } }));
  await page.route('**/auth/csrf', route => route.fulfill({
    json: { headerName: 'X-CSRF-Token', token: crypto.randomUUID() },
  }));
  await page.route(api, route => route.fulfill({
    json: { ...snapshot, latestRun: { ...snapshot.latestRun, ...failure } },
  }));
  await page.route(api + '/turns**', async route => {
    if (route.request().method() === 'POST') {
      submitted.push(route.request().postDataJSON().query);
      return route.fulfill({ status: 409, json: { code: 'CONFLICT' } });
    }
    return route.fulfill({ json: { ...turns, items: [{ ...turns.items[0], query, response: failure }] } });
  });
  await page.goto('/ko/journey?exploration=' + explorationId, { waitUntil: 'domcontentloaded' });
  await expect(page.getByText('추천을 준비하는 데 시간이 오래 걸려 중단됐어요.')).toHaveCount(1);
  await expect(page.getByText('지금은 간단하게 추천해 드리고 있어요.')).toHaveCount(0);
  await expect(page.getByText('run-timeout')).toBeHidden();
  await page.getByText('문의용 요청 번호').click();
  await expect(page.getByText('run-timeout')).toBeVisible();
  await page.getByRole('button', { name: '질문 수정', exact: true }).click();
  const input = page.getByRole('textbox', { name: '여행 질문' });
  await expect(input).toHaveValue(query);
  await input.fill('작성 중인 다른 질문');
  await page.getByRole('button', { name: '다시 시도', exact: true }).click();
  await expect.poll(() => submitted).toEqual([query]);
  await expect(input).toHaveValue('작성 중인 다른 질문');
});
