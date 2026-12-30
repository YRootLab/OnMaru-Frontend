import { test, expect } from "@playwright/test";
test.skip(process.env.JOURNEY_LOCAL !== "1", "로컬 인터셉터 전용");
test("지난 여정 선택 후 후속 질문 전송", async ({ page }) => {
  await page.goto(
    "http://localhost:3613/ko/journey?exploration=fixture-exploration",
    { waitUntil: "domcontentloaded" },
  );
  await page.locator("#journey-place-1").first().waitFor({ timeout: 55000 });
  await page.getByLabel("대화 목록 열기").first().click({ timeout: 6000 });
  await page.waitForTimeout(400);
  await expect(page.getByText("지난 여정 대화")).toBeVisible();
  await page
    .getByText("서울 한옥 산책", { exact: true })
    .first()
    .click({ timeout: 12000 });
  await expect(page.locator("#journey-place-3").first()).toBeVisible({
    timeout: 12000,
  });
  const field = page.getByPlaceholder("여행 조건을 이어서 물어보세요");
  await field.fill("역순으로 추천해줘", { timeout: 4000 });
  await field.press("Enter");
  await expect(page.locator("#journey-place-3")).toHaveCount(2, {
    timeout: 15000,
  });
  await page
    .getByRole("button", { name: "새 대화", exact: true })
    .first()
    .click();
  await expect(
    page.getByRole("heading", { name: "어떤 여행을 함께 만들어 볼까요?" }),
  ).toBeVisible();
});
test("새 대화 시작 후 새로고침으로 복원", async ({ page }) => {
  await page.goto(
    "http://localhost:3613/ko/journey?exploration=fixture-exploration",
    { waitUntil: "domcontentloaded" },
  );
  await expect(page.locator("#journey-place-1")).toBeVisible();
  await page
    .getByRole("button", { name: "새 대화", exact: true })
    .first()
    .click();
  await expect(
    page.getByText("어떤 여행을 함께 만들어 볼까요?", { exact: false }),
  ).toBeVisible({ timeout: 4000 });
  const field = page
    .locator("textarea:visible,input[placeholder]:visible")
    .last();
  await field.fill("서촌 여행지 추천해줘", { timeout: 4000 });
  await field.press("Enter");
  await expect(page.locator("#journey-place-3")).toBeVisible({
    timeout: 15000,
  });
  await expect(page).toHaveURL(/exploration=local-/);
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.locator("#journey-place-3")).toBeVisible();
});
