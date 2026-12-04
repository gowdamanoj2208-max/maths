import { expect, test } from "@playwright/test";

test.use({
  viewport: { width: 320, height: 568 },
  isMobile: true,
  hasTouch: true,
});

test("touch emulation supports navigation, evidence, matrices, timelines and graphs", async ({
  page,
}) => {
  test.setTimeout(60_000);
  await page.goto("/");
  expect(await page.evaluate(() => matchMedia("(pointer: coarse)").matches)).toBe(true);
  await page.getByRole("link", { name: "Enter Investigation" }).tap();
  await page.getByRole("link", { name: /MATRIX INTELLIGENCE/ }).tap();
  await expect(page).toHaveURL(/\/case\/cipher\/matrix/);

  const matrix = page.getByRole("region", { name: "Scrollable adjacency matrix" });
  await expect(matrix).toBeVisible();
  const matrixScroll = await matrix.evaluate((element) => ({
    clientWidth: element.clientWidth,
    scrollWidth: element.scrollWidth,
  }));
  expect(matrixScroll.scrollWidth).toBeGreaterThan(matrixScroll.clientWidth);
  await matrix.evaluate((element) => element.scrollBy({ left: 80 }));
  expect(await matrix.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);

  await page.goto("/case/cipher/evidence");
  const examine = page.getByRole("button", { name: /Examine item: sealed evidence 01/ });
  const evidenceBox = await examine.boundingBox();
  expect(evidenceBox?.width).toBeGreaterThanOrEqual(44);
  expect(evidenceBox?.height).toBeGreaterThanOrEqual(44);
  await examine.tap();
  await expect(page.locator(".evidence-card").first()).toContainText("Badge access log");

  await page.goto("/case/cipher/timeline");
  const before = await page.locator(".time-row h3").allTextContents();
  await page.getByRole("button", { name: /Move .* later/ }).first().tap();
  const after = await page.locator(".time-row h3").allTextContents();
  expect(after[0]).toBe(before[1]);
  expect(after[1]).toBe(before[0]);

  await page.goto("/case/cipher/board");
  const disclosure = page.locator(".cy-accessible-list summary");
  const summaryBox = await disclosure.boundingBox();
  expect(summaryBox?.height).toBeGreaterThanOrEqual(44);
  await disclosure.tap();
  const inspect = page.getByRole("button", { name: "Inspect Mara Venn" });
  const inspectBox = await inspect.boundingBox();
  expect(inspectBox?.height).toBeGreaterThanOrEqual(44);
  await inspect.tap();
  await expect(page.locator(".entity-panel h3")).toHaveText("Mara Venn");
  const pin = page.getByRole("button", { name: "Pin Mara Venn" });
  expect((await pin.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  await pin.tap();
  await expect(page.getByRole("button", { name: "Release Mara Venn" })).toBeVisible();

  await page.goto("/case-builder");
  const addEntity = page.getByRole("button", { name: "Add entity" });
  expect((await addEntity.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  await addEntity.tap();
  await expect(page.getByLabel("Entity name")).toHaveValue("New suspect");
});
