import { expect, test } from '@playwright/test';

test('need-state chip edits submit a new refinement turn', async ({ page }) => {
  const hydrationErrors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error' && message.text().includes('Hydration failed')) hydrationErrors.push(message.text());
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

  await expect(page.getByText('사찰 말고 한옥으로 바꿔줘', { exact: true })).toBeVisible();
  expect(hydrationErrors).toEqual([]);
});
