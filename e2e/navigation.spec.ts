import { expect, test } from "@playwright/test";

test("archive opens an investigation and matrix tools", async ({ page }) => {
  const runtimeErrors: string[] = [];
  page.on("pageerror", (error) => runtimeErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") runtimeErrors.push(message.text());
  });

  await page.goto("/");
  await page.getByRole("link", { name: /Enter Investigation/i }).click();
  await expect(
    page.getByRole("heading", { name: /Case archives/i }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: /Open file/i })
    .first()
    .click();
  await expect(
    page.getByRole("link", { name: "INVESTIGATION BOARD", exact: true }),
  ).toBeVisible();
  const entityFilter = page.locator(".toolbar select").nth(0);
  await entityFilter.selectOption("Suspect");
  await expect(page.locator(".cy-foot")).toContainText("4 ENTITIES");
  await entityFilter.selectOption("All");
  await page.getByLabel("LAYOUT").selectOption("grid");
  await page.getByRole("button", { name: "Zoom +" }).click();
  await page.getByRole("button", { name: "Fit" }).click();
  await page.getByRole("button", { name: "Reset layout" }).click();
  await page.getByRole("button", { name: "Hide labels" }).click();
  await page.getByRole("button", { name: "Show labels" }).click();
  const pngDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export PNG" }).click();
  expect((await pngDownload).suggestedFilename()).toMatch(/\.png$/);
  await page.getByRole("link", { name: /MATRIX INTELLIGENCE/i }).click();
  await expect(
    page.getByRole("heading", { name: /Matrix intelligence/i }),
  ).toBeVisible();
  const powerSelector = page.locator(".math-card").nth(1).locator("select");
  await powerSelector.selectOption("3");
  await expect(page.locator(".math-card").nth(1)).toContainText(
    "TOTAL WALKS OF LENGTH 3",
  );
  await powerSelector.selectOption("2");
  const csvDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export CSV" }).click();
  expect((await csvDownload).suggestedFilename()).toMatch(/\.csv$/);

  expect(runtimeErrors).toEqual([]);
});

test("keyboard navigation reaches the matrix route with visible focus", async ({
  page,
}) => {
  await page.goto("/case/cipher/board");
  let focusedHref = "";
  for (let index = 0; index < 24 && focusedHref !== "/case/cipher/matrix"; index++) {
    await page.keyboard.press("Tab");
    focusedHref = await page.evaluate(() =>
      document.activeElement instanceof HTMLAnchorElement
        ? document.activeElement.getAttribute("href") ?? ""
        : "",
    );
  }

  expect(focusedHref).toBe("/case/cipher/matrix");
  expect(
    await page.evaluate(() => getComputedStyle(document.activeElement!).outlineStyle),
  ).not.toBe("none");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/case\/cipher\/matrix/);
  await expect(
    page.getByRole("heading", { name: /Matrix intelligence/i }),
  ).toBeVisible();

  await page.goto("/case/cipher/timeline");
  const firstTitle = await page.locator(".time-row h3").first().textContent();
  const moveLater = page.getByRole("button", { name: /Move .* later/ }).first();
  await moveLater.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".time-row h3").first()).not.toHaveText(firstTitle!);
});
