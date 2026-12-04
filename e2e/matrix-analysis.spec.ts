import { expect, test } from "@playwright/test";

test("matrix intelligence updates its analysis panels from the visible evidence graph", async ({
  page,
}) => {
  await page.goto("/case/cipher/evidence");
  while (
    await page
      .getByRole("button", { name: /Examine item: sealed evidence/ })
      .count()
  ) {
    await page
      .getByRole("button", { name: /Examine item: sealed evidence/ })
      .first()
      .click();
  }

  await page.goto("/case/cipher/matrix");
  const matrixTable = page.getByRole("table", { name: /Adjacency matrix A\./ });
  await expect(matrixTable).toBeVisible();
  await expect(page.getByRole("region", { name: "Scrollable entity centrality rankings" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Scrollable evidence incidence matrix" })).toBeVisible();
  await expect(page.locator(".stat-strip")).toContainText("MATRIX RANK");
  await expect(page.locator(".stat-strip")).toContainText("REACHABLE PAIRS");

  const exponent = page.getByLabel("Choose matrix power exponent");
  await exponent.selectOption("0");
  await expect(page.locator(".math-result")).toContainText("LENGTH 0");
  await exponent.selectOption("3");
  await expect(page.locator(".math-result")).toContainText("LENGTH 3");

  await page.getByRole("button", { name: "WEIGHTED" }).click();
  await expect(page.locator(".math-result")).toContainText("WALK WEIGHT");
  await page.getByRole("button", { name: "BINARY" }).click();
  await expect(page.locator(".math-result")).toContainText("WALKS OF LENGTH 3");
  await page.getByRole("button", { name: "Directed default relationship direction" }).click();
  await expect(page.locator(".math-card.wide").first()).toContainText(
    "Directed mode preserves source-to-target orientation.",
  );

  await exponent.selectOption("2");
  await page
    .getByRole("button", { name: /Select Mara Venn to Badge access log/ })
    .click();
  await expect(page.locator(".matrix-explanation")).toContainText(
    "Selected entities are highlighted on the Investigation Board.",
  );

  await page.getByRole("button", { name: "Classify A·x = 1" }).click();
  await expect(page.locator(".math-card [role=status]")).toBeVisible();
  await page.getByText("Inverse and row reduction").click();
  await expect(
    page.getByRole("region", { name: "Scrollable reduced row echelon matrix" }),
  ).toBeVisible();

  await page
    .getByLabel("Compare before and after a discovered evidence record")
    .selectOption("e1");
  await expect(page.locator(".matrix-result")).toContainText("changed entry units");
  await expect(
    page.getByRole("region", { name: "Scrollable evidence comparison matrix" }),
  ).toBeVisible();

  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export CSV" }).click();
  expect((await download).suggestedFilename()).toBe("cipher-adjacency.csv");
});
